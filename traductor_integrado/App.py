import cv2
import mediapipe as mp
import numpy as np
import pickle
import time
from collections import deque
from tensorflow.keras.models import load_model

# Cargar modelo y mapeo
model = load_model('Model.h5')
with open('classes_mapping.pickle', 'rb') as f:
    mapping = pickle.load(f)
idx_to_class = mapping['idx_to_class']

# Intentar cargar modelo secuencial (gestos dinámicos)
model_seq = None
seq_idx_to_class = None
seq_class_to_idx = None
seq_T = None
try:
    try:
        model_seq = load_model('Model_seq.keras')
    except Exception:
        model_seq = load_model('Model_seq.h5')
    with open('sequences_mapping.pickle', 'rb') as f:
        seq_mapping = pickle.load(f)
        seq_idx_to_class = seq_mapping.get('idx_to_class', {})
        seq_class_to_idx = seq_mapping.get('class_to_idx', {})
        seq_T = int(seq_mapping.get('T', 120))
except Exception:
    model_seq = None
    seq_idx_to_class = None
    seq_class_to_idx = None
    seq_T = None

# Solo permitir estas clases: vocales + números 1..5
ALLOWED = {'a', 'e', 'i', 'o', 'u', '1', '2', '3', '4', '5'}

# Preferencias de visualización
# Dejamos la pantalla como estaba (sin escalado) y solo mostramos la traducción.
DISPLAY_SCALE = 1.0        # 1.0 = sin cambio
SHOW_ONLY_TRANSLATION = True  # Muestra solo la letra/número detectado

# Configurar MediaPipe
mp_hands = mp.solutions.hands
mp_drawing = mp.solutions.drawing_utils
hands = mp_hands.Hands(static_image_mode=False, max_num_hands=1, min_detection_confidence=0.5)

# Inicializar cámara
cap = cv2.VideoCapture(0)

current_letter = ''
assembled_word = ''
debug_mode = False  # Mostrar top-3 predicciones (toggle con 'D')

# Estado para gestos dinámicos
dynamic_mode = True  # ON por defecto; se puede alternar con 'G'
dyn_threshold = 0.7  # Umbral un poco más laxo; ajustable con '[' y ']'
dyn_cooldown_sec = 1.5
dyn_last_time = 0.0
MIN_BBOX_SIZE_PX_SEQ = 30
# Buffer temporal para el modelo secuencial
seq_buffer = deque(maxlen=(seq_T if seq_T else 120))
dynamic_ready = (model_seq is not None)

# Ventana de visualización prioritaria para gestos dinámicos
dyn_display_until = 0.0
dyn_display_text = ''

# Porcentaje mínimo de relleno del buffer para inferir (0.5 = 50%)
DYN_MIN_FILL = 0.5

# Diccionario de colores por letra (BGR)
letter_colors = {
    'a': (0, 255, 255), 'b': (0, 128, 255), 'c': (255, 0, 255), 'd': (0, 255, 128),
    'e': (255, 255, 0), 'f': (128, 0, 255), 'g': (255, 128, 0), 'h': (128, 255, 0),
    'i': (0, 128, 128), 'j': (255, 0, 128), 'k': (128, 128, 255), 'l': (0, 255, 64),
    'm': (64, 0, 255), 'n': (0, 64, 255), 'o': (192, 192, 0), 'p': (0, 255, 192),
    'q': (128, 255, 255), 'r': (255, 0, 64), 's': (64, 255, 0), 't': (255, 128, 255),
    'u': (0, 0, 255), 'v': (255, 255, 255), 'w': (100, 100, 255), 'x': (255, 100, 100),
    'y': (0, 200, 200), 'z': (255, 255, 100)
}

# Función para mostrar texto con sombra
def draw_text_with_shadow(frame, text, position, font=cv2.FONT_HERSHEY_COMPLEX, scale=1.3, main_color=(255,255,255), shadow_color=(0,0,0)):
    x, y = position
    cv2.putText(frame, text, (x + 2, y + 2), font, scale, shadow_color, 3, cv2.LINE_AA)  # sombra
    cv2.putText(frame, text, (x, y), font, scale, main_color, 2, cv2.LINE_AA)            # texto principal

