"""
Script para Probar Modelo LSTM Dinámico en Tiempo Real
Detecta señas LSC con movimiento usando la cámara
"""

import cv2
import mediapipe as mp
import numpy as np
import pickle
import json
import os
import argparse
from collections import deque
import time

try:
    from tensorflow import keras 
except ImportError:
    print("❌ Error: TensorFlow no está instalado")
    print("   Instala con: pip install tensorflow")
    exit(1)


class ProbadorModeloDinamico:
    def __init__(self, modelo_path='Model_dinamico.h5', 
                 mapeo_path='classes_mapping_dinamico.pickle',
                 fps=30, duracion=3.0, umbral_confianza=0.7):
        """
        Inicializa el probador de modelo dinámico
        
        Args:
            modelo_path (str): Ruta al modelo LSTM
            mapeo_path (str): Ruta al mapeo de clases
            fps (int): FPS de captura
            duracion (float): Duración de secuencia en segundos
            umbral_confianza (float): Umbral mínimo de confianza (0.0 a 1.0)
        """
        self.fps = fps
        self.duracion = duracion
        self.frames_necesarios = int(fps * duracion)
        self.umbral_confianza = umbral_confianza
        
        # Cargar modelo
        print(f"\n{'='*70}")
        print(f"🧠 CARGANDO MODELO LSTM")
        print(f"{'='*70}")
        
        if not os.path.exists(modelo_path):
            print(f"❌ Error: Modelo no encontrado en '{modelo_path}'")
            print("   Ejecuta primero: python entrenar_modelo_dinamico.py --senas j")
            exit(1)
        
        self.modelo = keras.models.load_model(modelo_path)
        print(f"✅ Modelo cargado: {modelo_path}")
        
        # Cargar mapeo de clases
        if not os.path.exists(mapeo_path):
            print(f"❌ Error: Mapeo no encontrado en '{mapeo_path}'")
            exit(1)
        
        with open(mapeo_path, 'rb') as f:
            mapeo_completo = pickle.load(f)
        
        # Extraer idx_to_class del mapeo
        if isinstance(mapeo_completo, dict) and 'idx_to_class' in mapeo_completo:
            self.mapeo = mapeo_completo['idx_to_class']
        else:
            # Si es el formato antiguo, usarlo directamente
            self.mapeo = mapeo_completo
        
        self.clases = list(self.mapeo.values()) if isinstance(list(self.mapeo.values())[0], str) else list(self.mapeo.keys())
        self.num_clases = len(self.clases)
        print(f"✅ Clases cargadas: {', '.join(self.clases)}")
        print(f"✅ Total clases: {self.num_clases}")
        print(f"✅ Frames necesarios: {self.frames_necesarios}")
        print(f"✅ Umbral de confianza: {self.umbral_confianza * 100}%")
        print(f"{'='*70}\n")
        
        # MediaPipe
        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=1,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )
        self.mp_draw = mp.solutions.drawing_utils
        
        # Buffer para secuencia
        self.buffer_secuencia = deque(maxlen=self.frames_necesarios)
        self.prediccion_actual = None
        self.confianza_actual = 0.0
        self.historial_predicciones = deque(maxlen=5)  # Últimas 5 predicciones
        
    def extraer_landmarks(self, hand_landmarks, handedness):
        """
        Extrae landmarks de la mano
        
        Args:
            hand_landmarks: Landmarks de MediaPipe
            handedness: Mano izquierda o derecha
            
        Returns:
            list: 63 valores (21 puntos × 3 coords)
        """
        landmarks = []
        for lm in hand_landmarks.landmark:
            # Flip si es mano derecha
            x = 1 - lm.x if handedness == 'Right' else lm.x
            landmarks.extend([x, lm.y, lm.z])
        return landmarks
    
    def normalizar_secuencia(self, secuencia):
        """
        Normaliza secuencia al número de frames necesarios
        
        Args:
            secuencia (list): Secuencia de landmarks
            
        Returns:
            np.array: Secuencia normalizada
        """
        num_frames = len(secuencia)
        
        if num_frames == self.frames_necesarios:
            return np.array(secuencia)
        
        elif num_frames > self.frames_necesarios:
            # Downsample
            indices = np.linspace(0, num_frames - 1, self.frames_necesarios, dtype=int)
            return np.array([secuencia[i] for i in indices])
        
        else:
            # Upsample (padding)
            secuencia_array = np.array(secuencia)
            padding = self.frames_necesarios - num_frames
            
            # Repetir último frame
            ultimo_frame = secuencia_array[-1:]
            padding_frames = np.repeat(ultimo_frame, padding, axis=0)
            
            return np.vstack([secuencia_array, padding_frames])
    
    def predecir(self):
        """
        Hace predicción con la secuencia actual
        
        Returns:
            tuple: (clase_predicha, confianza)
        """
        if len(self.buffer_secuencia) < self.frames_necesarios:
            return None, 0.0
        
        # Normalizar secuencia
        secuencia = self.normalizar_secuencia(list(self.buffer_secuencia))
        
        # Preparar para predicción (batch_size=1)
        X = np.expand_dims(secuencia, axis=0)
        
        # Predecir
        prediccion = self.modelo.predict(X, verbose=0)
        
        # Obtener clase con mayor probabilidad
        if self.num_clases == 1:
            # Solo una clase
            clase_idx = 0
            confianza = 1.0
        else:
            clase_idx = np.argmax(prediccion[0])
            confianza = prediccion[0][clase_idx]
        
        # Obtener nombre de la clase desde el mapeo
        clase = self.mapeo.get(clase_idx, self.mapeo.get(str(clase_idx), f"clase_{clase_idx}"))
        
        return clase, float(confianza)
    
    def probar_tiempo_real(self):
        """
        Prueba el modelo en tiempo real con la cámara
        """
        cap = cv2.VideoCapture(0)
        cap.set(cv2.CAP_PROP_FPS, self.fps)
        
        print(f"🎬 INICIANDO PRUEBA EN TIEMPO REAL")
        print(f"\n📹 Cámara abierta - Presiona ESC para salir\n")
        print(f"🎯 INSTRUCCIONES:")
        print(f"   1. Coloca tu mano frente a la cámara")
        print(f"   2. Realiza la seña CON MOVIMIENTO")
        print(f"   3. Mantén el movimiento durante {self.duracion} segundos")
        print(f"   4. El sistema detectará automáticamente")
        print(f"\n{'='*70}\n")
        
        frames_sin_deteccion = 0
        ultimo_tiempo_prediccion = time.time()
        
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            
            # Voltear horizontalmente
            frame = cv2.flip(frame, 1)
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # Procesar con MediaPipe
            results = self.hands.process(frame_rgb)
            
            height, width, _ = frame.shape
            
            # Panel superior
            overlay = frame.copy()
            cv2.rectangle(overlay, (0, 0), (width, 200), (0, 0, 0), -1)
            frame = cv2.addWeighted(overlay, 0.7, frame, 0.3, 0)
            
            if results.multi_hand_landmarks:
                for hand_landmarks in results.multi_hand_landmarks:
                    # Dibujar landmarks
                    self.mp_draw.draw_landmarks(
                        frame,
                        hand_landmarks,
                        self.mp_hands.HAND_CONNECTIONS,
                        self.mp_draw.DrawingSpec(color=(0, 255, 0), thickness=2, circle_radius=3),
                        self.mp_draw.DrawingSpec(color=(255, 255, 255), thickness=2)
                    )
                    
                    # Extraer landmarks
                    handedness = results.multi_handedness[0].classification[0].label
                    landmarks = self.extraer_landmarks(hand_landmarks, handedness)
                    
                    # Agregar al buffer
                    self.buffer_secuencia.append(landmarks)
                    
                    frames_sin_deteccion = 0
                    
                    # Predecir cada 0.5 segundos
                    tiempo_actual = time.time()
                    if tiempo_actual - ultimo_tiempo_prediccion > 0.5:
                        clase, confianza = self.predecir()
                        
                        if clase and confianza >= self.umbral_confianza:
                            self.prediccion_actual = clase
                            self.confianza_actual = confianza
                            self.historial_predicciones.append((clase, confianza))
                            print(f"🎯 Predicción: {clase.upper()} ({confianza*100:.1f}%)")
                        
                        ultimo_tiempo_prediccion = tiempo_actual
            else:
                frames_sin_deteccion += 1
                
                # Si no detecta mano por 1 segundo, limpiar buffer
                if frames_sin_deteccion > self.fps:
                    self.buffer_secuencia.clear()
                    self.prediccion_actual = None
                    self.confianza_actual = 0.0
            
            # Información en pantalla
            # Título
            cv2.putText(frame, "PROBADOR DE MODELO LSTM - SENAS DINAMICAS", 
                       (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)
            
            # Estado del buffer
            progreso_buffer = len(self.buffer_secuencia) / self.frames_necesarios
            color_buffer = (0, 255, 0) if progreso_buffer >= 1.0 else (0, 255, 255)
            cv2.putText(frame, f"Buffer: {len(self.buffer_secuencia)}/{self.frames_necesarios} frames ({progreso_buffer*100:.0f}%)", 
                       (10, 60), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color_buffer, 2)
            
            # Barra de progreso del buffer
            barra_x = 10
            barra_y = 75
            barra_width = 300
            barra_height = 20
            cv2.rectangle(frame, (barra_x, barra_y), (barra_x + barra_width, barra_y + barra_height), (100, 100, 100), -1)
            progreso_pixels = int(progreso_buffer * barra_width)
            cv2.rectangle(frame, (barra_x, barra_y), (barra_x + progreso_pixels, barra_y + barra_height), color_buffer, -1)
            
            # Predicción actual
            if self.prediccion_actual:
                if self.confianza_actual >= self.umbral_confianza:
                    texto = f"Seña: {self.prediccion_actual.upper()}"
                    confianza_texto = f"Confianza: {self.confianza_actual*100:.1f}%"
                    color = (0, 255, 0)  # Verde
                else:
                    texto = f"Seña: {self.prediccion_actual.upper()} (?)"
                    confianza_texto = f"Confianza: {self.confianza_actual*100:.1f}% (baja)"
                    color = (0, 165, 255)  # Naranja
                
                cv2.putText(frame, texto, 
                           (10, 120), cv2.FONT_HERSHEY_SIMPLEX, 1.2, color, 3)
                cv2.putText(frame, confianza_texto, 
                           (10, 155), cv2.FONT_HERSHEY_SIMPLEX, 0.8, color, 2)
            else:
                cv2.putText(frame, "Esperando seña...", 
                           (10, 120), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (200, 200, 200), 2)
            
            # Clases disponibles
            cv2.putText(frame, f"Clases: {', '.join([c.upper() for c in self.clases])}", 
                       (10, 185), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (200, 200, 200), 2)
            
            # Estado de detección de mano
            if results.multi_hand_landmarks:
                cv2.putText(frame, "✋ Mano detectada", 
                           (width - 220, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
            else:
                cv2.putText(frame, "❌ Sin mano", 
                           (width - 180, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
            
            # Instrucciones
            cv2.putText(frame, "ESC para salir", 
                       (width - 200, height - 20), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
            
            # Mostrar
            cv2.imshow('Probador Modelo Dinámico LSC', frame)
            
            # Salir con ESC
            if cv2.waitKey(1) & 0xFF == 27:
                break
        
        cap.release()
        cv2.destroyAllWindows()
        
        # Resumen final
        print(f"\n{'='*70}")
        print(f"📊 RESUMEN DE SESIÓN")
        print(f"{'='*70}")
        print(f"✅ Predicciones realizadas: {len(self.historial_predicciones)}")
        
        if self.historial_predicciones:
            print(f"\n🎯 Últimas predicciones:")
            for i, (clase, conf) in enumerate(list(self.historial_predicciones)[-5:], 1):
                print(f"   {i}. {clase.upper()} - {conf*100:.1f}%")
        
        print(f"\n{'='*70}\n")


def main():
    parser = argparse.ArgumentParser(
        description='Probar modelo LSTM en tiempo real con cámara',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Ejemplos de uso:
  # Probar modelo con configuración por defecto
  python %(prog)s
  
  # Especificar modelo personalizado
  python %(prog)s --modelo mi_modelo.h5 --mapeo mi_mapeo.pickle
  
  # Ajustar umbral de confianza
  python %(prog)s --umbral 0.8
  
  # Ajustar duración de secuencia
  python %(prog)s --duracion 2.0

Instrucciones:
  1. El sistema abrirá tu cámara
  2. Coloca tu mano frente a la cámara
  3. Realiza la seña CON MOVIMIENTO
  4. Mantén el movimiento durante 3 segundos
  5. El sistema mostrará la predicción automáticamente
  6. Presiona ESC para salir

Nota: Asegúrate de haber entrenado el modelo primero con:
      python entrenar_modelo_dinamico.py --senas j
        """
    )
    
    parser.add_argument('--modelo', type=str, default='Model_dinamico.h5',
                       help='Ruta al modelo LSTM (default: Model_dinamico.h5)')
    parser.add_argument('--mapeo', type=str, default='classes_mapping_dinamico.pickle',
                       help='Ruta al mapeo de clases (default: classes_mapping_dinamico.pickle)')
    parser.add_argument('--fps', type=int, default=30,
                       help='FPS de captura (default: 30)')
    parser.add_argument('--duracion', type=float, default=3.0,
                       help='Duración de secuencia en segundos (default: 3.0)')
    parser.add_argument('--umbral', type=float, default=0.7,
                       help='Umbral de confianza mínimo (default: 0.7)')
    
    args = parser.parse_args()
    
    print("\n" + "🎬" + "="*68 + "🎬")
    print("  PROBADOR DE MODELO LSTM - SEÑAS DINÁMICAS LSC")
    print("  Detección en tiempo real con cámara")
    print("🎬" + "="*68 + "🎬")
    
    probador = ProbadorModeloDinamico(
        modelo_path=args.modelo,
        mapeo_path=args.mapeo,
        fps=args.fps,
        duracion=args.duracion,
        umbral_confianza=args.umbral
    )
    
    probador.probar_tiempo_real()


if __name__ == '__main__':
    main()
