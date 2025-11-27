"""
Script para Entrenar desde YouTube con Reproducción en Bucle
Reproduce el video múltiples veces hasta capturar 100 secuencias
"""

import os
import sys
import cv2
import mediapipe as mp
import numpy as np
import pickle
from datetime import datetime
import argparse

# Importar función de descarga
try:
    from entrenar_desde_youtube import descargar_video_youtube
except ImportError:
    print("❌ Error: No se pudo importar desde entrenar_desde_youtube.py")
    sys.exit(1)


class ExtractorBucleVideo:
    def __init__(self, video_path, sena, fps_objetivo=30, duracion_sena=3.0,
                 muestras_objetivo=100, inicio_video=0.0, fin_video=None):
        """
        Extrae señas de un video reproduciéndolo en bucle
        
        Args:
            video_path (str): Ruta al video
            sena (str): Nombre de la seña
            fps_objetivo (int): FPS para normalizar
            duracion_sena (float): Duración de cada seña en segundos
            muestras_objetivo (int): Número total de secuencias a capturar
            inicio_video (float): Segundo donde empieza la seña en el video
            fin_video (float): Segundo donde termina la seña (None = hasta el final)
        """
        self.video_path = video_path
        self.sena = sena
        self.fps_objetivo = fps_objetivo
        self.duracion_sena = duracion_sena
        self.frames_por_sena = int(fps_objetivo * duracion_sena)
        self.muestras_objetivo = muestras_objetivo
        self.inicio_video = inicio_video
        self.fin_video = fin_video
        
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
    
    def extraer_secuencias_bucle(self, mostrar_video=True):
        """
        Extrae secuencias reproduciendo el video en bucle
        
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
        
        # Calcular frames de inicio y fin
        frame_inicio = int(self.inicio_video * fps_video)
        frame_fin = int(self.fin_video * fps_video) if self.fin_video else total_frames
        
        frames_utiles = frame_fin - frame_inicio
        duracion_util = frames_utiles / fps_video
        
        print(f"\n{'='*70}")
        print(f"🔄 EXTRACCIÓN CON REPRODUCCIÓN EN BUCLE - '{self.sena.upper()}'")
        print(f"{'='*70}")
        print(f"\n📊 Información del video:")
        print(f"   • Archivo: {os.path.basename(self.video_path)}")
        print(f"   • FPS: {fps_video:.1f}")
        print(f"   • Duración total: {duracion_video:.1f} segundos")
        print(f"   • Duración útil: {duracion_util:.1f} segundos (frame {frame_inicio} a {frame_fin})")
        print(f"   • Frames útiles: {frames_utiles}")
        print(f"\n🎯 Configuración de extracción:")
        print(f"   • Muestras objetivo: {self.muestras_objetivo}")
        print(f"   • Duración por seña: {self.duracion_sena} segundos")
        print(f"   • Frames por seña: {self.frames_por_sena}")
        print(f"   • Bucles estimados: {int(self.muestras_objetivo * self.duracion_sena / duracion_util) + 1}")
        print(f"\n{'='*70}\n")
        
        buffer_actual = []
        secuencias_capturadas = 0
        frame_count = 0
        bucles_completados = 0
        
        print("🔄 Procesando video en bucle...")
        print("   (El video se reproducirá automáticamente hasta capturar 100 secuencias)\n")
        
        while secuencias_capturadas < self.muestras_objetivo:
            ret, frame = cap.read()
            
            # Si llegamos al final del segmento útil, reiniciar
            current_frame = int(cap.get(cv2.CAP_PROP_POS_FRAMES))
            
            if not ret or current_frame >= frame_fin:
                # Reiniciar al inicio del segmento útil
                cap.set(cv2.CAP_PROP_POS_FRAMES, frame_inicio)
                bucles_completados += 1
                
                # Si hay buffer incompleto, guardarlo si tiene suficientes frames
                if len(buffer_actual) >= self.frames_por_sena // 2:
                    secuencia_normalizada = self._normalizar_secuencia(buffer_actual)
                    self.secuencias_extraidas.append(secuencia_normalizada)
                    secuencias_capturadas += 1
                    print(f"   ✅ Secuencia {secuencias_capturadas}/{self.muestras_objetivo} "
                          f"capturada (bucle {bucles_completados})")
                
                buffer_actual = []
                continue
            
            # Saltar frames antes del inicio útil
            if current_frame < frame_inicio:
                continue
            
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
                    
                    buffer_actual.append(landmarks)
                    
                    # Si completamos una secuencia, guardarla
                    if len(buffer_actual) >= self.frames_por_sena:
                        secuencia_normalizada = self._normalizar_secuencia(buffer_actual[:self.frames_por_sena])
                        self.secuencias_extraidas.append(secuencia_normalizada)
                        secuencias_capturadas += 1
                        
                        print(f"   ✅ Secuencia {secuencias_capturadas}/{self.muestras_objetivo} "
                              f"capturada (bucle {bucles_completados + 1})")
                        
                        # Reiniciar buffer pero mantener overlap del 50%
                        buffer_actual = buffer_actual[self.frames_por_sena // 2:]
                    
                    # Dibujar landmarks si mostrar video
                    if mostrar_video:
                        self.mp_draw.draw_landmarks(
                            frame,
                            hand_landmarks,
                            self.mp_hands.HAND_CONNECTIONS,
                            self.mp_draw.DrawingSpec(color=(0, 255, 0), thickness=2, circle_radius=3),
                            self.mp_draw.DrawingSpec(color=(255, 255, 255), thickness=2)
                        )
            
            # Mostrar video con información
            if mostrar_video:
                height, width, _ = frame.shape
                
                # Panel superior
                cv2.rectangle(frame, (0, 0), (width, 120), (0, 0, 0), -1)
                
                # Info
                cv2.putText(frame, f"Seña: {self.sena.upper()} - MODO BUCLE", 
                           (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)
                cv2.putText(frame, f"Secuencias: {secuencias_capturadas}/{self.muestras_objetivo}", 
                           (10, 60), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
                cv2.putText(frame, f"Bucles: {bucles_completados + 1} | Buffer: {len(buffer_actual)}/{self.frames_por_sena}", 
                           (10, 90), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)
                
                # Barra de progreso
                progreso = secuencias_capturadas / self.muestras_objetivo
                barra_width = width - 20
                cv2.rectangle(frame, (10, 100), (10 + int(barra_width * progreso), 115), (0, 255, 0), -1)
                cv2.rectangle(frame, (10, 100), (10 + barra_width, 115), (100, 100, 100), 2)
                
                cv2.imshow(f'Extracción Bucle - {self.sena.upper()}', frame)
                
                # ESC para salir antes
                if cv2.waitKey(1) & 0xFF == 27:
                    print("\n⚠️  Extracción cancelada por el usuario")
                    break
        
        cap.release()
        if mostrar_video:
            cv2.destroyAllWindows()
        
        print(f"\n{'='*70}")
        print(f"✅ EXTRACCIÓN EN BUCLE COMPLETADA")
        print(f"{'='*70}")
        print(f"📊 Resumen:")
        print(f"   • Secuencias capturadas: {secuencias_capturadas}")
        print(f"   • Bucles completados: {bucles_completados}")
        print(f"   • Frames por secuencia: {self.frames_por_sena}")
        print(f"{'='*70}\n")
        
        return self.secuencias_extraidas
    
    def _normalizar_secuencia(self, landmarks):
        """Normaliza una secuencia al número de frames objetivo"""
        num_frames_actual = len(landmarks)
        
        if num_frames_actual == self.frames_por_sena:
            return landmarks
        
        elif num_frames_actual > self.frames_por_sena:
            # Downsample
            indices = np.linspace(0, num_frames_actual - 1, self.frames_por_sena, dtype=int)
            return [landmarks[i] for i in indices]
        
        else:
            # Upsample
            landmarks_array = np.array(landmarks)
            indices_originales = np.linspace(0, num_frames_actual - 1, num_frames_actual)
            indices_nuevos = np.linspace(0, num_frames_actual - 1, self.frames_por_sena)
            
            landmarks_interpolados = []
            for i in indices_nuevos:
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
        filename = f'{self.data_dir}/secuencias_youtube_bucle_{timestamp}.pickle'
        
        # Convertir a numpy arrays
        secuencias_array = [np.array(seq) for seq in self.secuencias_extraidas]
        
        data = {
            'sena': self.sena,
            'tipo': 'dinamica',
            'fuente': 'youtube_bucle',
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
        description='Extraer señas de YouTube con reproducción en bucle',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Ejemplos de uso:
  # Descargar y procesar video de YouTube en bucle
  python %(prog)s --url "https://youtube.com/shorts/VIDEO_ID" --sena j
  
  # Con rango específico del video (solo la parte de la seña)
  python %(prog)s --url "URL" --sena hola --inicio 2.0 --fin 5.0
  
  # Más muestras
  python %(prog)s --url "URL" --sena j --muestras 150
  
  # Sin mostrar video (más rápido)
  python %(prog)s --url "URL" --sena j --no-mostrar

Ventajas del modo bucle:
  ✅ Videos cortos (5-10 seg) → 100+ secuencias
  ✅ Reproducción automática en bucle
  ✅ Captura optimizada con overlap
  ✅ No necesitas pausas en el video
  ✅ Máxima eficiencia de datos

Perfecto para:
  • YouTube Shorts (videos de 7-15 segundos)
  • Videos cortos de diccionarios LSC
  • Demos de señas únicas
  • Tutoriales breves

Consejos:
  1. Si el video tiene intro/outro, usa --inicio y --fin
  2. Para videos de 7 seg, se capturan ~20-30 secuencias por bucle
  3. Necesitarás ~4-5 bucles para 100 secuencias
  4. El overlap del 50% aumenta variabilidad
        """
    )
    
    parser.add_argument('--url', type=str, required=True,
                       help='URL del video de YouTube')
    parser.add_argument('--sena', type=str, required=True,
                       help='Nombre de la seña')
    parser.add_argument('--muestras', type=int, default=100,
                       help='Número de secuencias objetivo (default: 100)')
    parser.add_argument('--duracion', type=float, default=3.0,
                       help='Duración de cada seña en segundos (default: 3.0)')
    parser.add_argument('--fps', type=int, default=30,
                       help='FPS objetivo (default: 30)')
    parser.add_argument('--inicio', type=float, default=0.0,
                       help='Segundo de inicio de la seña en el video (default: 0.0)')
    parser.add_argument('--fin', type=float, default=None,
                       help='Segundo de fin de la seña en el video (default: hasta el final)')
    parser.add_argument('--no-mostrar', action='store_true',
                       help='No mostrar video durante procesamiento')
    parser.add_argument('--mantener-video', action='store_true',
                       help='No eliminar el video descargado')
    
    args = parser.parse_args()
    
    print("\n" + "🔄" + "="*68 + "🔄")
    print("  ENTRENADOR YOUTUBE CON REPRODUCCIÓN EN BUCLE")
    print("  Extrae 100+ secuencias de videos cortos automáticamente")
    print("🔄" + "="*68 + "🔄\n")
    
    # Descargar video
    video_path = descargar_video_youtube(args.url, 'temp_videos')
    
    if video_path is None or not os.path.exists(video_path):
        print("\n❌ Error: No se pudo descargar el video")
        return
    
    try:
        # Extraer secuencias en bucle
        extractor = ExtractorBucleVideo(
            video_path=video_path,
            sena=args.sena,
            fps_objetivo=args.fps,
            duracion_sena=args.duracion,
            muestras_objetivo=args.muestras,
            inicio_video=args.inicio,
            fin_video=args.fin
        )
        
        secuencias = extractor.extraer_secuencias_bucle(mostrar_video=not args.no_mostrar)
        
        if len(secuencias) > 0:
            extractor.guardar_datos()
            
            print("\n" + "🎉" + "="*68 + "🎉")
            print("  ¡EXTRACCIÓN EN BUCLE COMPLETADA!")
            print("🎉" + "="*68 + "🎉\n")
        else:
            print("\n⚠️  No se capturaron secuencias")
    
    except Exception as e:
        print(f"\n❌ Error durante extracción: {str(e)}")
        import traceback
        traceback.print_exc()
    
    finally:
        # Limpiar video temporal
        if not args.mantener_video and os.path.exists(video_path):
            try:
                os.remove(video_path)
                print(f"\n🗑️  Video temporal eliminado: {os.path.basename(video_path)}")
            except:
                print(f"\n⚠️  No se pudo eliminar: {video_path}")
        elif args.mantener_video:
            print(f"\n💾 Video guardado en: {video_path}")


if __name__ == '__main__':
    main()
