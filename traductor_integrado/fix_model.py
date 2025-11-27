#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Script para recrear el modelo manualmente y cargar solo los pesos
"""

import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
import h5py
import shutil

print("=" * 60)
print("RECREANDO MODELO COMPATIBLE")
print("=" * 60)

# Crear modelo con la arquitectura exacta
model = keras.Sequential([
    layers.Input(shape=(42,)),  # Versión compatible sin batch_shape
    layers.Dense(128, activation='relu', name='dense'),
    layers.Dropout(0.3, name='dropout'),
    layers.Dense(64, activation='relu', name='dense_1'),
    layers.Dropout(0.3, name='dropout_1'),
    layers.Dense(31, activation='softmax', name='dense_2')
], name='sequential')

print("✅ Modelo creado")
model.summary()

# Cargar solo los pesos desde el archivo H5
print("\n🔄 Cargando pesos desde Model.h5...")
try:
    model.load_weights('Model.h5')
    print("✅ Pesos cargados exitosamente")
    
    # Hacer respaldo del original
    print("\n💾 Haciendo respaldo...")
    shutil.copy('Model.h5', 'Model_legacy_backup.h5')
    print("✅ Respaldo en Model_legacy_backup.h5")
    
    # Guardar modelo completo en formato nuevo
    print("\n💾 Guardando modelo en formato compatible...")
    model.save('Model.h5')
    print("✅ Model.h5 actualizado con formato compatible")
    
    print("\n✅ PROCESO COMPLETADO")
    print("   El modelo ahora debería funcionar correctamente")
    
except Exception as e:
    print(f"❌ Error: {e}")
    import traceback
    traceback.print_exc()

print("=" * 60)
