"""
Backend de Traducción LSC
Usa los modelos de traductor_integrado directamente
Soporta modelos estáticos y dinámicos
"""
import cv2
import mediapipe as mp
import numpy as np
import pickle
import os
from tensorflow.keras.models import load_model
import base64
from collections import deque


class BackendTraductorLSC:
    """Servicio backend que usa los modelos de traductor_integrado"""
    
    def __init__(self):
        self.modelo_cargado = False
        # Modelo estático
        self.model = None
        self.idx_to_class = {}
        # Modelo dinámico
        self.model_seq = None
        self.seq_idx_to_class = {}
        self.seq_T = 120  # Frames necesarios para secuencias
        self.seq_buffer = deque(maxlen=120)
        # MediaPipe
        self.mp_hands = mp.solutions.hands
        self.hands = None
        # Estado
        self.letra_actual = ''
        self.palabra_actual = ''
        # Umbrales
        self.static_threshold = 0.5
        self.dynamic_threshold = 0.7
        
    def inicializar(self):
        """Carga los modelos desde traductor_integrado"""
        try:
            # Ruta a traductor_integrado
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            traductor_dir = os.path.join(base_dir, 'traductor_integrado')
            
            print(f"📂 Cargando modelos desde: {traductor_dir}")
            
            # ===== MODELO ESTÁTICO =====
            model_path = os.path.join(traductor_dir, 'Model.h5')
            self.model = load_model(model_path, compile=False)
            print(f"✓ Modelo estático cargado: {model_path}")
            
            # Cargar mapeo de clases estático
            mapping_path = os.path.join(traductor_dir, 'classes_mapping.pickle')
            with open(mapping_path, 'rb') as f:
                mapping = pickle.load(f)
                self.idx_to_class = mapping['idx_to_class']
            print(f"✓ Mapeo estático: {len(self.idx_to_class)} clases")
            
            # ===== MODELO DINÁMICO =====
            try:
                model_seq_path = os.path.join(traductor_dir, 'Model_seq.keras')
                self.model_seq = load_model(model_seq_path, compile=False)
                print(f"✓ Modelo dinámico cargado: {model_seq_path}")
                
                # Cargar mapeo de secuencias
                seq_mapping_path = os.path.join(traductor_dir, 'sequences_mapping.pickle')
                with open(seq_mapping_path, 'rb') as f:
                    seq_mapping = pickle.load(f)
                    self.seq_idx_to_class = seq_mapping.get('idx_to_class', {})
                    self.seq_T = int(seq_mapping.get('T', 120))
                    self.seq_buffer = deque(maxlen=self.seq_T)
                print(f"✓ Mapeo dinámico: {len(self.seq_idx_to_class)} clases, T={self.seq_T}")
            except Exception as e:
                print(f"⚠️ Modelo dinámico no disponible: {e}")
                self.model_seq = None
            
            # ===== MEDIAPIPE =====
            self.hands = self.mp_hands.Hands(
                static_image_mode=False,
                max_num_hands=1,
                min_detection_confidence=0.5
            )
            print("✓ MediaPipe inicializado")
            
            self.modelo_cargado = True
            print("✅ Backend traductor LSC inicializado correctamente")
            print(f"   - Modelo estático: {len(self.idx_to_class)} clases")
            print(f"   - Modelo dinámico: {len(self.seq_idx_to_class) if self.model_seq else 0} clases")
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
    
    def agregar_frame_a_buffer(self, landmarks, handedness):
        """Agrega landmarks normalizados al buffer de secuencias"""
        try:
            # Normalizar landmarks como en App.py
            xs = [lm['x'] for lm in landmarks]
            ys = [lm['y'] for lm in landmarks]
            xmin, ymin = min(xs), min(ys)
            xmax, ymax = max(xs), max(ys)
            
            bw = max(xmax - xmin, 1e-6)
            bh = max(ymax - ymin, 1e-6)
            
            feats = []
            for lm in landmarks:
                x = 1 - lm['x'] if handedness == 'Right' else lm['x']
                x_n = (x - xmin) / bw
                y_n = (lm['y'] - ymin) / bh
                feats.extend([x_n, y_n])
            
            self.seq_buffer.append(np.array(feats, dtype=np.float32))
            
            return {
                'success': True,
                'buffer_size': len(self.seq_buffer),
                'buffer_max': self.seq_buffer.maxlen
            }
        except Exception as e:
            print(f"❌ Error agregando frame al buffer: {e}")
            return {'success': False, 'error': str(e)}
    
    def predecir_dinamico(self, min_fill=0.5):
        """Predice usando el modelo dinámico si hay suficientes frames"""
        try:
            if not self.model_seq:
                return {
                    'success': False,
                    'error': 'Modelo dinámico no disponible'
                }
            
            # Verificar que tengamos suficientes frames
            if len(self.seq_buffer) < int(min_fill * self.seq_buffer.maxlen):
                return {
                    'success': False,
                    'error': f'Buffer insuficiente: {len(self.seq_buffer)}/{self.seq_buffer.maxlen}'
                }
            
            # Construir input para el modelo
            arr = np.stack(list(self.seq_buffer), axis=0)  # (L, 42)
            L = arr.shape[0]
            
            if L >= self.seq_T:
                arr_T = arr[-self.seq_T:]
            else:
                # Pad con el último frame
                pad = np.repeat(arr[-1:], self.seq_T - L, axis=0)
                arr_T = np.concatenate([arr, pad], axis=0)
            
            X_seq = arr_T[None, ...]  # (1, T, 42)
            
            # Predecir
            seq_probs = self.model_seq.predict(X_seq, verbose=0)[0]
            top_idx = int(np.argmax(seq_probs))
            top_lbl = self.seq_idx_to_class.get(top_idx, str(top_idx))
            top_p = float(seq_probs[top_idx])
            
            print(f"🎬 Predicción dinámica: {top_lbl} ({top_p:.2%}) [buffer: {len(self.seq_buffer)}/{self.seq_buffer.maxlen}]")
            
            # Filtrar "none" y verificar umbral
            prediccion = None
            if top_lbl.lower() not in ['none', 'ninguno'] and top_p >= self.dynamic_threshold:
                prediccion = top_lbl
                self.letra_actual = prediccion
            
            return {
                'success': True,
                'prediccion': prediccion,
                'confianza': top_p,
                'buffer_size': len(self.seq_buffer),
                'tipo': 'dinamico'
            }
            
        except Exception as e:
            print(f"❌ Error en predicción dinámica: {e}")
            import traceback
            traceback.print_exc()
            return {'success': False, 'error': str(e)}
    
    def limpiar_buffer(self):
        """Limpia el buffer de secuencias"""
        self.seq_buffer.clear()
        return {'success': True, 'buffer_size': 0}
    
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
            'modelo_estatico': self.model is not None,
            'modelo_dinamico': self.model_seq is not None,
            'letra_actual': self.letra_actual,
            'palabra_actual': self.palabra_actual,
            'clases_estaticas': len(self.idx_to_class),
            'clases_dinamicas': len(self.seq_idx_to_class) if self.model_seq else 0,
            'buffer_size': len(self.seq_buffer),
            'buffer_max': self.seq_buffer.maxlen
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
