"""
Script para Procesar y Entrenar Nuevas Categorías de Señas LSC
Lee datos capturados, los procesa y actualiza el modelo
"""

import pickle
import numpy as np
import os
from glob import glob
from sklearn.model_selection import train_test_split
from tensorflow.keras.models import load_model, Model
from tensorflow.keras.layers import Dense, Dropout, Input
from tensorflow.keras.utils import to_categorical
from tensorflow.keras.optimizers import Adam
import json

class ProcesadorCategoriaLSC:
    def __init__(self, categoria):
        """
        Inicializa el procesador de categoría
        
        Args:
            categoria (str): Nombre de la categoría a procesar
        """
        self.categoria = categoria
        self.data_dir = f'datos_entrenamiento/{categoria}'
        self.model_path = 'Model.h5'
        self.mapping_path = 'classes_mapping.pickle'
        
        # Cargar modelo y mapeo existente
        self.cargar_modelo_existente()
    
    def cargar_modelo_existente(self):
        """Carga el modelo y mapeo de clases existente"""
        try:
            self.model = load_model(self.model_path, compile=False)
            print(f"✅ Modelo cargado: {self.model_path}")
            
            with open(self.mapping_path, 'rb') as f:
                mapping = pickle.load(f)
                self.idx_to_class = mapping['idx_to_class']
                self.class_to_idx = {v: int(k) for k, v in self.idx_to_class.items()}
            
            self.num_classes_original = len(self.idx_to_class)
            print(f"✅ Clases existentes: {self.num_classes_original}")
            print(f"   {list(self.idx_to_class.values())}")
            
        except Exception as e:
            print(f"❌ Error al cargar modelo: {e}")
            self.model = None
            self.idx_to_class = {}
            self.class_to_idx = {}
            self.num_classes_original = 0
    
    def cargar_datos_categoria(self):
        """Carga todos los archivos pickle de la categoría"""
        print(f"\n📂 Cargando datos de categoría: {self.categoria}")
        
        X_list = []
        y_list = []
        
        # Buscar todas las subcarpetas (una por seña)
        sena_dirs = [d for d in os.listdir(self.data_dir) 
                     if os.path.isdir(os.path.join(self.data_dir, d))]
        
        nuevas_clases = []
        
        for sena_name in sena_dirs:
            sena_path = os.path.join(self.data_dir, sena_name)
            pickle_files = glob(f'{sena_path}/*.pickle')
            
            print(f"\n  📁 Seña: {sena_name}")
            print(f"     Archivos: {len(pickle_files)}")
            
            sena_landmarks = []
            
            for pickle_file in pickle_files:
                with open(pickle_file, 'rb') as f:
                    data = pickle.load(f)
                    landmarks = data['landmarks']
                    sena_landmarks.extend(landmarks)
            
            print(f"     Muestras: {len(sena_landmarks)}")
            
            if len(sena_landmarks) > 0:
                # Agregar a dataset
                X_list.extend(sena_landmarks)
                
                # Asignar índice de clase
                if sena_name not in self.class_to_idx:
                    # Nueva clase
                    nuevo_idx = self.num_classes_original + len(nuevas_clases)
                    self.class_to_idx[sena_name] = nuevo_idx
                    self.idx_to_class[str(nuevo_idx)] = sena_name
                    nuevas_clases.append(sena_name)
                
                clase_idx = self.class_to_idx[sena_name]
                y_list.extend([clase_idx] * len(sena_landmarks))
        
        print(f"\n✅ Datos cargados:")
        print(f"   Total muestras: {len(X_list)}")
        print(f"   Nuevas clases: {len(nuevas_clases)}")
        print(f"   Clases nuevas: {nuevas_clases}")
        print(f"   Total clases: {len(self.idx_to_class)}")
        
        return np.array(X_list), np.array(y_list), nuevas_clases
    
    def preparar_datos(self, X, y):
        """Divide los datos en train/val/test"""
        print("\n📊 Preparando datos...")
        
        # Normalizar landmarks
        X_norm = X / np.max(np.abs(X))
        
        # Dividir en train/test (80/20)
        X_train, X_test, y_train, y_test = train_test_split(
            X_norm, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # Dividir train en train/val (80/20 del 80% = 64/16)
        X_train, X_val, y_train, y_val = train_test_split(
            X_train, y_train, test_size=0.2, random_state=42, stratify=y_train
        )
        
        print(f"✅ Datos preparados:")
        print(f"   Train: {len(X_train)} muestras")
        print(f"   Val: {len(X_val)} muestras")
        print(f"   Test: {len(X_test)} muestras")
        
        return X_train, X_val, X_test, y_train, y_val, y_test
    
    def expandir_modelo(self, nuevas_clases):
        """Expande el modelo para incluir nuevas clases"""
        print(f"\n🔧 Expandiendo modelo...")
        
        num_clases_total = len(self.idx_to_class)
        
        if self.model is None:
            # Crear modelo desde cero
            print("   Creando modelo nuevo...")
            input_layer = Input(shape=(63,))
            x = Dense(128, activation='relu')(input_layer)
            x = Dropout(0.3)(x)
            x = Dense(64, activation='relu')(x)
            x = Dropout(0.3)(x)
            output_layer = Dense(num_clases_total, activation='softmax')(x)
            
            self.model = Model(inputs=input_layer, outputs=output_layer)
        else:
            # Expandir modelo existente
            print(f"   Expandiendo de {self.num_classes_original} a {num_clases_total} clases...")
            
            # Obtener arquitectura hasta la última capa
            for layer in self.model.layers[:-1]:
                layer.trainable = True  # Permitir re-entrenamiento
            
            # Crear nueva capa de salida
            x = self.model.layers[-2].output
            new_output = Dense(num_clases_total, activation='softmax', name='new_output')(x)
            
            # Crear nuevo modelo
            self.model = Model(inputs=self.model.input, outputs=new_output)
        
        # Compilar
        self.model.compile(
            optimizer=Adam(learning_rate=0.001),
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
        
        print("✅ Modelo expandido y compilado")
        self.model.summary()
    
    def entrenar_modelo(self, X_train, X_val, y_train, y_val):
        """Entrena el modelo con los nuevos datos"""
        print(f"\n🚀 Entrenando modelo...")
        
        # Convertir a categorical
        num_clases = len(self.idx_to_class)
        y_train_cat = to_categorical(y_train, num_clases)
        y_val_cat = to_categorical(y_val, num_clases)
        
        # Entrenar
        history = self.model.fit(
            X_train, y_train_cat,
            validation_data=(X_val, y_val_cat),
            epochs=50,
            batch_size=32,
            verbose=1
        )
        
        print("✅ Entrenamiento completado")
        
        return history
    
    def evaluar_modelo(self, X_test, y_test):
        """Evalúa el modelo con datos de prueba"""
        print(f"\n📊 Evaluando modelo...")
        
        y_test_cat = to_categorical(y_test, len(self.idx_to_class))
        loss, accuracy = self.model.evaluate(X_test, y_test_cat, verbose=0)
        
        print(f"✅ Resultados:")
        print(f"   Pérdida: {loss:.4f}")
        print(f"   Precisión: {accuracy*100:.2f}%")
        
        return accuracy
    
    def guardar_modelo(self):
        """Guarda el modelo actualizado"""
        print(f"\n💾 Guardando modelo...")
        
        # Guardar modelo
        backup_path = f'Model_backup_{self.categoria}.h5'
        os.rename(self.model_path, backup_path) if os.path.exists(self.model_path) else None
        
        self.model.save(self.model_path)
        print(f"   ✅ Modelo guardado: {self.model_path}")
        print(f"   📦 Backup creado: {backup_path}")
        
        # Guardar mapeo
        backup_mapping = f'classes_mapping_backup_{self.categoria}.pickle'
        os.rename(self.mapping_path, backup_mapping) if os.path.exists(self.mapping_path) else None
        
        mapping = {
            'idx_to_class': self.idx_to_class,
            'class_to_idx': self.class_to_idx
        }
        
        with open(self.mapping_path, 'wb') as f:
            pickle.dump(mapping, f)
        
        print(f"   ✅ Mapeo guardado: {self.mapping_path}")
        print(f"   📦 Backup creado: {backup_mapping}")
        
        # Guardar en JSON (legible)
        json_path = 'classes_mapping.json'
        with open(json_path, 'w', encoding='utf-8') as f:
            json.dump(self.idx_to_class, f, indent=2, ensure_ascii=False)
        
        print(f"   ✅ Mapeo JSON: {json_path}")
    
    def procesar_categoria_completa(self):
        """Ejecuta el proceso completo"""
        print("\n" + "="*60)
        print(f"🚀 PROCESANDO CATEGORÍA: {self.categoria.upper()}")
        print("="*60)
        
        # 1. Cargar datos
        X, y, nuevas_clases = self.cargar_datos_categoria()
        
        if len(X) == 0:
            print("\n❌ No se encontraron datos para procesar")
            return False
        
        # 2. Preparar datos
        X_train, X_val, X_test, y_train, y_val, y_test = self.preparar_datos(X, y)
        
        # 3. Expandir modelo
        self.expandir_modelo(nuevas_clases)
        
        # 4. Entrenar
        history = self.entrenar_modelo(X_train, X_val, y_train, y_val)
        
        # 5. Evaluar
        accuracy = self.evaluar_modelo(X_test, y_test)
        
        if accuracy < 0.85:
            print(f"\n⚠️ ADVERTENCIA: Precisión baja ({accuracy*100:.2f}%)")
            print("   Se recomienda capturar más datos o ajustar hiperparámetros")
        
        # 6. Guardar
        self.guardar_modelo()
        
        print("\n" + "="*60)
        print("✅ PROCESO COMPLETADO")
        print("="*60)
        print(f"\nResumen:")
        print(f"  Categoría: {self.categoria}")
        print(f"  Nuevas clases: {len(nuevas_clases)}")
        print(f"  Total clases: {len(self.idx_to_class)}")
        print(f"  Precisión: {accuracy*100:.2f}%")
        print(f"\nPróximo paso:")
        print(f"  1. Actualizar TraduccionBackend.jsx:")
        print(f"     {self.categoria}: {{ entrenado: true }}")
        print(f"  2. Reiniciar backend: python manage.py runserver")
        print(f"  3. Probar en: http://localhost:5173/app/traducciones")
        
        return True


def main():
    import argparse
    
    parser = argparse.ArgumentParser(description='Procesar y entrenar nueva categoría LSC')
    parser.add_argument('--categoria', type=str, required=True,
                       help='Categoría a procesar (ej: saludos, colores)')
    
    args = parser.parse_args()
    
    procesador = ProcesadorCategoriaLSC(args.categoria)
    procesador.procesar_categoria_completa()


if __name__ == '__main__':
    main()
