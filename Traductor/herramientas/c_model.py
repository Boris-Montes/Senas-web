# IMPORTACIONES
import pickle
import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers

# -------- CONFIGURACIÓN --------
# Rutas de los archivos pickle
train_file = 'data_train.pickle'
val_file   = 'data_val.pickle'
test_file  = 'data_test.pickle'

# -------- CARGA DE DATOS --------
def load_pickle(file_path):
    with open(file_path, 'rb') as f:
        data = pickle.load(f)
    return data['data'], data['labels']

# -------- PROCESAMIENTO Y CARGA DE DATOS --------
print("📦 Cargando vectores de características (landmarks)...")

# Carga de los datos
X_train, y_train = load_pickle(train_file)
X_val, y_val     = load_pickle(val_file)
X_test, y_test   = load_pickle(test_file)

# Convierte a numpy arrays
X_train, y_train = np.array(X_train), np.array(y_train)
X_val, y_val     = np.array(X_val), np.array(y_val)
X_test, y_test   = np.array(X_test), np.array(y_test)

# Información de entrada y salida
# Calcular num_classes de forma robusta para evitar etiquetas fuera de rango
max_label = int(max(y_train.max(), y_val.max(), y_test.max()))
num_classes_from_labels = max_label + 1

# Intentar leer el mapping si existe para conocer el total de clases definidas
try:
    with open('classes_mapping.pickle', 'rb') as f:
        mapping = pickle.load(f)
    num_classes_from_mapping = len(mapping.get('idx_to_class', {}))
except Exception:
    num_classes_from_mapping = num_classes_from_labels

num_classes = max(num_classes_from_labels, num_classes_from_mapping)
input_shape = X_train.shape[1:]  # Ejemplo: (42,)

print(f'✔ Datos cargados:')
print(f'- Entrenamiento: {X_train.shape}, {y_train.shape}')
print(f'- Validación:    {X_val.shape}, {y_val.shape}')
print(f'- Test:          {X_test.shape}, {y_test.shape}')
print(f'- Clases (salida del modelo): {num_classes}')

# -------- CONSTRUCCIÓN DEL MODELO --------
model = keras.Sequential([
    layers.Input(shape=input_shape),         # Entrada tipo vector (e.g., 42,)
    layers.Dense(128, activation='relu'),
    layers.Dropout(0.3),
    layers.Dense(64, activation='relu'),
    layers.Dropout(0.3),
    layers.Dense(num_classes, activation='softmax')
])

model.compile(optimizer='adam',
              loss='sparse_categorical_crossentropy',
              metrics=['accuracy'])

# -------- ENTRENAMIENTO --------
history = model.fit(X_train, y_train,
                    validation_data=(X_val, y_val),
                    epochs=30,
                    batch_size=32)

# -------- EVALUACIÓN FINAL --------
test_loss, test_acc = model.evaluate(X_test, y_test)
print(f'\n✅ Precisión en el set de test: {test_acc:.4f}')

# -------- GUARDADO DEL MODELO --------
model.save('Model.h5')
print('✔ Modelo guardado como modelo_manos.h5')
