import os
import cv2
import numpy as np
import mediapipe as mp

VIDEO_DIR = './videos'
SEQUENCE_DIR = './secuencias_from_videos'
n_frames = 30  # ajustar según la duración del gesto

# Inicializar MediaPipe
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(static_image_mode=False, max_num_hands=1, min_detection_confidence=0.5)

# Crear carpeta de salida
os.makedirs(SEQUENCE_DIR, exist_ok=True)

# Recorrer carpetas dentro de videos/
for class_name in os.listdir(VIDEO_DIR):
    class_path = os.path.join(VIDEO_DIR, class_name)
    if not os.path.isdir(class_path):
        continue  # saltar si no es una carpeta

    output_class_dir = os.path.join(SEQUENCE_DIR, class_name)
    os.makedirs(output_class_dir, exist_ok=True)

    # Recorrer los videos dentro de la carpeta de la clase
    for video_file in os.listdir(class_path):
        if not video_file.endswith('.mp4'):
            continue

        video_path = os.path.join(class_path, video_file)
        cap = cv2.VideoCapture(video_path)
        sequence_data = []

        while len(sequence_data) < n_frames:
            ret, frame = cap.read()
            if not ret:
                break

            frame = cv2.flip(frame, 1)
            img_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results = hands.process(img_rgb)

            frame_landmarks = np.zeros((42,), dtype=np.float32)
            if results.multi_hand_landmarks:
                hand_landmarks = results.multi_hand_landmarks[0]
                xs = [lm.x for lm in hand_landmarks.landmark]
                ys = [lm.y for lm in hand_landmarks.landmark]
                xmin, ymin = min(xs), min(ys)

                coords = []
                for lm in hand_landmarks.landmark:
                    coords += [lm.x - xmin, lm.y - ymin]
                frame_landmarks = np.array(coords, dtype=np.float32)

            sequence_data.append(frame_landmarks)

        cap.release()

        if len(sequence_data) == n_frames:
            save_name = video_file.replace('.mp4', '.npy')
            save_path = os.path.join(output_class_dir, save_name)
            np.save(save_path, np.array(sequence_data))
            print(f"✅ Guardado: {save_path}")
        else:
            print(f"⚠ {video_file} tiene menos de {n_frames} frames. Omitido.")

hands.close()
