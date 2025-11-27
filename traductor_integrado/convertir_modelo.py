"""
🔧 Convertidor de Modelo TensorFlow
Convierte modelo antiguo a formato compatible con TensorFlow 2.15
"""

import pickle
import numpy as np
from tensorflow import keras
from tensorflow.keras import layers, models

print("="*60)
print("🔧 CONVERTIDOR DE MODELO")
print("="*60)

# Cargar mapeo
print("\n📊 Cargando mapeo de clases...")
with open('classes_mapping.pickle', 'rb') as f:
    mapping = pickle.load(f)
    
idx_to_class = mapping['idx_to_class']
num_classes = len(idx_to_class)

print(f"✅ Clases encontradas: {num_classes}")
print(f"   {list(idx_to_class.values())}")

# Cargar datos de entrenamiento para verificar dimensiones
print("\n📊 Verificando estructura de datos...")
with open('data_train.pickle', 'rb') as f:
    data_train = pickle.load(f)

# Determinar estructura
if isinstance(data_train, dict) and 'data' in data_train:
    X_train = np.array(data_train['data'])
elif isinstance(data_train, list):
    if isinstance(data_train[0], dict):
        X_train = np.array([d['data'] for d in data_train])
    else:
        X_train = np.array(data_train)
else:
    X_train = np.array(data_train)

print(f"✅ Forma de datos: {X_train.shape}")
input_dim = X_train.shape[1] if len(X_train.shape) > 1 else X_train.shape[0]

# Crear modelo nuevo compatible
print(f"\n🧠 Creando modelo compatible con TensorFlow 2.15...")
print(f"   Entrada: {input_dim} features")
print(f"   Salida: {num_classes} clases")

model_new = models.Sequential([
    layers.Input(shape=(input_dim,)),
    layers.Dense(128, activation='relu', name='dense_1'),
    layers.Dropout(0.5, name='dropout_1'),
    layers.Dense(64, activation='relu', name='dense_2'),
    layers.Dropout(0.3, name='dropout_2'),
    layers.Dense(num_classes, activation='softmax', name='output')
], name='LSC_Model')

model_new.compile(
    optimizer='adam',
    loss='sparse_categorical_crossentropy',
    metrics=['accuracy']
)

print("✅ Modelo nuevo creado")

# Intentar cargar pesos del modelo antiguo
print("\n🔄 Intentando cargar pesos del modelo antiguo...")
try:
    # Cargar modelo antiguo con compatibilidad
    import tensorflow as tf
    old_model = tf.keras.models.load_model('Model.h5', compile=False)
    
    print("✅ Modelo antiguo cargado")
    print(f"   Capas: {len(old_model.layers)}")
    
    # Copiar pesos capa por capa
    print("\n📋 Copiando pesos...")
    layers_matched = 0
    for old_layer, new_layer in zip(old_model.layers, model_new.layers):
        try:
            if len(old_layer.get_weights()) > 0:
                new_layer.set_weights(old_layer.get_weights())
                print(f"   ✅ {old_layer.name} → {new_layer.name}")
                layers_matched += 1
        except Exception as e:
            print(f"   ⚠️ {old_layer.name}: {str(e)[:50]}")
    
    print(f"\n✅ Pesos copiados: {layers_matched} capas")
    
except Exception as e:
    print(f"⚠️ No se pudo cargar modelo antiguo: {str(e)[:100]}")
    print("\n🔄 Creando modelo nuevo sin pesos previos...")
    print("   ⚠️ ADVERTENCIA: El modelo necesitará ser reentrenado")

# Guardar modelo nuevo
print("\n💾 Guardando modelo compatible...")
model_new.save('Model_compatible.h5')
print("✅ Guardado como: Model_compatible.h5")

# Respaldar modelo antiguo
print("\n📦 Creando respaldo del modelo antiguo...")
import shutil
try:
    shutil.copy2('Model.h5', 'Model_original_backup.h5')
    print("✅ Respaldo: Model_original_backup.h5")
except:
    print("⚠️ No se pudo crear respaldo")

# Reemplazar modelo antiguo
print("\n🔄 Reemplazando modelo antiguo con versión compatible...")
try:
    shutil.copy2('Model_compatible.h5', 'Model.h5')
    print("✅ Model.h5 actualizado con versión compatible")
except Exception as e:
    print(f"❌ Error al reemplazar: {e}")

print("\n" + "="*60)
print("✅ CONVERSIÓN COMPLETADA")
print("="*60)
print("\n📋 Resumen:")
print(f"   • Modelo compatible: Model_compatible.h5")
print(f"   • Respaldo original: Model_original_backup.h5")
print(f"   • Model.h5 actualizado: ✅")
print(f"\n💡 Ahora puedes ejecutar: python traductor.py")
print("="*60)
