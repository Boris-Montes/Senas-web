# traducciones/views.py
from rest_framework import viewsets, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt
from .models import CategoriaSenda, Senda
from .serializers import CategoriaSendaSerializer, SendaSerializer
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from .backend_traductor import obtener_backend
import json
import numpy as np

class CategoriaSendaViewSet(viewsets.ModelViewSet):
    queryset = CategoriaSenda.objects.all()
    serializer_class = CategoriaSendaSerializer
    
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['activo'] # Puedes filtrar por si está activa o no
    search_fields = ['nombre', 'descripcion'] 

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            # Solo los administradores pueden crear/actualizar/eliminar categorías
            self.permission_classes = [permissions.IsAdminUser]
        else:
            # Todos los usuarios autenticados pueden ver las categorías
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

class SendaViewSet(viewsets.ModelViewSet):
    queryset = Senda.objects.all()
    serializer_class = SendaSerializer
    
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['activo', 'categoria'] # Filtrar por si está activa o por ID de categoría
    search_fields = ['titulo', 'contenido']

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            # Solo los administradores pueden crear/actualizar/eliminar sendas
            self.permission_classes = [permissions.IsAdminUser]
        else:
            # Todos los usuarios autenticados pueden ver las sendas
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    # Si quieres que la categoría se pueda asignar por ID al crear/actualizar,
    # necesitarías adaptar el serializer o sobrescribir el create/update aquí.
    # Por ejemplo, para que el campo 'categoria' acepte un ID al escribir:
    # class SendaSerializer(serializers.ModelSerializer):
    #    categoria = serializers.PrimaryKeyRelatedField(queryset=CategoriaSenda.objects.all(), write_only=True)
    #    categoria_data = CategoriaSendaSerializer(read_only=True, source='categoria') # Para mostrar la categoría al leer
    #    class Meta:
    #        model = Senda
    #        fields = '__all__'
    #        extra_kwargs = {'categoria': {'write_only': True}}


# ============================================================
# NUEVO BACKEND TRADUCTOR LSC
# Usa los modelos de traductor_integrado directamente
# ============================================================

@api_view(['GET'])
@permission_classes([permissions.AllowAny])  # Sin autenticación para testing
def estado_traductor(request):
    """Retorna el estado del traductor (si está cargado, etc)"""
    backend = obtener_backend()
    estado = backend.obtener_estado()
    return Response(estado)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])  # Sin autenticación para testing
def procesar_sena(request):
    """Procesa un frame de video y retorna la predicción de la seña"""
    try:
        # Obtener frame en base64
        frame_base64 = request.data.get('frame')
        
        if not frame_base64:
            return Response({
                'success': False,
                'error': 'No se envió el frame'
            }, status=400)
        
        # Procesar con el backend
        backend = obtener_backend()
        resultado = backend.procesar_frame(frame_base64)
        
        return Response(resultado)
        
    except Exception as e:
        return Response({
            'success': False,
            'error': str(e)
        }, status=500)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])  # Sin autenticación para testing
def agregar_letra(request):
    """Agrega la letra actual detectada a la palabra"""
    backend = obtener_backend()
    palabra = backend.agregar_letra()
    return Response({
        'success': True,
        'palabra': palabra,
        'letra_agregada': backend.letra_actual
    })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])  # Sin autenticación para testing
