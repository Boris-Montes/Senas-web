"""
Entrenamiento Rapido del Modelo LSC
Entrena el modelo compatible con TensorFlow 2.15
"""

import pickle
import numpy as np
from tensorflow import keras
from tensorflow.keras import layers, models

print("="*60)
print("ENTRENAMIENTO DEL MODELO LSC")
print("="*60)

# Cargar mapeo
print("\nCargando configuracion...")
with open('classes_mapping.pickle', 'rb') as f:
    mapping = pickle.load(f)

idx_to_class = mapping['idx_to_class']
class_to_idx = mapping['class_to_idx']
num_classes = len(idx_to_class)

print(f"OK Clases: {num_classes}")

# Cargar datos
print("\nCargando datos...")
with open('data_train.pickle', 'rb') as f:
    data_train = pickle.load(f)
with open('data_val.pickle', 'rb') as f:
    data_val = pickle.load(f)

# Preparar datos
print("Preparando datos...")
X_train = np.array(data_train['data'])
y_train = np.array(data_train['labels'])
X_val = np.array(data_val['data'])
y_val = np.array(data_val['labels'])

print(f"OK Train: {X_train.shape}, Val: {X_val.shape}")

# Cargar modelo
print("\nCargando modelo...")
model = keras.models.load_model('Model_compatible.h5')
print("OK Modelo cargado")

# Entrenar
print("\nEntrenando modelo...")
print("(Esto puede tardar unos minutos)")

history = model.fit(
    X_train, y_train,
    validation_data=(X_val, y_val),
    epochs=50,
    batch_size=32,
    verbose=1
)

# Guardar
print("\nGuardando modelo entrenado...")
model.save('Model.h5')
print("OK Guardado: Model.h5")

# Métricas finales
print("\nResultados finales:")
print(f"   Train accuracy: {history.history['accuracy'][-1]:.4f}")
print(f"   Val accuracy: {history.history['val_accuracy'][-1]:.4f}")

print("\n" + "="*60)
print("ENTRENAMIENTO COMPLETADO")
print("="*60)
print("\nAhora puedes ejecutar: python traductor.py")
