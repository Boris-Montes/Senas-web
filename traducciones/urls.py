# traducciones/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CategoriaSendaViewSet, 
    SendaViewSet,
    estado_traductor,
    procesar_sena,
    agregar_letra,
    reiniciar_palabra,
    predecir_landmarks,
    vista_traductor,
    # Nuevos endpoints para modelo dinámico
    agregar_frame_buffer,
    predecir_secuencia,
    limpiar_buffer
)

router = DefaultRouter()
router.register(r'categorias-senda', CategoriaSendaViewSet)
router.register(r'sendas', SendaViewSet)

urlpatterns = [
    path('', include(router.urls)),
    
    # Vista HTML del traductor
    path('traductor/', vista_traductor, name='vista-traductor'),
    
    # API endpoints del traductor LSC - Modelo Estático
    path('traductor/estado/', estado_traductor, name='traductor-estado'),
    path('traductor/procesar/', procesar_sena, name='traductor-procesar'),
    path('traductor/predecir-landmarks/', predecir_landmarks, name='traductor-predecir-landmarks'),
    path('traductor/agregar-letra/', agregar_letra, name='traductor-agregar-letra'),
    path('traductor/reiniciar/', reiniciar_palabra, name='traductor-reiniciar'),
    
    # API endpoints del traductor LSC - Modelo Dinámico
    path('traductor/buffer/agregar/', agregar_frame_buffer, name='traductor-buffer-agregar'),
    path('traductor/buffer/predecir/', predecir_secuencia, name='traductor-buffer-predecir'),
    path('traductor/buffer/limpiar/', limpiar_buffer, name='traductor-buffer-limpiar'),
]