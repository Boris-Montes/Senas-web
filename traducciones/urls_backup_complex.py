# traducciones/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CategoriaSendaViewSet, 
    SendaViewSet,
    traductor_view,
    inicializar_traductor,
    procesar_frame,
    agregar_letra,
    reiniciar_palabra,
    obtener_estadisticas,
    iniciar_traductor  # Mantener por compatibilidad
)

router = DefaultRouter()
router.register(r'categorias-senda', CategoriaSendaViewSet)
router.register(r'sendas', SendaViewSet)

urlpatterns = [
    path('', include(router.urls)),
    
    # Vista principal del traductor web
    path('traductor/', traductor_view, name='traductor-vista'),
    
    # Endpoints del traductor web integrado
    path('traductor/inicializar/', inicializar_traductor, name='traductor-inicializar'),
    path('traductor/procesar/', procesar_frame, name='traductor-procesar'),
    path('traductor/agregar-letra/', agregar_letra, name='traductor-agregar-letra'),
    path('traductor/reiniciar/', reiniciar_palabra, name='traductor-reiniciar'),
    path('traductor/estadisticas/', obtener_estadisticas, name='traductor-estadisticas'),
    
    # Endpoint legacy (abrir ventana standalone)
    path('traductor/iniciar/', iniciar_traductor, name='traductor-iniciar-standalone'),
]
