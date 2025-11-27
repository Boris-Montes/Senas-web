#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Script para cargar modelo legacy y guardarlo en formato compatible
"""

import tensorflow as tf
from tensorflow import keras
import pickle
import os

print("=" * 60)
print("CARGANDO MODELO LEGACY")
print("=" * 60)

# Cargar mapeo de clases
with open('classes_mapping.pickle', 'rb') as f:
    classes_mapping = pickle.load(f)

num_classes = len(classes_mapping)
print(f"✅ Clases: {num_classes}")
print(f"✅ Mapeo: {classes_mapping}")

# Intentar cargar el modelo con custom_objects
try:
    print("\n🔄 Intentando cargar con load_model estándar...")
    model = keras.models.load_model('Model.h5')
    print("✅ Modelo cargado exitosamente")
    
except Exception as e:
    print(f"❌ Error: {e}")
    print("\n🔄 Intentando cargar configuración manualmente...")
    
    # Cargar solo la arquitectura sin los pesos
    try:
        import h5py
        
        with h5py.File('Model.h5', 'r') as f:
            # Ver la estructura
            print("\n📋 Estructura del archivo H5:")
            def print_structure(name, obj):
                print(f"  {name}: {type(obj)}")
            f.visititems(print_structure)
            
            # Intentar obtener el config
            if 'model_config' in f.attrs:
                import json
                config = json.loads(f.attrs.get('model_config'))
                print(f"\n📋 Config encontrado:")
                print(json.dumps(config, indent=2))
                
                # Modificar batch_shape a input_shape
                if 'config' in config and 'layers' in config['config']:
                    for layer in config['config']['layers']:
                        if 'config' in layer and 'batch_shape' in layer['config']:
                            batch_shape = layer['config'].pop('batch_shape')
                            # Convertir batch_shape a input_shape (quitar el batch dimension)
                            input_shape = batch_shape[1:]  # [None, 42] -> [42]
                            layer['config']['input_shape'] = input_shape
                            print(f"✅ Convertido batch_shape {batch_shape} a input_shape {input_shape}")
                
                # Reconstruir el modelo desde el config
                print("\n🔄 Reconstruyendo modelo desde config...")
                model = keras.models.model_from_config(config['config'])
                
                # Cargar los pesos
                print("🔄 Cargando pesos...")
                model.load_weights('Model.h5')
                print("✅ Pesos cargados")
                
                # Guardar en formato nuevo
                print("\n💾 Guardando modelo en formato compatible...")
                model.save('Model_fixed.h5')
                print("✅ Guardado como Model_fixed.h5")
                
                # Reemplazar el original
                import shutil
                shutil.copy('Model.h5', 'Model_backup_original.h5')
                shutil.copy('Model_fixed.h5', 'Model.h5')
                print("✅ Model.h5 actualizado")
                print("✅ Respaldo en Model_backup_original.h5")
                
    except Exception as e2:
        print(f"❌ Error al cargar manualmente: {e2}")
        import traceback
        traceback.print_exc()

print("\n" + "=" * 60)
print("PROCESO COMPLETADO")
print("=" * 60)
