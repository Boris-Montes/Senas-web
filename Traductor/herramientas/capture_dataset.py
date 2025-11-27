import os
import cv2

DATA_DIR = 'data'
LABEL = os.environ.get('LABEL', 'a')  # define la clase por variable de entorno o cambia aquí
N = int(os.environ.get('N', '200'))   # número de imágenes a capturar

os.makedirs(os.path.join(DATA_DIR, LABEL), exist_ok=True)

cap = cv2.VideoCapture(0)
count = 0

print(f'Capturando {N} imágenes para la clase "{LABEL}". Presiona ESC para salir.')

while count < N:
    ret, frame = cap.read()
    if not ret:
        break

    frame = cv2.flip(frame, 1)
    h, w, _ = frame.shape
    # Cuadro guía
    cv2.rectangle(frame, (int(w*0.2), int(h*0.2)), (int(w*0.8), int(h*0.8)), (0, 255, 0), 2)
    cv2.putText(frame, f'Clase: {LABEL}  ({count}/{N})', (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255,255,255), 2)

    cv2.imshow('Captura dataset', frame)

    key = cv2.waitKey(1)
    if key == 27:  # ESC
        break
    if key == ord('c'):
        out_path = os.path.join(DATA_DIR, LABEL, f'{count}.jpg')
        cv2.imwrite(out_path, frame)
        count += 1

cap.release()
cv2.destroyAllWindows()
print('Listo.')