def reiniciar_palabra(request):
    """Reinicia la palabra actual"""
    backend = obtener_backend()
    palabra = backend.reiniciar_palabra()
    return Response({
        'success': True,
        'palabra': palabra
    })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def predecir_landmarks(request):
    """Recibe landmarks directamente y retorna predicción"""
    try:
        landmarks = request.data.get('landmarks')
        
        if not landmarks or len(landmarks) != 63:  # 21 landmarks * 3 coords
            return Response({
                'success': False,
                'error': 'Landmarks inválidos. Se esperan 63 valores (21 landmarks x 3 coordenadas)'
            }, status=400)
        
        backend = obtener_backend()
        
        # Convertir a lista de tuplas (x, y) - ignorar z
        # Los landmarks vienen como [x0, y0, z0, x1, y1, z1, ...]
        lm_copy = []
        for i in range(0, len(landmarks), 3):
            x = landmarks[i]
            y = landmarks[i + 1]
            # z = landmarks[i + 2]  # No se usa
            lm_copy.append((x, y))
        
        # NORMALIZAR restando los mínimos (IGUAL que App.py)
        xs = [x for x, _ in lm_copy]
        ys = [y for _, y in lm_copy]
        xmin, ymin = min(xs), min(ys)
        
        data_aux = []
        for x, y in lm_copy:
            data_aux += [x - xmin, y - ymin]
        
        # Predecir con landmarks normalizados
        lm_array = np.array(data_aux).reshape(1, -1)
        predictions = backend.model.predict(lm_array, verbose=0)
        
        # Obtener mejor predicción
        max_idx = int(np.argmax(predictions[0]))  # Asegurar que sea int
        confianza = float(predictions[0][max_idx])
        
        # Debug
        print(f"🔍 Predicción - Índice: {max_idx}, Confianza: {confianza:.2%}")
        
        prediccion = None
        if confianza > 0.5:
            # Buscar con índice entero (no string)
            prediccion = backend.idx_to_class.get(max_idx, None)
            if prediccion:
                backend.letra_actual = prediccion
                print(f"✅ Predicción: '{prediccion}'")
            else:
                print(f"⚠️ Índice {max_idx} no encontrado en mapeo")
                print(f"   Mapeo disponible: {list(backend.idx_to_class.items())[:5]}")
        else:
            print(f"⚠️ Confianza {confianza:.2%} es menor a 50%")
        
        return Response({
            'success': True,
            'prediccion': prediccion,
            'confianza': confianza
        })
        
    except Exception as e:
        import traceback
        print("❌ Error en predecir_landmarks:")
        print(traceback.format_exc())
        return Response({
            'success': False,
            'error': str(e)
        }, status=500)


# ============================================================
# ENDPOINTS PARA MODELO DINÁMICO
# ============================================================

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def agregar_frame_buffer(request):
    """Agrega un frame (landmarks) al buffer de secuencias"""
    try:
        landmarks = request.data.get('landmarks')
        handedness = request.data.get('handedness', 'Left')
        
        if not landmarks or len(landmarks) != 21:
            return Response({
                'success': False,
                'error': 'Se esperan 21 landmarks con formato {x, y, z}'
            }, status=400)
        
        backend = obtener_backend()
        resultado = backend.agregar_frame_a_buffer(landmarks, handedness)
        
        return Response(resultado)
        
    except Exception as e:
        import traceback
        print("❌ Error en agregar_frame_buffer:")
        print(traceback.format_exc())
        return Response({
            'success': False,
            'error': str(e)
        }, status=500)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def predecir_secuencia(request):
    """Predice usando el modelo dinámico con el buffer acumulado"""
    try:
        min_fill = request.data.get('min_fill', 0.5)
        
        backend = obtener_backend()
        resultado = backend.predecir_dinamico(min_fill)
        
        return Response(resultado)
        
    except Exception as e:
        import traceback
        print("❌ Error en predecir_secuencia:")
        print(traceback.format_exc())
        return Response({
            'success': False,
            'error': str(e)
        }, status=500)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def limpiar_buffer(request):
    """Limpia el buffer de secuencias"""
    try:
        backend = obtener_backend()
        resultado = backend.limpiar_buffer()
        
        return Response(resultado)
        
    except Exception as e:
        return Response({
            'success': False,
            'error': str(e)
        }, status=500)


# ============================================================
# VISTA HTML DEL TRADUCTOR
# ============================================================

def vista_traductor(request):
    """Renderiza la interfaz web del traductor LSC"""
    return render(request, 'traducciones/traductor.html')