# Función para obtener color de la letra
def get_color_for_letter(letter):
    return letter_colors.get(letter.lower(), (255, 255, 255))  # blanco si no está en el diccionario


def normalize_for_sequence(hand_landmarks, handedness, frame_w, frame_h):
    # Normaliza por bounding box y aplica flip en X si es mano derecha
    xs = [lm.x for lm in hand_landmarks.landmark]
    ys = [lm.y for lm in hand_landmarks.landmark]
    xmin, ymin = min(xs), min(ys)
    xmax, ymax = max(xs), max(ys)
    bw = max(xmax - xmin, 1e-6)
    bh = max(ymax - ymin, 1e-6)

    feats = []
    for lm in hand_landmarks.landmark:
        x = 1 - lm.x if handedness == 'Right' else lm.x
        x_n = (x - xmin) / bw
        y_n = (lm.y - ymin) / bh
        feats.extend([x_n, y_n])
    return np.array(feats, dtype=np.float32)


def build_seq_input(buffer_deque, T):
    """Devuelve un array (1, T, 42) usando el contenido del buffer,
    recortando a T si hay más y haciendo pad repitiendo el último si hay menos."""
    if T is None or len(buffer_deque) == 0:
        return None
    arr = np.stack(list(buffer_deque), axis=0)  # (L, 42)
    L = arr.shape[0]
    if L >= T:
        arr_T = arr[-T:]
    else:
        pad = np.repeat(arr[-1:], T - L, axis=0)
        arr_T = np.concatenate([arr, pad], axis=0)
    return arr_T[None, ...]

