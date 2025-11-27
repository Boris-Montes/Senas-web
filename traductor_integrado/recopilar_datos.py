"""
Script para Recopilar Datos de Nuevas Señas LSC
Captura videos con la cámara y extrae landmarks con MediaPipe
"""

import cv2
import mediapipe as mp
import numpy as np
import pickle
import os
from datetime import datetime

class RecopiladorDatosLSC:
    def __init__(self, categoria, sena):
        """
        Inicializa el recopilador de datos
        
        Args:
            categoria (str): Categoría de la seña (ej: 'saludos', 'colores')
            sena (str): Nombre de la seña (ej: 'hola', 'rojo')
        """
        self.categoria = categoria
        self.sena = sena
        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=1,
            min_detection_confidence=0.5
        )
        self.mp_draw = mp.solutions.drawing_utils
        
        # Crear directorio para guardar datos
        self.data_dir = f'datos_entrenamiento/{categoria}/{sena}'
        os.makedirs(self.data_dir, exist_ok=True)
        
        # Lista para guardar landmarks
        self.landmarks_list = []
        self.max_muestras = 100
        
    def capturar_datos(self):
        """Inicia la captura de datos con la cámara"""
        cap = cv2.VideoCapture(0)
        print(f"\n{'='*60}")
        print(f"📹 CAPTURANDO DATOS - Categoría: {self.categoria} - Seña: {self.sena}")
        print(f"{'='*60}")
        print(f"\nObjetivo: {self.max_muestras} muestras")
        print(f"\nINSTRUCCIONES:")
        print(f"1. Coloca tu mano en la posición de la seña '{self.sena}'")
        print(f"2. Mantén la seña estable")
        print(f"3. Presiona ESPACIO para capturar")
        print(f"4. Varía ligeramente la posición entre capturas")
        print(f"5. Presiona ESC para terminar")
        print(f"\nMuestras capturadas: 0/{self.max_muestras}")
        
        while len(self.landmarks_list) < self.max_muestras:
            ret, frame = cap.read()
            if not ret:
                break
            
            # Voltear horizontalmente
            frame = cv2.flip(frame, 1)
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # Procesar con MediaPipe
            results = self.hands.process(frame_rgb)
            
            # Variables de estado
            mano_detectada = False
            landmarks_ready = False
            
            if results.multi_hand_landmarks:
                mano_detectada = True
                
                # Dibujar landmarks
                for hand_landmarks in results.multi_hand_landmarks:
                    self.mp_draw.draw_landmarks(
                        frame,
                        hand_landmarks,
                        self.mp_hands.HAND_CONNECTIONS
                    )
                    
                    # Extraer landmarks
                    landmarks = []
                    handedness = results.multi_handedness[0].classification[0].label
                    
                    for lm in hand_landmarks.landmark:
                        # Flip si es mano derecha
                        x = 1 - lm.x if handedness == 'Right' else lm.x
                        landmarks.extend([x, lm.y, lm.z])
                    
                    landmarks_ready = True
            
            # Interfaz de usuario
            height, width, _ = frame.shape
            
            # Panel superior
            cv2.rectangle(frame, (0, 0), (width, 100), (0, 0, 0), -1)
            
            # Título
            cv2.putText(frame, f"Categoria: {self.categoria.upper()}", 
                       (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
            cv2.putText(frame, f"Sena: {self.sena.upper()}", 
                       (10, 60), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)
            
            # Progreso
            progreso_text = f"Muestras: {len(self.landmarks_list)}/{self.max_muestras}"
            cv2.putText(frame, progreso_text, 
                       (10, 90), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
            
            # Barra de progreso
            barra_width = int((len(self.landmarks_list) / self.max_muestras) * (width - 20))
            cv2.rectangle(frame, (10, height - 40), (10 + barra_width, height - 20), (0, 255, 0), -1)
            cv2.rectangle(frame, (10, height - 40), (width - 10, height - 20), (255, 255, 255), 2)
            
            # Estado de la mano
            if mano_detectada:
                status_text = "MANO DETECTADA - Presiona ESPACIO para capturar"
                color = (0, 255, 0)
            else:
                status_text = "NO SE DETECTA MANO"
                color = (0, 0, 255)
            
            cv2.putText(frame, status_text, 
                       (10, height - 60), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)
            
            # Mostrar frame
            cv2.imshow(f'Captura de Datos - {self.sena}', frame)
            
            # Controles
            key = cv2.waitKey(1) & 0xFF
            
            if key == ord(' ') and landmarks_ready:  # ESPACIO para capturar
                self.landmarks_list.append(landmarks)
                print(f"✅ Muestra {len(self.landmarks_list)}/{self.max_muestras} capturada")
                
            elif key == 27:  # ESC para salir
                print("\n⚠️ Captura cancelada por el usuario")
                break
        
        cap.release()
        cv2.destroyAllWindows()
        
        # Guardar datos
        if len(self.landmarks_list) > 0:
            self.guardar_datos()
        else:
            print("\n❌ No se capturaron muestras")
    
    def guardar_datos(self):
        """Guarda los landmarks capturados en un archivo pickle"""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f'{self.data_dir}/landmarks_{timestamp}.pickle'
        
        data = {
            'categoria': self.categoria,
            'sena': self.sena,
            'landmarks': self.landmarks_list,
            'num_muestras': len(self.landmarks_list),
            'fecha': timestamp
        }
        
        with open(filename, 'wb') as f:
            pickle.dump(data, f)
        
        print(f"\n{'='*60}")
        print(f"✅ DATOS GUARDADOS EXITOSAMENTE")
        print(f"{'='*60}")
        print(f"Archivo: {filename}")
        print(f"Muestras: {len(self.landmarks_list)}")
        print(f"Categoría: {self.categoria}")
        print(f"Seña: {self.sena}")
        print(f"\nPróximo paso:")
        print(f"python procesar_categoria.py --categoria {self.categoria}")


def main():
    import argparse
    
    parser = argparse.ArgumentParser(description='Recopilar datos de señas LSC')
    parser.add_argument('--categoria', type=str, required=True, 
                       help='Categoría (ej: saludos, colores, animales)')
    parser.add_argument('--sena', type=str, required=True,
                       help='Nombre de la seña (ej: hola, rojo, perro)')
    parser.add_argument('--muestras', type=int, default=100,
                       help='Número de muestras a capturar (default: 100)')
    
    args = parser.parse_args()
    
    print("\n🚀 RECOPILADOR DE DATOS LSC")
    print("="*60)
    
    recopilador = RecopiladorDatosLSC(args.categoria, args.sena)
    recopilador.max_muestras = args.muestras
    recopilador.capturar_datos()


if __name__ == '__main__':
    main()
