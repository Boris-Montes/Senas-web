"""
Script para Capturar Señas Dinámicas LSC (con movimiento)
Captura secuencias de frames en lugar de poses individuales
"""

import cv2
import mediapipe as mp
import numpy as np
import pickle
import os
from datetime import datetime
import time

class RecopiladorDatosDinamicos:
    def __init__(self, sena, fps=30, duracion=3.0, num_muestras=100):
        """
        Inicializa el recopilador de señas dinámicas
        
        Args:
            sena (str): Nombre de la seña (ej: 'j', 'z', 'ñ')
            fps (int): Frames por segundo de captura (30 FPS por defecto)
            duracion (float): Duración de cada seña en segundos (3.0s = 90 frames)
            num_muestras (int): Número de secuencias a capturar
        """
        self.sena = sena
        self.fps = fps
        self.duracion = duracion
        self.num_muestras = num_muestras
        self.frames_por_muestra = int(fps * duracion)
        self.fps_real = None  # Se detectará automáticamente
        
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
        
        self.secuencias_capturadas = []
        self.buffer_actual = []
        self.grabando = False
        self.countdown = 0
        
    def capturar(self):
        """Inicia la captura de secuencias"""
        cap = cv2.VideoCapture(0)
        cap.set(cv2.CAP_PROP_FPS, self.fps)
        
        # Detectar FPS real de la cámara
        tiempo_inicio = time.time()
        frames_prueba = 0
        while frames_prueba < 30:  # Medir 30 frames
            ret, _ = cap.read()
            if ret:
                frames_prueba += 1
        tiempo_transcurrido = time.time() - tiempo_inicio
        self.fps_real = frames_prueba / tiempo_transcurrido
        
        # Ajustar frames por muestra según FPS real
        self.frames_por_muestra = max(10, int(self.fps_real * self.duracion))
        
        print(f"\n{'='*70}")
        print(f"🎬 CAPTURA DE SEÑA DINÁMICA - '{self.sena.upper()}'")
        print(f"{'='*70}")
        print(f"\n📊 Configuración:")
        print(f"   • Duración por seña: {self.duracion} segundos")
        print(f"   • FPS solicitado: {self.fps}")
        print(f"   • FPS real detectado: {self.fps_real:.1f}")
        print(f"   • Frames por seña (ajustado): {self.frames_por_muestra}")
        print(f"   • Muestras objetivo: {self.num_muestras}")
        print(f"\n🎯 INSTRUCCIONES:")
        print(f"   1. Presiona ESPACIO para iniciar cuenta regresiva (3 segundos)")
        print(f"   2. Cuando veas 'GRABANDO', realiza la seña CON MOVIMIENTO")
        print(f"   3. Mantén el movimiento durante {self.duracion} segundo(s)")
        print(f"   4. Repite {self.num_muestras} veces con variaciones:")
        print(f"      - Diferente velocidad")
        print(f"      - Diferente amplitud")
        print(f"      - Diferente posición en el frame")
        print(f"   5. ESC para terminar antes")
        print(f"\n{'='*70}\n")
        
        while len(self.secuencias_capturadas) < self.num_muestras:
            ret, frame = cap.read()
            if not ret:
                print("❌ Error al capturar frame")
                break
            
            # Voltear horizontalmente
            frame = cv2.flip(frame, 1)
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # Procesar con MediaPipe
            results = self.hands.process(frame_rgb)
            
            # Variables de estado
            mano_detectada = False
            
            if results.multi_hand_landmarks:
                mano_detectada = True
                
                for hand_landmarks in results.multi_hand_landmarks:
                    # Dibujar landmarks
                    self.mp_draw.draw_landmarks(
                        frame,
                        hand_landmarks,
                        self.mp_hands.HAND_CONNECTIONS,
                        self.mp_draw.DrawingSpec(color=(0, 255, 0), thickness=2, circle_radius=3),
                        self.mp_draw.DrawingSpec(color=(255, 255, 255), thickness=2)
                    )
                    
                    # Si está grabando, capturar landmarks
                    if self.grabando:
                        landmarks = []
                        handedness = results.multi_handedness[0].classification[0].label
                        
                        for lm in hand_landmarks.landmark:
                            # Flip si es mano derecha
                            x = 1 - lm.x if handedness == 'Right' else lm.x
                            landmarks.extend([x, lm.y, lm.z])
                        
                        self.buffer_actual.append(landmarks)
                        
                        # Verificar si completó la secuencia
                        if len(self.buffer_actual) >= self.frames_por_muestra:
                            self.secuencias_capturadas.append(self.buffer_actual.copy())
                            
                            print(f"✅ Secuencia {len(self.secuencias_capturadas)}/{self.num_muestras} "
                                  f"capturada ({len(self.buffer_actual)} frames)")
                            
                            self.buffer_actual = []
                            self.grabando = False
            
            # Interfaz de usuario
            height, width, _ = frame.shape
            
            # Quitar panel negro (eliminado)
            # Función para dibujar texto con sombra
            def put_text_shadow(img, text, org, font, scale, color, thickness):
                cv2.putText(img, text, (org[0]+2, org[1]+2), font, scale, (0,0,0), thickness+2, cv2.LINE_AA)
                cv2.putText(img, text, org, font, scale, color, thickness, cv2.LINE_AA)
            # Título
            put_text_shadow(frame, f"Seña: {self.sena.upper()}", (10, 35), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (255,255,255), 2)
            # Estado de grabación
            if self.countdown > 0:
                put_text_shadow(frame, f"Preparate: {self.countdown}", (10, 75), cv2.FONT_HERSHEY_SIMPLEX, 1.2, (0,255,255), 3)
            elif self.grabando:
                progreso_frames = len(self.buffer_actual)
                porcentaje = (progreso_frames / self.frames_por_muestra) * 100
                put_text_shadow(frame, f"🔴 GRABANDO: {progreso_frames}/{self.frames_por_muestra} frames ({porcentaje:.0f}%)", (10, 75), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0,0,255), 2)
                barra_width = int((progreso_frames / self.frames_por_muestra) * (width - 20))
                cv2.rectangle(frame, (10, 85), (10 + barra_width, 105), (0, 0, 255), -1)
                cv2.rectangle(frame, (10, 85), (width - 10, 105), (255, 255, 255), 2)
            else:
                put_text_shadow(frame, "Presiona ESPACIO para grabar", (10, 75), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0,255,0), 2)
            # Progreso total
            progreso_text = f"Progreso: {len(self.secuencias_capturadas)}/{self.num_muestras} secuencias"
            put_text_shadow(frame, progreso_text, (10, 110), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255,255,255), 2)
            # Barra de progreso total (abajo)
            barra_total_width = int((len(self.secuencias_capturadas) / self.num_muestras) * (width - 20))
            cv2.rectangle(frame, (10, height - 40), (10 + barra_total_width, height - 20), (0, 255, 0), -1)
            cv2.rectangle(frame, (10, height - 40), (width - 10, height - 20), (255, 255, 255), 2)
            # Estado de la mano
            estado_mano = "✋ Mano detectada" if mano_detectada else "❌ No se detecta mano"
            color_estado = (0, 255, 0) if mano_detectada else (0, 0, 255)
            put_text_shadow(frame, estado_mano, (10, height - 60), cv2.FONT_HERSHEY_SIMPLEX, 0.7, color_estado, 2)
            # Mostrar frame más grande
            h, w = frame.shape[:2]
            frame_resized = cv2.resize(frame, (w+250, h+150))
            cv2.imshow(f'Captura Dinámica - {self.sena.upper()}', frame_resized)
            
            # Controles
            key = cv2.waitKey(1) & 0xFF
            
            if key == ord(' ') and not self.grabando and self.countdown == 0:
                # Iniciar cuenta regresiva
                self.iniciar_cuenta_regresiva(cap, frame.copy())
                
            elif key == 27:  # ESC
                print("\n⚠️ Captura cancelada por el usuario")
                break
        
        cap.release()
        cv2.destroyAllWindows()
        
        # Guardar datos
        if len(self.secuencias_capturadas) > 0:
            self.guardar_datos()
        else:
            print("\n❌ No se capturaron secuencias")
    
    def iniciar_cuenta_regresiva(self, cap, frame_base):
        """Cuenta regresiva de 3 segundos antes de grabar"""
        for i in range(3, 0, -1):
            ret, frame = cap.read()
            if ret:
                frame = cv2.flip(frame, 1)
            else:
                frame = frame_base.copy()
            height, width, _ = frame.shape
            # Fondo semi-transparente
            overlay = frame.copy()
            cv2.rectangle(overlay, (0, 0), (width, height), (0, 0, 0), -1)
            frame = cv2.addWeighted(overlay, 0.5, frame, 0.5, 0)
            # Número de cuenta regresiva grande
            text = str(i)
            font_scale = 10
            thickness = 20
            text_size = cv2.getTextSize(text, cv2.FONT_HERSHEY_SIMPLEX, font_scale, thickness)[0]
            text_x = (width - text_size[0]) // 2
            text_y = (height + text_size[1]) // 2
            cv2.putText(frame, text, (text_x, text_y), 
                       cv2.FONT_HERSHEY_SIMPLEX, font_scale, (0, 255, 255), thickness)
            # Redimensionar también la cuenta regresiva
            h, w = frame.shape[:2]
            frame_resized = cv2.resize(frame, (w+250, h+250))
            cv2.imshow(f'Captura Dinámica - {self.sena.upper()}', frame_resized)
            cv2.waitKey(1000)  # 1 segundo
        
        # Iniciar grabación
        self.grabando = True
        self.buffer_actual = []
        print(f"\n🔴 ¡GRABANDO seña '{self.sena}'! Realiza el movimiento AHORA...")
    
    def guardar_datos(self):
        """Guarda las secuencias capturadas"""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f'{self.data_dir}/secuencias_{timestamp}.pickle'
        
        # Convertir a numpy arrays
        secuencias_array = [np.array(seq) for seq in self.secuencias_capturadas]
        
        data = {
            'sena': self.sena,
            'tipo': 'dinamica',
            'secuencias': secuencias_array,
            'num_secuencias': len(secuencias_array),
            'frames_por_secuencia': self.frames_por_muestra,
            'fps': self.fps_real if self.fps_real else self.fps,
            'fps_solicitado': self.fps,
            'fps_real': self.fps_real,
            'duracion': self.duracion,
            'fecha': timestamp,
            'shape': f'({len(secuencias_array)}, {self.frames_por_muestra}, 63)'
        }
        
        with open(filename, 'wb') as f:
            pickle.dump(data, f)
        
        print(f"\n{'='*70}")
        print(f"✅ SECUENCIAS GUARDADAS EXITOSAMENTE")
        print(f"{'='*70}")
        print(f"📁 Archivo: {filename}")
        print(f"📊 Estadísticas:")
        print(f"   • Secuencias capturadas: {len(secuencias_array)}")
        print(f"   • Frames por secuencia: {self.frames_por_muestra}")
        print(f"   • Total de frames: {len(secuencias_array) * self.frames_por_muestra}")
        print(f"   • Duración por seña: {self.duracion} segundos")
        print(f"   • FPS solicitado: {self.fps}")
        print(f"   • FPS real detectado: {self.fps_real:.1f}" if self.fps_real else "")
        print(f"   • Shape de datos: {data['shape']}")
        print(f"\n📝 Próximo paso:")
        print(f"   python entrenar_modelo_dinamico.py --sena {self.sena}")
        print(f"{'='*70}\n")


