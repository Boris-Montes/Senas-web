"""
Backend de Traducción LSC
Usa los modelos de traductor_integrado directamente
"""
import cv2
import mediapipe as mp
import numpy as np
import pickle
import os
from tensorflow.keras.models import load_model
import base64


class BackendTraductorLSC:
    """Servicio backend que usa los modelos de traductor_integrado"""
    
    def __init__(self):
        self.modelo_cargado = False
        self.model = None
        self.idx_to_class = {}
        self.mp_hands = mp.solutions.hands
        self.hands = None
        self.letra_actual = ''
        self.palabra_actual = ''
        
    def inicializar(self):
        """Carga los modelos desde traductor_integrado"""
        try:
            # Ruta a traductor_integrado
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            traductor_dir = os.path.join(base_dir, 'traductor_integrado')
            
            print(f"📂 Cargando modelos desde: {traductor_dir}")
            
            # Cargar modelo principal
            model_path = os.path.join(traductor_dir, 'Model.h5')
            self.model = load_model(model_path, compile=False)
            print(f"✓ Modelo cargado: {model_path}")
            
            # Cargar mapeo de clases
            mapping_path = os.path.join(traductor_dir, 'classes_mapping.pickle')
            with open(mapping_path, 'rb') as f:
                mapping = pickle.load(f)
                self.idx_to_class = mapping['idx_to_class']
            print(f"✓ Mapeo cargado: {len(self.idx_to_class)} clases")
            
            # Inicializar MediaPipe
            self.hands = self.mp_hands.Hands(
                static_image_mode=False,
                max_num_hands=1,
                min_detection_confidence=0.5
            )
            print("✓ MediaPipe inicializado")
            
            self.modelo_cargado = True
            print("✅ Backend traductor LSC inicializado correctamente")
            return True
            
        except Exception as e:
            print(f"❌ Error al inicializar backend: {e}")
            import traceback
            traceback.print_exc()
            return False
    
    def procesar_frame(self, frame_base64):
        """
        Procesa un frame de video y retorna la predicción
        Usa la misma lógica que App.py
        """
        if not self.modelo_cargado:
            print("⚠️ Modelo no cargado")
            return {
                'success': False,
                'error': 'Modelo no cargado. Llama a inicializar() primero.'
            }
        
        try:
            print("📸 Procesando frame...")
            
            # Decodificar imagen de base64
            if 'base64,' in frame_base64:
                frame_base64 = frame_base64.split('base64,')[1]
            
            img_bytes = base64.b64decode(frame_base64)
            nparr = np.frombuffer(img_bytes, np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            if frame is None:
                print("❌ No se pudo decodificar la imagen")
                return {
                    'success': False,
                    'error': 'No se pudo decodificar la imagen'
                }
            
            print(f"✓ Frame decodificado: {frame.shape}")
            
            # Voltear horizontalmente (como en App.py)
            frame = cv2.flip(frame, 1)
            
            # Convertir a RGB
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # Procesar con MediaPipe
            results = self.hands.process(frame_rgb)
            
            prediccion = None
            confianza = 0.0
            mano_detectada = False
            
            if results.multi_hand_landmarks:
                mano_detectada = True
                print("✓ Mano detectada")
                hand_landmarks = results.multi_hand_landmarks[0]
                handedness = results.multi_handedness[0].classification[0].label
                
                # Extraer landmarks (CON flip si es mano derecha, como en App.py)
                lm_copy = []
                for lm in hand_landmarks.landmark:
                    x = 1 - lm.x if handedness == 'Right' else lm.x
                    lm_copy.extend([x, lm.y, lm.z])
                
                # Predecir
                lm_array = np.array(lm_copy).reshape(1, -1)
                predictions = self.model.predict(lm_array, verbose=0)
                
                # Obtener mejor predicción
                max_idx = np.argmax(predictions[0])
                confianza = float(predictions[0][max_idx])
                
                # Solo aceptar si confianza > 50%
                if confianza > 0.5:
                    prediccion = self.idx_to_class.get(str(max_idx), '')
                    self.letra_actual = prediccion
                    print(f"✓ Predicción: {prediccion} ({confianza*100:.1f}%)")
                else:
                    print(f"⚠️ Confianza baja: {confianza*100:.1f}%")
            else:
                print("⚠️ No se detectó mano")
            
            print(f"🔄 Resultado: mano={mano_detectada}, pred={prediccion}, conf={confianza:.2f}")
            
            return {
                'success': True,
                'mano_detectada': mano_detectada,
                'prediccion': prediccion,
                'confianza': confianza,
                'letra_actual': self.letra_actual,
                'palabra_actual': self.palabra_actual
            }
            
        except Exception as e:
            print(f"Error en procesar_frame: {e}")
            import traceback
            traceback.print_exc()
            return {
                'success': False,
                'error': str(e)
            }
    
    def agregar_letra(self):
        """Agrega la letra actual a la palabra (tecla C en App.py)"""
        if self.letra_actual:
            self.palabra_actual += self.letra_actual
        return self.palabra_actual
    
    def reiniciar_palabra(self):
        """Reinicia la palabra (tecla R en App.py)"""
        self.palabra_actual = ''
        return self.palabra_actual
    
    def obtener_estado(self):
        """Retorna el estado actual del traductor"""
        return {
            'modelo_cargado': self.modelo_cargado,
            'letra_actual': self.letra_actual,
            'palabra_actual': self.palabra_actual,
            'clases_disponibles': len(self.idx_to_class)
        }


# Instancia global del backend
_backend_global = None

def obtener_backend():
    """Obtiene o crea la instancia global del backend"""
    global _backend_global
    if _backend_global is None:
        _backend_global = BackendTraductorLSC()
        _backend_global.inicializar()
    return _backend_global
