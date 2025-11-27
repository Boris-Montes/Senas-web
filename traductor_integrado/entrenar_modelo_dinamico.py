"""
Script para Entrenar Modelo LSTM con Señas Dinámicas
Procesa secuencias de movimiento y entrena red recurrente
"""

import numpy as np
import pickle
import os
from glob import glob
from sklearn.model_selection import train_test_split
from tensorflow.keras.models import Sequential, load_model
from tensorflow.keras.layers import LSTM, Dense, Dropout, Bidirectional, BatchNormalization
from tensorflow.keras.utils import to_categorical
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau
import json
import matplotlib.pyplot as plt


class EntrenadorModeloDinamico:
    def __init__(self, senas_dinamicas):
        """
        Inicializa el entrenador de modelo LSTM
        
        Args:
            senas_dinamicas (list): Lista de señas dinámicas a entrenar
                                   Ej: ['j', 'z', 'ñ']
        """
        self.senas_dinamicas = senas_dinamicas
        self.data_dir = 'datos_dinamicos'
        self.model_path = 'Model_dinamico.h5'
        self.mapping_path = 'classes_mapping_dinamico.pickle'
        
        self.seq_length = 30  # 30 frames = 1 segundo a 30 fps
        self.num_landmarks = 63  # 21 puntos × 3 coordenadas
        
        self.class_to_idx = {}
        self.idx_to_class = {}
        
    def cargar_datos(self):
        """Carga todas las secuencias de las señas dinámicas"""
        print(f"\n{'='*70}")
        print("📂 CARGANDO DATOS DE SEÑAS DINÁMICAS")
        print(f"{'='*70}\n")
        
        X_list = []
        y_list = []
        
        for idx, sena in enumerate(self.senas_dinamicas):
            print(f"📁 Cargando seña: {sena}")
            
            sena_dir = os.path.join(self.data_dir, sena)
            if not os.path.exists(sena_dir):
                print(f"   ⚠️  Directorio no encontrado: {sena_dir}")
                continue
            
            pickle_files = glob(f'{sena_dir}/*.pickle')
            print(f"   Archivos encontrados: {len(pickle_files)}")
            
            secuencias_sena = []
            
            for pickle_file in pickle_files:
                with open(pickle_file, 'rb') as f:
                    data = pickle.load(f)
                    secuencias = data['secuencias']
                    secuencias_sena.extend(secuencias)
            
            print(f"   ✅ Secuencias cargadas: {len(secuencias_sena)}")
            
            if len(secuencias_sena) > 0:
                # Agregar al dataset
                for secuencia in secuencias_sena:
                    # Normalizar longitud a seq_length frames
                    secuencia_norm = self._normalizar_secuencia(secuencia)
                    X_list.append(secuencia_norm)
                    y_list.append(idx)
                
                # Mapeo de clases
                self.class_to_idx[sena] = idx
                self.idx_to_class[str(idx)] = sena
        
        if len(X_list) == 0:
            raise ValueError("❌ No se encontraron datos para entrenar")
        
        X = np.array(X_list)
        y = np.array(y_list)
        
        print(f"\n{'='*70}")
        print("✅ DATOS CARGADOS EXITOSAMENTE")
        print(f"{'='*70}")
        print(f"📊 Estadísticas:")
        print(f"   • Total secuencias: {len(X)}")
        print(f"   • Señas únicas: {len(self.senas_dinamicas)}")
        print(f"   • Shape de datos: {X.shape}")
        print(f"   • Frames por secuencia: {self.seq_length}")
        print(f"   • Landmarks por frame: {self.num_landmarks}")
        print(f"\n   Distribución por clase:")
        for sena in self.senas_dinamicas:
            if sena in self.class_to_idx:
                idx = self.class_to_idx[sena]
                count = np.sum(y == idx)
                print(f"   • {sena}: {count} secuencias")
        
        return X, y
    
    def _normalizar_secuencia(self, secuencia):
        """
        Normaliza una secuencia a seq_length frames
        
        Args:
            secuencia: Array de shape (N, 63) donde N puede variar
            
        Returns:
            Array de shape (seq_length, 63)
        """
        secuencia = np.array(secuencia)
        current_length = len(secuencia)
        
        if current_length == self.seq_length:
            return secuencia
        
        elif current_length < self.seq_length:
            # Padding: repetir último frame
            padding_needed = self.seq_length - current_length
            padding = np.tile(secuencia[-1], (padding_needed, 1))
            return np.vstack([secuencia, padding])
        
        else:
            # Downsampling: tomar frames uniformemente espaciados
            indices = np.linspace(0, current_length - 1, self.seq_length, dtype=int)
            return secuencia[indices]
    
    def preparar_datos(self, X, y):
        """Divide los datos en train/val/test"""
        print(f"\n{'='*70}")
        print("📊 PREPARANDO DATOS")
        print(f"{'='*70}\n")
        
        # Normalizar landmarks (valores entre 0 y 1 generalmente)
        # Ya están normalizados por MediaPipe, pero aseguramos escala
        X_norm = X.copy()
        
        # Dividir train/test (80/20)
        X_train, X_test, y_train, y_test = train_test_split(
            X_norm, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # Dividir train/val (80/20 del 80% = 64/16)
        X_train, X_val, y_train, y_val = train_test_split(
            X_train, y_train, test_size=0.2, random_state=42, stratify=y_train
        )
        
        print(f"✅ Datos preparados:")
        print(f"   • Train: {len(X_train)} secuencias ({len(X_train)/len(X)*100:.1f}%)")
        print(f"   • Val: {len(X_val)} secuencias ({len(X_val)/len(X)*100:.1f}%)")
        print(f"   • Test: {len(X_test)} secuencias ({len(X_test)/len(X)*100:.1f}%)")
        
        return X_train, X_val, X_test, y_train, y_val, y_test
    
    def crear_modelo(self):
        """Crea arquitectura LSTM para señas dinámicas"""
        print(f"\n{'='*70}")
        print("🧠 CREANDO MODELO LSTM")
        print(f"{'='*70}\n")
        
        num_clases = len(self.senas_dinamicas)
        
        model = Sequential([
            # Primera capa LSTM bidireccional
            Bidirectional(LSTM(128, return_sequences=True), 
                         input_shape=(self.seq_length, self.num_landmarks)),
            BatchNormalization(),
            Dropout(0.3),
            
            # Segunda capa LSTM bidireccional
            Bidirectional(LSTM(64, return_sequences=False)),
            BatchNormalization(),
            Dropout(0.3),
            
            # Capas densas
            Dense(64, activation='relu'),
            BatchNormalization(),
            Dropout(0.2),
            
            Dense(32, activation='relu'),
            Dropout(0.2),
            
            # Capa de salida
            Dense(num_clases, activation='softmax')
        ])
        
        # Compilar
        model.compile(
            optimizer=Adam(learning_rate=0.001),
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
        
        print("✅ Arquitectura del modelo:")
        model.summary()
        
        return model
    
    def entrenar(self, model, X_train, X_val, y_train, y_val):
        """Entrena el modelo LSTM"""
        print(f"\n{'='*70}")
        print("🚀 ENTRENANDO MODELO")
        print(f"{'='*70}\n")
        
        num_clases = len(self.senas_dinamicas)
        
        # Convertir a categorical
        y_train_cat = to_categorical(y_train, num_clases)
        y_val_cat = to_categorical(y_val, num_clases)
        
        # Callbacks
        callbacks = [
            EarlyStopping(
                monitor='val_loss',
                patience=15,
                restore_best_weights=True,
                verbose=1
            ),
            ModelCheckpoint(
                self.model_path,
                monitor='val_accuracy',
                save_best_only=True,
                verbose=1
            ),
            ReduceLROnPlateau(
                monitor='val_loss',
                factor=0.5,
                patience=5,
                min_lr=0.00001,
                verbose=1
            )
        ]
        
        # Entrenar
        history = model.fit(
            X_train, y_train_cat,
            validation_data=(X_val, y_val_cat),
            epochs=100,
            batch_size=16,
            callbacks=callbacks,
            verbose=1
        )
        
        print(f"\n✅ Entrenamiento completado")
        
        return history
    
    def evaluar(self, model, X_test, y_test):
        """Evalúa el modelo con datos de prueba"""
        print(f"\n{'='*70}")
        print("📊 EVALUANDO MODELO")
        print(f"{'='*70}\n")
        
        num_clases = len(self.senas_dinamicas)
        y_test_cat = to_categorical(y_test, num_clases)
        
        # Evaluar
        loss, accuracy = model.evaluate(X_test, y_test_cat, verbose=0)
        
        print(f"✅ Resultados en Test Set:")
        print(f"   • Pérdida (Loss): {loss:.4f}")
        print(f"   • Precisión (Accuracy): {accuracy*100:.2f}%")
        
        # Predicciones por clase
        print(f"\n   Precisión por clase:")
        y_pred = model.predict(X_test, verbose=0)
        y_pred_classes = np.argmax(y_pred, axis=1)
        
        for sena in self.senas_dinamicas:
            if sena in self.class_to_idx:
                idx = self.class_to_idx[sena]
                mask = y_test == idx
                if np.sum(mask) > 0:
                    acc = np.mean(y_pred_classes[mask] == y_test[mask])
                    print(f"   • {sena}: {acc*100:.2f}%")
        
        return accuracy
    
    def guardar_modelo(self):
        """Guarda el modelo y mapeo de clases"""
        print(f"\n{'='*70}")
        print("💾 GUARDANDO MODELO")
        print(f"{'='*70}\n")
        
        # El modelo ya se guardó con ModelCheckpoint
        print(f"✅ Modelo guardado: {self.model_path}")
        
        # Guardar mapeo
        mapping = {
            'idx_to_class': self.idx_to_class,
            'class_to_idx': self.class_to_idx,
            'num_clases': len(self.senas_dinamicas),
            'seq_length': self.seq_length
        }
        
        with open(self.mapping_path, 'wb') as f:
            pickle.dump(mapping, f)
        
        print(f"✅ Mapeo guardado: {self.mapping_path}")
        
        # Guardar en JSON (legible)
        json_path = self.mapping_path.replace('.pickle', '.json')
        with open(json_path, 'w', encoding='utf-8') as f:
            json.dump(self.idx_to_class, f, indent=2, ensure_ascii=False)
        
        print(f"✅ Mapeo JSON: {json_path}")
    
    def graficar_historia(self, history):
        """Grafica el historial de entrenamiento"""
        print(f"\n📊 Generando gráficas...")
        
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(15, 5))
        
        # Accuracy
        ax1.plot(history.history['accuracy'], label='Train')
        ax1.plot(history.history['val_accuracy'], label='Validation')
        ax1.set_title('Precisión del Modelo')
        ax1.set_xlabel('Época')
        ax1.set_ylabel('Accuracy')
        ax1.legend()
        ax1.grid(True)
        
        # Loss
        ax2.plot(history.history['loss'], label='Train')
        ax2.plot(history.history['val_loss'], label='Validation')
        ax2.set_title('Pérdida del Modelo')
        ax2.set_xlabel('Época')
        ax2.set_ylabel('Loss')
        ax2.legend()
        ax2.grid(True)
        
        plt.tight_layout()
        plt.savefig('entrenamiento_dinamico.png', dpi=300, bbox_inches='tight')
        print(f"✅ Gráfica guardada: entrenamiento_dinamico.png")
        plt.close()
    
    def entrenar_completo(self):
        """Ejecuta el proceso completo de entrenamiento"""
        print("\n" + "🎬" + "="*68 + "🎬")
        print("  ENTRENAMIENTO DE MODELO LSTM - SEÑAS DINÁMICAS LSC")
        print("🎬" + "="*68 + "🎬")
        
        # 1. Cargar datos
        X, y = self.cargar_datos()
        
        # 2. Preparar datos
        X_train, X_val, X_test, y_train, y_val, y_test = self.preparar_datos(X, y)
        
        # 3. Crear modelo
        model = self.crear_modelo()
        
        # 4. Entrenar
        history = self.entrenar(model, X_train, X_val, y_train, y_val)
        
        # 5. Evaluar
        accuracy = self.evaluar(model, X_test, y_test)
        
        # 6. Guardar
        self.guardar_modelo()
        
        # 7. Graficar
        self.graficar_historia(history)
        
        # Resumen final
        print(f"\n{'='*70}")
        print("🎉 ENTRENAMIENTO COMPLETADO")
        print(f"{'='*70}")
        print(f"\n📊 Resumen:")
        print(f"   • Señas entrenadas: {', '.join(self.senas_dinamicas)}")
        print(f"   • Total clases: {len(self.senas_dinamicas)}")
        print(f"   • Secuencias totales: {len(X)}")
        print(f"   • Precisión final: {accuracy*100:.2f}%")
        print(f"   • Modelo: {self.model_path}")
        print(f"   • Mapeo: {self.mapping_path}")
        
        if accuracy >= 0.85:
            print(f"\n✅ ¡Excelente! Precisión >85%")
            print(f"\n📝 Próximos pasos:")
            print(f"   1. Integrar modelo en el sistema híbrido")
            print(f"   2. Actualizar backend con detector de movimiento")
            print(f"   3. Probar en traductor web")
        else:
            print(f"\n⚠️ Precisión <85%. Recomendaciones:")
            print(f"   • Capturar más datos (objetivo: 150+ por seña)")
            print(f"   • Verificar variabilidad de movimientos")
            print(f"   • Ajustar hiperparámetros del modelo")
        
        print(f"\n{'='*70}\n")


def main():
    import argparse
    
    parser = argparse.ArgumentParser(
        description='Entrenar modelo LSTM para señas dinámicas LSC',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Ejemplos de uso:
  # Entrenar con una sola seña
  python %(prog)s --senas j
  
  # Entrenar con múltiples señas
  python %(prog)s --senas j,z,ñ
  
  # Entrenar todas las señas dinámicas
  python %(prog)s --senas j,z,ñ,g,h,s
        """
    )
    
    parser.add_argument('--senas', type=str, required=True,
                       help='Señas a entrenar separadas por comas (ej: j,z,ñ)')
    
    args = parser.parse_args()
    
    # Parsear señas
    senas_dinamicas = [s.strip() for s in args.senas.split(',')]
    
    print(f"\n🎯 Señas a entrenar: {senas_dinamicas}")
    
    # Crear entrenador
    entrenador = EntrenadorModeloDinamico(senas_dinamicas)
    
    # Entrenar
    entrenador.entrenar_completo()


if __name__ == '__main__':
    main()
