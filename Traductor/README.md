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

## Sistema de Modelo Dinámico (Reconocimiento de Gestos Secuenciales)

El sistema de modelo dinámico permite reconocer gestos que requieren una secuencia de movimientos (por ejemplo, palabras o letras dinámicas). El flujo completo es:

### 1. Captura de Secuencias

- Carpeta de destino: `sequences/`
  - Dentro de `sequences/` debe haber una subcarpeta por cada clase/gesto dinámico (ejemplo: `hola/`, `adios/`, `g/`, etc.).
  - Cada subcarpeta contendrá archivos `.npz` generados por la captura, cada uno con una secuencia (matriz bajo la clave `X`).
- Script recomendado: `herramientas/capture_sequences.py` (o `capture_dataset.py` si existe).
- Ejemplo de uso:
  ```bash
  python herramientas/capture_sequences.py --out sequences/hola/20251029_120000_seq1.npz
  ```

### 2. Entrenamiento del Modelo Dinámico

- Script principal: `herramientas/c_model_seq.py`
- Entrada: todos los `.npz` en las subcarpetas de `sequences/`
- Salida:
  - `Model_seq.keras` (modelo dinámico entrenado, formato Keras)
  - `sequences_mapping.pickle` (mapeo de clases y parámetros)
- Ejemplo de entrenamiento:
  ```bash
  python herramientas/c_model_seq.py --sequences-dir sequences --epochs 30 --batch 32
  ```
  - Puedes cambiar el nombre de salida con `--out Model_seq.h5` si prefieres formato HDF5.

### 3. Prueba y Uso del Modelo Dinámico

- Script principal: `App.py`
- Archivos requeridos:
  - `Model_seq.keras` (el sistema intentará cargar primero este archivo)
  - `sequences_mapping.pickle`
- El sistema detecta automáticamente si hay un modelo dinámico disponible y lo usa para reconocer gestos secuenciales en tiempo real.
- El buffer de secuencia se llena automáticamente y, cuando hay suficientes frames, se realiza la inferencia.

### Resumen de Carpetas y Archivos Clave

- `sequences/` — Secuencias capturadas por clase (archivos `.npz`)
- `herramientas/capture_sequences.py` — Script para capturar gestos dinámicos
- `herramientas/c_model_seq.py` — Script para entrenar el modelo dinámico
- `Model_seq.keras` — Modelo dinámico entrenado (formato Keras, preferido)
- `sequences_mapping.pickle` — Mapeo de clases dinámicas
- `App.py` — Prueba y uso en tiempo real

### Notas

- Si existen ambos archivos `Model_seq.keras` y `Model_seq.h5`, el sistema usará por defecto `Model_seq.keras`.
- Puedes ajustar la longitud de las secuencias y otros parámetros en los scripts de captura y entrenamiento.

---

## Posibles mejoras

- Balanceo de clases y data augmentation con perturbaciones de landmarks.
- Suavizado temporal (votación de ventanas) para estabilidad de la letra detectada.
- Exportar a TensorFlow Lite para dispositivos embebidos.
- Añadir pruebas rápidas y scripts de evaluación.