while True:
    ret, frame = cap.read()
    if not ret:
        break

    frame = cv2.flip(frame, 1)
    img_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    results = hands.process(img_rgb)

    if results.multi_hand_landmarks:
        for i, hand_landmarks in enumerate(results.multi_hand_landmarks):
            handedness = results.multi_handedness[i].classification[0].label

            # Dibujar landmarks con coordenadas originales (no invertidas)
            mp.solutions.drawing_utils.draw_landmarks(
                frame,
                hand_landmarks,
                mp_hands.HAND_CONNECTIONS,
                mp.solutions.drawing_styles.get_default_hand_landmarks_style(),
                mp.solutions.drawing_styles.get_default_hand_connections_style()
            )

            # Crear copia de landmarks para la predicción (con flip en X si es mano derecha)
            lm_copy = []
            for lm in hand_landmarks.landmark:
                new_x = 1 - lm.x if handedness == 'Right' else lm.x
                lm_copy.append((new_x, lm.y))

            # Normalizar restando los mínimos (comportamiento original)
            xs = [x for x, _ in lm_copy]
            ys = [y for _, y in lm_copy]
            xmin, ymin = min(xs), min(ys)

            data_aux = []
            for x, y in lm_copy:
                data_aux += [x - xmin, y - ymin]

            data_aux = np.array(data_aux).reshape(1, -1)
            prediction = model.predict(data_aux, verbose=0)
            probs = prediction[0]
            predicted_idx = int(np.argmax(probs))
            current_letter = idx_to_class.get(predicted_idx, '')
            if isinstance(current_letter, str):
                current_letter = current_letter.strip()
            # Filtrar: solo mostrar vocales y números 1..5
            if current_letter and current_letter.lower() not in ALLOWED:
                current_letter = ''

            # Debug: mostrar top-3 predicciones (desactivado si solo traducción)
            if (not SHOW_ONLY_TRANSLATION) and debug_mode:
                topk = 3
                top_indices = np.argsort(probs)[::-1][:topk]
                y0 = 30
                for rank, idx in enumerate(top_indices, start=1):
                    lbl = idx_to_class.get(int(idx), str(int(idx)))
                    p = float(probs[int(idx)])
                    draw_text_with_shadow(frame, f"#{rank}: {lbl} {p:.2f}", (10, y0 + (rank-1)*26), scale=0.7, main_color=(200, 255, 200))

            # Recolectar features para gestos dinámicos
            if model_seq is not None:
                h, w = frame.shape[:2]
                xs_px = [int(lm.x * w) for lm in hand_landmarks.landmark]
                ys_px = [int(lm.y * h) for lm in hand_landmarks.landmark]
                bbox_w = max(xs_px) - min(xs_px)
                bbox_h = max(ys_px) - min(ys_px)
                if max(bbox_w, bbox_h) >= MIN_BBOX_SIZE_PX_SEQ:
                    feats = normalize_for_sequence(hand_landmarks, handedness, w, h)
                    seq_buffer.append(feats)
    else:
        # Si no hay mano, limpiar la letra mostrada
        current_letter = ''
        # también vaciar buffer si no hay mano
        seq_buffer.clear()

    # Mostrar solo la traducción (priorizar gesto dinámico recientemente detectado)
    label_to_show = ''
    now_draw = time.time()
    if now_draw <= dyn_display_until and dyn_display_text:
        label_to_show = dyn_display_text
    elif current_letter != '':
        label_to_show = current_letter

    if label_to_show:
        color_letter = get_color_for_letter(label_to_show)
        draw_text_with_shadow(frame, f'{label_to_show}', (10, 100), scale=3.0, main_color=color_letter)

    # Ocultar estados/ayudas: no se dibuja nada más

    # Inferencia de gesto dinámico si procede
    # Permitir inferencia con buffer parcial (>= 60% de T) y pad al tamaño T
    # Calcular longitud de buffer para la lógica de inferencia (siempre)
    buf_len = len(seq_buffer)
    if dynamic_mode and dynamic_ready and buf_len >= int(DYN_MIN_FILL * seq_buffer.maxlen):
        X_seq = build_seq_input(seq_buffer, seq_buffer.maxlen)
        if X_seq is None:
            # Mostrar frame escalado (sin overlays) y continuar
            out_frame = frame
            if DISPLAY_SCALE != 1.0:
                out_frame = cv2.resize(out_frame, None, fx=DISPLAY_SCALE, fy=DISPLAY_SCALE, interpolation=cv2.INTER_CUBIC)
            cv2.imshow('Reconocimiento de Manos', out_frame)
            continue
        seq_probs = model_seq.predict(X_seq, verbose=0)[0]
        top_idx = int(np.argmax(seq_probs))
        top_lbl = seq_idx_to_class.get(top_idx, str(top_idx)) if seq_idx_to_class else str(top_idx)
        top_p = float(seq_probs[top_idx])
        # No mostrar overlay de probabilidad cuando solo queremos la traducción
        # No dispares para clase 'none'
        none_names = {'none', 'NONE', 'None'}
        now = time.time()
        if (top_lbl not in none_names) and (top_p >= dyn_threshold) and (now - dyn_last_time >= dyn_cooldown_sec):
            # Añadir al texto ensamblado el gesto detectado (p.ej., 'Z')
            assembled_word += top_lbl
            # Reflejar también en la letra actual para que se vea en el overlay principal
            current_letter = top_lbl
            dyn_last_time = now
            # Mantener visible la traducción del gesto por un tiempo
            dyn_display_text = top_lbl
            dyn_display_until = now + 1.5
            # limpiar buffer para esperar un nuevo gesto
            seq_buffer.clear()
            # Log en consola para depuración (no afecta a la UI)
            try:
                print(f"[Dinámico] Detectado: {top_lbl} (p={top_p:.2f})")
            except Exception:
                pass

    # Mostrar frame (escalado si se definió DISPLAY_SCALE)
    out_frame = frame
    if DISPLAY_SCALE != 1.0:
        out_frame = cv2.resize(out_frame, None, fx=DISPLAY_SCALE, fy=DISPLAY_SCALE, interpolation=cv2.INTER_CUBIC)
    cv2.imshow('Reconocimiento de Manos', out_frame)

    key = cv2.waitKey(1)
    if key == 27:  # ESC
        break
    if key in (ord('d'), ord('D')):
        debug_mode = not debug_mode
    if key in (ord('g'), ord('G')):
        dynamic_mode = not dynamic_mode
        # resetear estado al cambiar
        seq_buffer.clear()
        dyn_last_time = 0.0
    if key == ord('['):
        dyn_threshold = max(0.10, dyn_threshold - 0.05)
    if key == ord(']'):
        dyn_threshold = min(0.95, dyn_threshold + 0.05)
    if key == ord('c'):
        if current_letter != '':
            assembled_word += current_letter
    if key == ord('r'):
        assembled_word = ''

# Liberar recursos
cap.release()
cv2.destroyAllWindows()