def main():
    import argparse
    
    parser = argparse.ArgumentParser(
        description='Capturar secuencias de señas dinámicas LSC',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Ejemplos de uso:
  # Capturar letra J (90 frames = 3 segundos a 30 FPS)
  python %(prog)s --sena j
  
  # Capturar letra Z con 50 muestras
  python %(prog)s --sena z --muestras 50
  
  # Capturar con duración de 4 segundos (120 frames)
  python %(prog)s --sena ñ --duracion 4.0
  
  # Capturar con menos duración (2 segundos = 60 frames)
  python %(prog)s --sena j --duracion 2.0
  
Señas dinámicas LSC:
  Letras: j, z, ñ, g, h, s
  Números: 6, 7, 8, 9

Nota: Con 30 FPS y 3.0 segundos = 90 frames por secuencia
      El FPS real de tu cámara se detectará automáticamente.
        """
    )
    
    parser.add_argument('--sena', type=str, required=True,
                       help='Nombre de la seña (ej: j, z, ñ)')
    parser.add_argument('--muestras', type=int, default=100,
                       help='Número de secuencias a capturar (default: 100)')
    parser.add_argument('--duracion', type=float, default=3.0,
                       help='Duración de cada seña en segundos (default: 3.0 = 90 frames)')
    parser.add_argument('--fps', type=int, default=30,
                       help='Frames por segundo objetivo (default: 30, se ajusta automáticamente)')
    
    args = parser.parse_args()
    
    print("\n" + "🎬" + "="*68 + "🎬")
    print("  RECOPILADOR DE SEÑAS DINÁMICAS LSC")
    print("  Sistema de captura de secuencias con movimiento")
    print("🎬" + "="*68 + "🎬\n")
    
    recopilador = RecopiladorDatosDinamicos(
        sena=args.sena,
        fps=args.fps,
        duracion=args.duracion,
        num_muestras=args.muestras
    )
    
    recopilador.capturar()


if __name__ == '__main__':
    main()
