"""
Script para Extraer y Entrenar Señas LSC desde Videos
Segmentación automática de señas con detección de movimiento
"""

import cv2
import mediapipe as mp
import numpy as np
import pickle
import os
from datetime import datetime
import argparse
from collections import deque

class ExtractorSenasVideo:
    def __init__(self, video_path, sena, fps_objetivo=30, duracion_sena=3.0, 
                 umbral_movimiento=0.05, umbral_pausa=0.01, frames_pausa=15):
        """
        Extrae señas automáticamente desde un video
        
        Args:
            video_path (str): Ruta al video
            sena (str): Nombre de la seña (ej: 'j', 'hola', 'rojo')
            fps_objetivo (int): FPS para normalizar el video
            duracion_sena (float): Duración objetivo de cada seña en segundos
            umbral_movimiento (float): Umbral para detectar movimiento (0.05 = 5%)
            umbral_pausa (float): Umbral para detectar pausa (0.01 = 1%)
            frames_pausa (int): Frames consecutivos de pausa para separar señas
        """
        self.video_path = video_path
        self.sena = sena
        self.fps_objetivo = fps_objetivo
        self.duracion_sena = duracion_sena
        self.frames_por_sena = int(fps_objetivo * duracion_sena)
        self.umbral_movimiento = umbral_movimiento
        self.umbral_pausa = umbral_pausa
        self.frames_pausa = frames_pausa
        
        # MediaPipe
        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=1,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )
        self.mp_draw = mp.solutions.drawing_utils
        
        # Almacenamiento
        self.data_dir = f'datos_dinamicos/{sena}'
        os.makedirs(self.data_dir, exist_ok=True)
        
        self.secuencias_extraidas = []
        self.landmarks_anteriores = None
        
    def calcular_movimiento(self, landmarks_actuales):
        """
        Calcula la magnitud del movimiento entre frames consecutivos
        
        Returns:
            float: Movimiento promedio (0.0 a 1.0+)
        """
        if self.landmarks_anteriores is None:
            self.landmarks_anteriores = landmarks_actuales
            return 0.0
        
        # Calcular diferencia euclidiana
        landmarks_actuales_np = np.array(landmarks_actuales).reshape(-1, 3)
        landmarks_anteriores_np = np.array(self.landmarks_anteriores).reshape(-1, 3)
        
        diferencias = np.linalg.norm(landmarks_actuales_np - landmarks_anteriores_np, axis=1)
        movimiento_promedio = np.mean(diferencias)
        
        self.landmarks_anteriores = landmarks_actuales
        
        return movimiento_promedio
    
    def segmentar_senas(self, mostrar_video=True):
        """
        Segmenta automáticamente las señas del video
        
        Args:
            mostrar_video (bool): Si mostrar el video mientras se procesa
            
        Returns:
            list: Lista de secuencias extraídas
        """
        cap = cv2.VideoCapture(self.video_path)
        
        if not cap.isOpened():
            print(f"❌ Error: No se pudo abrir el video '{self.video_path}'")
            return []
        
        # Obtener info del video
        fps_video = cap.get(cv2.CAP_PROP_FPS)
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        duracion_video = total_frames / fps_video
        
        print(f"\n{'='*70}")
        print(f"🎬 PROCESANDO VIDEO - '{self.sena.upper()}'")
        print(f"{'='*70}")
        print(f"\n📊 Información del video:")
        print(f"   • Archivo: {os.path.basename(self.video_path)}")
        print(f"   • FPS: {fps_video:.1f}")
        print(f"   • Total frames: {total_frames}")
        print(f"   • Duración: {duracion_video:.1f} segundos")
        print(f"\n🎯 Configuración de extracción:")
        print(f"   • Duración por seña: {self.duracion_sena} segundos")
        print(f"   • Frames por seña: {self.frames_por_sena}")
        print(f"   • Umbral movimiento: {self.umbral_movimiento}")
        print(f"   • Umbral pausa: {self.umbral_pausa}")
        print(f"   • Frames pausa: {self.frames_pausa}")
        print(f"\n{'='*70}\n")
        
        # Variables de estado
        buffer_frames = []
        buffer_landmarks = []
        frames_sin_movimiento = 0
        en_sena = False
        frame_count = 0
        secuencias_encontradas = 0
        
        # Para mostrar progreso
        print("🔍 Buscando señas en el video...")
        print("   (Haz la seña repetidas veces con pausas entre cada una)\n")
        
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            
            frame_count += 1
            
            # Voltear horizontalmente
            frame = cv2.flip(frame, 1)
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # Procesar con MediaPipe
            results = self.hands.process(frame_rgb)
            
            if results.multi_hand_landmarks:
                for hand_landmarks in results.multi_hand_landmarks:
                    # Extraer landmarks
                    landmarks = []
                    handedness = results.multi_handedness[0].classification[0].label
                    
                    for lm in hand_landmarks.landmark:
                        # Flip si es mano derecha
                        x = 1 - lm.x if handedness == 'Right' else lm.x
                        landmarks.extend([x, lm.y, lm.z])
                    
                    # Calcular movimiento
                    movimiento = self.calcular_movimiento(landmarks)
                    
                    # Detectar si está haciendo seña (hay movimiento)
                    if movimiento > self.umbral_movimiento:
                        if not en_sena:
                            en_sena = True
                            buffer_frames = []
                            buffer_landmarks = []
                            print(f"   🎯 Seña detectada en frame {frame_count} (movimiento: {movimiento:.3f})")
                        
                        buffer_frames.append(frame.copy())
                        buffer_landmarks.append(landmarks)
                        frames_sin_movimiento = 0
                        
                        # Dibujar landmarks en verde (grabando)
                        self.mp_draw.draw_landmarks(
                            frame,
                            hand_landmarks,
                            self.mp_hands.HAND_CONNECTIONS,
                            self.mp_draw.DrawingSpec(color=(0, 255, 0), thickness=2, circle_radius=3),
                            self.mp_draw.DrawingSpec(color=(255, 255, 255), thickness=2)
                        )
                        
                        # Estado en pantalla
                        cv2.putText(frame, f"🔴 GRABANDO SENA {secuencias_encontradas + 1}", 
                                   (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2)
                        cv2.putText(frame, f"Frames: {len(buffer_landmarks)}/{self.frames_por_sena}", 
                                   (10, 60), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
                        cv2.putText(frame, f"Movimiento: {movimiento:.3f}", 
                                   (10, 90), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 0), 2)
                    
                    # Detectar pausa (poco movimiento)
                    elif movimiento < self.umbral_pausa:
                        frames_sin_movimiento += 1
                        
                        # Dibujar landmarks en amarillo (en pausa)
                        self.mp_draw.draw_landmarks(
                            frame,
                            hand_landmarks,
                            self.mp_hands.HAND_CONNECTIONS,
                            self.mp_draw.DrawingSpec(color=(0, 255, 255), thickness=2, circle_radius=3),
                            self.mp_draw.DrawingSpec(color=(255, 255, 255), thickness=2)
                        )
                        
                        # Si estaba grabando y hubo pausa suficiente, guardar seña
                        if en_sena and frames_sin_movimiento >= self.frames_pausa:
                            if len(buffer_landmarks) >= self.frames_por_sena // 2:  # Al menos 50% de frames
                                # Normalizar a frames_por_sena
                                secuencia_normalizada = self._normalizar_secuencia(buffer_landmarks)
                                self.secuencias_extraidas.append(secuencia_normalizada)
                                secuencias_encontradas += 1
                                
                                print(f"   ✅ Seña {secuencias_encontradas} guardada "
                                      f"({len(buffer_landmarks)} frames → {len(secuencia_normalizada)} frames)")
                            else:
                                print(f"   ⚠️  Seña descartada (muy corta: {len(buffer_landmarks)} frames)")
                            
                            en_sena = False
                            buffer_frames = []
                            buffer_landmarks = []
                            frames_sin_movimiento = 0
                        
                        # Estado en pantalla
                        cv2.putText(frame, f"⏸️  EN PAUSA - {secuencias_encontradas} señas encontradas", 
                                   (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 255), 2)
                        cv2.putText(frame, f"Pausa: {frames_sin_movimiento}/{self.frames_pausa}", 
                                   (10, 60), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 0), 2)
                    
                    else:
                        # Movimiento intermedio
                        if en_sena:
                            buffer_frames.append(frame.copy())
                            buffer_landmarks.append(landmarks)
                        
                        # Dibujar landmarks en blanco
                        self.mp_draw.draw_landmarks(
                            frame,
                            hand_landmarks,
                            self.mp_hands.HAND_CONNECTIONS,
                            self.mp_draw.DrawingSpec(color=(255, 255, 255), thickness=2, circle_radius=3),
                            self.mp_draw.DrawingSpec(color=(200, 200, 200), thickness=2)
                        )
            
            else:
                # No se detecta mano
                cv2.putText(frame, "❌ No se detecta mano", 
                           (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2)
            
            # Progreso general
            progreso = (frame_count / total_frames) * 100
            cv2.putText(frame, f"Progreso: {progreso:.1f}% ({frame_count}/{total_frames})", 
                       (10, frame.shape[0] - 20), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
            
            # Mostrar video
            if mostrar_video:
                cv2.imshow(f'Extracción de Señas - {self.sena.upper()}', frame)
                
                # ESC para salir
                if cv2.waitKey(1) & 0xFF == 27:
                    print("\n⚠️  Extracción cancelada por el usuario")
                    break
        
        cap.release()
        cv2.destroyAllWindows()
        
        print(f"\n{'='*70}")
        print(f"✅ EXTRACCIÓN COMPLETADA")
        print(f"{'='*70}")
        print(f"📊 Resumen:")
        print(f"   • Total frames procesados: {frame_count}")
        print(f"   • Señas encontradas: {secuencias_encontradas}")
        print(f"   • Frames por seña: {self.frames_por_sena}")
        print(f"{'='*70}\n")
        
        return self.secuencias_extraidas
    
    def _normalizar_secuencia(self, landmarks):
        """
        Normaliza una secuencia al número de frames objetivo
        
        Args:
            landmarks (list): Lista de landmarks
            
        Returns:
            list: Secuencia normalizada
        """
        num_frames_actual = len(landmarks)
        
        if num_frames_actual == self.frames_por_sena:
            return landmarks
        
        elif num_frames_actual > self.frames_por_sena:
            # Downsample: tomar frames uniformemente espaciados
            indices = np.linspace(0, num_frames_actual - 1, self.frames_por_sena, dtype=int)
            return [landmarks[i] for i in indices]
        
        else:
            # Upsample: interpolar frames faltantes
            landmarks_array = np.array(landmarks)
            indices_originales = np.linspace(0, num_frames_actual - 1, num_frames_actual)
            indices_nuevos = np.linspace(0, num_frames_actual - 1, self.frames_por_sena)
            
            landmarks_interpolados = []
            for i in indices_nuevos:
                # Interpolación lineal
                idx_inferior = int(np.floor(i))
                idx_superior = int(np.ceil(i))
                
                if idx_inferior == idx_superior:
                    landmarks_interpolados.append(landmarks[idx_inferior])
                else:
                    peso = i - idx_inferior
                    landmark_interpolado = (
                        (1 - peso) * landmarks_array[idx_inferior] +
                        peso * landmarks_array[idx_superior]
                    )
                    landmarks_interpolados.append(landmark_interpolado.tolist())
            
            return landmarks_interpolados
    
    def guardar_datos(self):
        """Guarda las secuencias extraídas"""
        if len(self.secuencias_extraidas) == 0:
            print("⚠️  No hay secuencias para guardar")
            return
        
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f'{self.data_dir}/secuencias_video_{timestamp}.pickle'
        
        # Convertir a numpy arrays
        secuencias_array = [np.array(seq) for seq in self.secuencias_extraidas]
        
        data = {
            'sena': self.sena,
            'tipo': 'dinamica',
            'fuente': 'video',
            'video_origen': os.path.basename(self.video_path),
            'secuencias': secuencias_array,
            'num_secuencias': len(secuencias_array),
            'frames_por_secuencia': self.frames_por_sena,
            'fps': self.fps_objetivo,
            'duracion': self.duracion_sena,
            'fecha': timestamp,
            'shape': f'({len(secuencias_array)}, {self.frames_por_sena}, 63)'
        }
        
        with open(filename, 'wb') as f:
            pickle.dump(data, f)
        
        print(f"\n{'='*70}")
        print(f"✅ SECUENCIAS GUARDADAS EXITOSAMENTE")
        print(f"{'='*70}")
        print(f"📁 Archivo: {filename}")
        print(f"📊 Estadísticas:")
        print(f"   • Secuencias guardadas: {len(secuencias_array)}")
        print(f"   • Frames por secuencia: {self.frames_por_sena}")
        print(f"   • Total de frames: {len(secuencias_array) * self.frames_por_sena}")
        print(f"   • Duración por seña: {self.duracion_sena} segundos")
        print(f"   • FPS: {self.fps_objetivo}")
        print(f"   • Shape de datos: {data['shape']}")
        print(f"   • Video origen: {data['video_origen']}")
        print(f"\n📝 Próximo paso:")
        print(f"   python entrenar_modelo_dinamico.py --senas {self.sena}")
        print(f"{'='*70}\n")


def main():
    parser = argparse.ArgumentParser(
        description='Extraer señas LSC automáticamente desde videos',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Ejemplos de uso:
  # Extraer seña "hola" de un video
  python %(prog)s --video hola.mp4 --sena hola
  
  # Extraer letra J con configuración personalizada
  python %(prog)s --video letra_j.mp4 --sena j --duracion 3.0
  
  # Ajustar sensibilidad de detección
  python %(prog)s --video saludos.mp4 --sena hola --umbral-movimiento 0.08
  
  # Procesar sin mostrar video (más rápido)
  python %(prog)s --video j.mp4 --sena j --no-mostrar

Categorías que puedes entrenar:
  • Abecedario: a, b, c, ..., z, ñ
  • Números: 0, 1, 2, ..., 9
  • Saludos: hola, adios, buenos_dias, buenas_tardes, buenas_noches
  • Colores: rojo, azul, verde, amarillo, negro, blanco
  • Familia: mama, papa, hermano, hermana, abuelo, abuela
  • Animales: perro, gato, pajaro, pez, caballo
  • Y más...

Consejos para grabar el video:
  1. Graba en buena iluminación
  2. Fondo uniforme si es posible
  3. Haz la seña 10-20 veces
  4. Pausa 1-2 segundos entre cada repetición
  5. Varía velocidad y amplitud
  6. Mantén la mano visible en todo momento
        """
    )
    
    parser.add_argument('--video', type=str, required=True,
                       help='Ruta al archivo de video (MP4, AVI, MOV, etc.)')
    parser.add_argument('--sena', type=str, required=True,
                       help='Nombre de la seña (ej: j, hola, rojo, mama)')
    parser.add_argument('--duracion', type=float, default=3.0,
                       help='Duración objetivo de cada seña en segundos (default: 3.0)')
    parser.add_argument('--fps', type=int, default=30,
                       help='FPS objetivo para normalizar (default: 30)')
    parser.add_argument('--umbral-movimiento', type=float, default=0.05,
                       help='Umbral para detectar movimiento (default: 0.05)')
    parser.add_argument('--umbral-pausa', type=float, default=0.01,
                       help='Umbral para detectar pausa (default: 0.01)')
    parser.add_argument('--frames-pausa', type=int, default=15,
                       help='Frames consecutivos de pausa para separar señas (default: 15)')
    parser.add_argument('--no-mostrar', action='store_true',
                       help='No mostrar video durante procesamiento (más rápido)')
    
    args = parser.parse_args()
    
    # Verificar que el video existe
    if not os.path.exists(args.video):
        print(f"❌ Error: El video '{args.video}' no existe")
        return
    
    print("\n" + "🎬" + "="*68 + "🎬")
    print("  EXTRACTOR AUTOMÁTICO DE SEÑAS LSC DESDE VIDEO")
    print("  Segmentación inteligente con detección de movimiento")
    print("🎬" + "="*68 + "🎬\n")
    
    extractor = ExtractorSenasVideo(
        video_path=args.video,
        sena=args.sena,
        fps_objetivo=args.fps,
        duracion_sena=args.duracion,
        umbral_movimiento=args.umbral_movimiento,
        umbral_pausa=args.umbral_pausa,
        frames_pausa=args.frames_pausa
    )
    
    # Extraer señas
    secuencias = extractor.segmentar_senas(mostrar_video=not args.no_mostrar)
    
    # Guardar si se encontraron señas
    if len(secuencias) > 0:
        extractor.guardar_datos()
    else:
        print("\n⚠️  No se encontraron señas en el video")
        print("   Consejos:")
        print("   - Asegúrate de hacer pausas entre señas")
        print("   - Verifica que el movimiento sea claro")
        print("   - Ajusta --umbral-movimiento si es necesario")


if __name__ == '__main__':
    main()
