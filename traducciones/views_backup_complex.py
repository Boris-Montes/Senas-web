# traducciones/views.py
from rest_framework import viewsets, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.shortcuts import render
from django.views.decorators.csrf import ensure_csrf_cookie
from .models import CategoriaSenda, Senda
from .serializers import CategoriaSendaSerializer, SendaSerializer
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
import subprocess
import sys
import os
from .traductor_web_service import get_traductor
import base64
import json


class CategoriaSendaViewSet(viewsets.ModelViewSet):
    queryset = CategoriaSenda.objects.all()
    serializer_class = CategoriaSendaSerializer
    
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['activo']
    search_fields = ['nombre', 'descripcion'] 

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            self.permission_classes = [permissions.IsAdminUser]
        else:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()


class SendaViewSet(viewsets.ModelViewSet):
    queryset = Senda.objects.all()
    serializer_class = SendaSerializer
    
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['activo', 'categoria']
    search_fields = ['titulo', 'contenido']

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            self.permission_classes = [permissions.IsAdminUser]
        else:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()


# ============================================================================
# TRADUCTOR DE LENGUAJE DE SEÑAS - INTEGRACIÓN WEB COMPLETA
# ============================================================================

@ensure_csrf_cookie
def traductor_view(request):
    """
    Vista principal del traductor LSC integrado en web
    Muestra interfaz completa con cámara, categorías e historial
    """
    return render(request, 'traducciones/traductor_web.html')


@api_view(['POST'])
@permission_classes([AllowAny])
def inicializar_traductor(request):
    """
    Inicializa el servicio de traducción cargando los modelos
    """
    try:
        print("="*60)
        print("INICIANDO TRADUCTOR WEB")
        print("="*60)
        
        traductor = get_traductor()
        print(f"Instancia de traductor obtenida: {traductor}")
        
        # Ruta al directorio de modelos
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        model_dir = os.path.join(base_dir, 'traductor_integrado')
        
        print(f"Base dir: {base_dir}")
        print(f"Model dir: {model_dir}")
        print(f"Model dir exists: {os.path.exists(model_dir)}")
        
        if not os.path.exists(model_dir):
            return Response({
                'success': False,
                'error': f'No se encuentra el directorio de modelos: {model_dir}'
            }, status=500)
        
        print("Llamando a traductor.initialize()...")
        if traductor.initialize(model_dir):
            categories = traductor.get_categories()
            print("✓ Traductor inicializado exitosamente")
            return Response({
                'success': True,
                'mensaje': 'Traductor inicializado correctamente',
                'categories': categories
            })
        else:
            print("✗ Traductor.initialize() retornó False")
            return Response({
                'success': False,
                'error': 'Error al inicializar el traductor. Ver logs del servidor.'
            }, status=500)
            
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        print("="*60)
        print("ERROR EN INICIALIZAR_TRADUCTOR:")
        print(error_trace)
        print("="*60)
        return Response({
            'success': False,
            'error': f'Excepción: {str(e)}'
        }, status=500)


@api_view(['POST'])
@permission_classes([AllowAny])
def procesar_frame(request):
    """
    Procesa un frame de video y devuelve la predicción
    """
    try:
        traductor = get_traductor()
        
        if not traductor.initialized:
            return Response({
                'success': False,
                'error': 'Traductor no inicializado'
            }, status=400)
        
        # Obtener frame del request
        frame_data = request.data.get('frame')
        if not frame_data:
            return Response({
                'success': False,
                'error': 'No se recibió frame'
            }, status=400)
        
        # Procesar frame
        result = traductor.process_frame(frame_data)
        
        return Response(result)
        
    except Exception as e:
        import traceback
        print(f"Error al procesar frame: {traceback.format_exc()}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=500)


@api_view(['POST'])
@permission_classes([AllowAny])
def agregar_letra(request):
    """
    Agrega la letra actual a la palabra en construcción
    """
    try:
        traductor = get_traductor()
        traductor.add_letter_to_word()
        
        return Response({
            'success': True,
            'palabra': traductor.assembled_word
        })
        
    except Exception as e:
        return Response({
            'success': False,
            'error': str(e)
        }, status=500)


@api_view(['POST'])
@permission_classes([AllowAny])
def reiniciar_palabra(request):
    """
    Reinicia la palabra actual
    """
    try:
        traductor = get_traductor()
        traductor.reset_word()
        
        return Response({
            'success': True,
            'palabra': ''
        })
        
    except Exception as e:
        return Response({
            'success': False,
            'error': str(e)
        }, status=500)


@api_view(['GET'])
@permission_classes([AllowAny])
def obtener_estadisticas(request):
    """
    Obtiene estadísticas del traductor
    """
    try:
        traductor = get_traductor()
        stats = traductor.get_stats()
        
        return Response({
            'success': True,
            'stats': stats
        })
        
    except Exception as e:
        return Response({
            'success': False,
            'error': str(e)
        }, status=500)


# Vista antigua de iniciar traductor standalone (mantener por compatibilidad)
@api_view(['POST'])
@permission_classes([AllowAny])
def iniciar_traductor(request):
    """
    Endpoint para iniciar el traductor standalone (ventana OpenCV)
    """
    try:
        # Ruta al directorio del traductor
        traductor_dir = os.path.join(
            os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
            'traductor_integrado'
        )
        
        app_path = os.path.join(traductor_dir, 'App.py')
        
        # Verificar que existe el archivo
        if not os.path.exists(app_path):
            return Response({
                'success': False,
                'error': f'No se encuentra App.py en {traductor_dir}'
            }, status=500)
        
        # Ejecutar el traductor en una nueva ventana
        if sys.platform == 'win32':
            proceso = subprocess.Popen(
                [sys.executable, app_path],
                cwd=traductor_dir,
                creationflags=subprocess.CREATE_NEW_CONSOLE
            )
        else:
            proceso = subprocess.Popen(
                [sys.executable, app_path],
                cwd=traductor_dir
            )
        
        return Response({
            'success': True,
            'mensaje': 'Traductor iniciado correctamente',
            'pid': proceso.pid
        })
        
    except Exception as e:
        import traceback
        error_detail = traceback.format_exc()
        print(f"Error al iniciar traductor: {error_detail}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=500)
