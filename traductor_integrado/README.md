# Traductor de Lenguaje de Señas (mano)

Este proyecto detecta landmarks de la mano con MediaPipe y clasifica letras del alfabeto usando un modelo Keras entrenado sobre vectores 2D (x, y) normalizados por bounding box. La app principal (`App.py`) abre la cámara, muestra la letra actual y permite ir formando una palabra.

## Estructura

- `App.py`: Infiere en tiempo real con la webcam. Carga `Model.h5` y `classes_mapping.pickle`.
- `herramientas/c_dataset.py`: Procesa imágenes por clase en `data/` para generar `data_train/val/test.pickle` con vectores de landmarks.
- `herramientas/c_model.py`: Entrena una red densa sobre los vectores y guarda el modelo en `Model.h5`.
- `herramientas/collect_imgs.py`: Utilidades para extraer secuencias desde videos (opcional).
- `data/`: Directorios por letra (a, b, c, ...), con imágenes.

## Requisitos

Instala dependencias en un entorno virtual (Windows Bash):

```bash
python -m venv venv
source venv/Scripts/activate
pip install --upgrade pip
pip install -r requirements.txt
```

Notas:

- En Windows CPU, TensorFlow 2.10.\* suele ser la última serie soportada con `pip`. Para GPU, adapta CUDA/cuDNN.
- Si `mediapipe` falla en instalación binaria, intenta una versión compatible con tu Python (por ejemplo, Python 3.10).

## Entrenamiento

1. Organiza `data/` con subcarpetas por letra y sus imágenes.
2. Asegúrate de tener `classes_mapping.pickle` con `{'class_to_idx': {...}, 'idx_to_class': {...}}`.
3. Genera los pickles de dataset:
   ```bash
   source venv/Scripts/activate
   python herramientas/c_dataset.py
   ```
4. Entrena el modelo:
   ```bash
   python herramientas/c_model.py
   ```

## Ejecución de la app

Con el entorno activo y el modelo/mapeo listos:

```bash
python App.py
```

Atajos dentro de la ventana:

- C: captura la letra actual y la añade a la palabra.
- R: reinicia la palabra.
- ESC: salir.

## Consejos de uso y calidad

- Iluminación estable y fondo simple ayudan a MediaPipe.
- El clasificador es sensible a la mano izquierda/derecha; en `App.py` se corrige invirtiendo X si la mano es derecha.
- Guarda checkpoints del entrenamiento y mide accuracy en `test` antes de usar en producción.

## Posibles mejoras

- Balanceo de clases y data augmentation con perturbaciones de landmarks.
- Suavizado temporal (votación de ventanas) para estabilidad de la letra detectada.
- Exportar a TensorFlow Lite para dispositivos embebidos.
- Añadir pruebas rápidas y scripts de evaluación.
