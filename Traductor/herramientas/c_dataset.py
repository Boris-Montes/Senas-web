import os
import pickle
import random
import cv2
import mediapipe as mp

# Configuración MediaPipe
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(static_image_mode=True, min_detection_confidence=0.3)

# Directorio raíz
BASE_DIR = 'data'
IMG_SIZE = 224  # Tamaño de redimensionamiento

# Parámetros de división
train_split = 0.7
val_split = 0.15
test_split = 0.15

# Cargar mapeo clase -> índice
with open('classes_mapping.pickle', 'rb') as f:
    mapping = pickle.load(f)
class_to_idx = mapping['class_to_idx']

# Listas globales
X_train, y_train = [], []
X_val, y_val = [], []
X_test, y_test = [], []

# Procesar cada clase
for cls in class_to_idx:
    cls_dir = os.path.join(BASE_DIR, cls)
    if not os.path.isdir(cls_dir):
        continue

    all_images = os.listdir(cls_dir)
    random.shuffle(all_images)

    n_total = len(all_images)
    n_train = int(n_total * train_split)
    n_val = int(n_total * val_split)
    
    # n_test = n_total - n_train - n_val (lo que queda)

    for idx, img_name in enumerate(all_images):
        img_path = os.path.join(cls_dir, img_name)
        img = cv2.imread(img_path)
        if img is None:
            continue

        img_resized = cv2.resize(img, (IMG_SIZE, IMG_SIZE))
        img_rgb = cv2.cvtColor(img_resized, cv2.COLOR_BGR2RGB)
        results = hands.process(img_rgb)

        if not results.multi_hand_landmarks:
            continue

        for i, hand_lm in enumerate(results.multi_hand_landmarks):
            # Determinar mano derecha/izquierda si está disponible
            handedness = None
            if hasattr(results, 'multi_handedness') and results.multi_handedness and len(results.multi_handedness) > i:
                handedness = results.multi_handedness[i].classification[0].label

            xs = [lm.x for lm in hand_lm.landmark]
            ys = [lm.y for lm in hand_lm.landmark]
            xmin, ymin = min(xs), min(ys)
            xmax, ymax = max(xs), max(ys)
            bw = max(xmax - xmin, 1e-6)
            bh = max(ymax - ymin, 1e-6)

            data_aux = []
            for lm in hand_lm.landmark:
                x = 1 - lm.x if handedness == 'Right' else lm.x
                x_n = (x - xmin) / bw
                y_n = (lm.y - ymin) / bh
                data_aux += [x_n, y_n]

            if idx < n_train:
                X_train.append(data_aux)
                y_train.append(class_to_idx[cls])
            elif idx < n_train + n_val:
                X_val.append(data_aux)
                y_val.append(class_to_idx[cls])
            else:
                X_test.append(data_aux)
                y_test.append(class_to_idx[cls])

# Guardar pickles
splits = {
    'train': (X_train, y_train),
    'val': (X_val, y_val),
    'test': (X_test, y_test)
}

for split_name, (X, y) in splits.items():
    out_file = f'data_{split_name}.pickle'
    with open(out_file, 'wb') as f:
        pickle.dump({'data': X, 'labels': y}, f)
    print(f'✔ {split_name}: {len(X)} muestras guardadas en {out_file}')
