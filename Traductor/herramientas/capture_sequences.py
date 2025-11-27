import argparse
import os
import time
from collections import deque
from datetime import datetime

import cv2
import mediapipe as mp
import numpy as np


"""
Script de captura de secuencias de gestos dinámicos con MediaPipe Hands.

Guarda secuencias de T frames (landmarks normalizados por bbox y con flip de mano derecha)
como matrices de forma (T, 42) en archivos NPZ: sequences/<label>/<timestamp>_seq<N>.npz

Uso básico:
  python herramientas/capture_sequences.py --label Z --frames 32 --samples 100

Controles en ventana:
  - ESPACIO: iniciar captura de una secuencia (grabará T frames válidos)
  - ESC: salir

Recomendaciones:
  - Antes de cada captura, posiciona la mano lista para trazar el gesto.
  - Durante la captura (1-2 s), realiza el gesto completo.
  - Mantén la mano dentro del encuadre y en tamaño suficiente.
"""

mp_hands = mp.solutions.hands
mp_drawing = mp.solutions.drawing_utils


def normalize_landmarks(hand_landmarks, handedness, img_w, img_h):
    """Normaliza landmarks por bbox (x,y en [0,1]) y aplica flip en X para mano derecha.
    Devuelve un vector de 42 elementos [x1,y1,x2,y2,...].
    """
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


def capture_sequence(cap, hands, T, min_bbox_px=60, draw=True):
    """Captura una secuencia de T frames con landmarks válidos. Devuelve ndarray (T, 42) o None."""
    seq = []
    h = w = None
    # Esperar a tener una mano válida y capturar T frames válidos
    while len(seq) < T:
        ok, frame = cap.read()
        if not ok:
            break
        frame = cv2.flip(frame, 1)
        if h is None or w is None:
            h, w = frame.shape[:2]

        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        res = hands.process(rgb)

        feats = None
        if res.multi_hand_landmarks and res.multi_handedness:
            # Usar la primera mano detectada
            hand_landmarks = res.multi_hand_landmarks[0]
            handedness = res.multi_handedness[0].classification[0].label

            # Verificar tamaño mínimo de mano en píxeles para evitar ruido
            xs_px = [int(lm.x * w) for lm in hand_landmarks.landmark]
            ys_px = [int(lm.y * h) for lm in hand_landmarks.landmark]
            bbox_w = max(xs_px) - min(xs_px)
            bbox_h = max(ys_px) - min(ys_px)
            if max(bbox_w, bbox_h) >= min_bbox_px:
                feats = normalize_landmarks(hand_landmarks, handedness, w, h)

            if draw:
                mp_drawing.draw_landmarks(frame, hand_landmarks, mp_hands.HAND_CONNECTIONS)

        # Solo añadimos frame si hay landmarks válidos
        if feats is not None:
            seq.append(feats)
            cv2.putText(frame, f"Capturando {len(seq)}/{T}", (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 200, 0), 2)
        else:
            cv2.putText(frame, "Esperando mano valida...", (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 200), 2)

        cv2.imshow('Capture Sequence', frame)
        if cv2.waitKey(1) & 0xFF == 27:  # ESC para abortar
            return None

    if len(seq) == T:
        return np.stack(seq, axis=0)
    return None


def main():
    parser = argparse.ArgumentParser(description='Capturar secuencias de gestos dinamicos con MediaPipe Hands')
    parser.add_argument('--label', required=True, help='Etiqueta de la clase (p.ej., Z)')
    parser.add_argument('--frames', type=int, default=64, help='Frames por secuencia (T)')
    parser.add_argument('--samples', type=int, default=50, help='Numero de secuencias a capturar')
    parser.add_argument('--outdir', default='sequences', help='Directorio raiz para guardar secuencias')
    parser.add_argument('--min-bbox', type=int, default=60, help='Tamano minimo de mano en pixeles para aceptar frame')
    args = parser.parse_args()

    out_dir = os.path.join(args.outdir, args.label)
    os.makedirs(out_dir, exist_ok=True)

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print('No se pudo abrir la camara')
        return

    with mp_hands.Hands(static_image_mode=False,
                        max_num_hands=1,
                        min_detection_confidence=0.5,
                        min_tracking_confidence=0.5) as hands:
        print('Ventana activa: Capture Sequence')
        print('Presiona ESPACIO para capturar una secuencia, ESC para salir')
        captured = 0

        while captured < args.samples:
            ok, frame = cap.read()
            if not ok:
                break
            frame = cv2.flip(frame, 1)

            cv2.putText(frame, f"Label: {args.label} | Capturadas: {captured}/{args.samples}", (20, 30),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
            cv2.putText(frame, "ESPACIO: grabar secuencia  |  ESC: salir", (20, 60),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.7, (200, 255, 200), 2)

            cv2.imshow('Capture Sequence', frame)
            key = cv2.waitKey(1) & 0xFF
            if key == 27:  # ESC
                break
            if key == 32:  # SPACE
                # breve cuenta regresiva
                for c in [3, 2, 1]:
                    vis = frame.copy()
                    cv2.putText(vis, f"Grabando en {c}...", (20, 120), cv2.FONT_HERSHEY_SIMPLEX, 1.2, (0, 255, 255), 3)
                    cv2.imshow('Capture Sequence', vis)
                    cv2.waitKey(500)

                seq = capture_sequence(cap, hands, args.frames, args.min_bbox, draw=True)
                if seq is None:
                    print('Captura cancelada o invalida.')
                    continue

                timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
                fname = os.path.join(out_dir, f"{timestamp}_seq{captured+1}.npz")
                np.savez_compressed(fname, X=seq, label=args.label)
                print(f"Guardado: {fname}  |  shape: {seq.shape}")
                captured += 1

    cap.release()
    cv2.destroyAllWindows()


if __name__ == '__main__':
    main()
