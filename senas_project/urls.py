# senas_project/urls.py
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from django.views.generic import RedirectView

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenVerifyView,
)

from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView


def api_root(request):
    """Vista raíz de la API que muestra información básica"""
    return JsonResponse({
        'message': 'Bienvenido a la API de Señas Web',
        'version': '1.0.0',
        'endpoints': {
            'admin': '/admin/',
            'api': '/api/',
            'docs': {
                'swagger': '/api/schema/swagger-ui/',
                'redoc': '/api/schema/redoc/',
            },
            'auth': {
                'login': '/api/token/',
                'refresh': '/api/token/refresh/',
                'verify': '/api/token/verify/',
            },
            'apps': {
                'usuarios': '/api/usuarios/',
                'cursos': '/api/cursos/',
                'traducciones': '/api/traducciones/',
                'comunidad': '/api/comunidad/',
                'gamificacion': '/api/gamificacion/',
                'accesibilidad': '/api/accesibilidad/',
            }
        }
    })


urlpatterns = [
    # Ruta raíz - Redirecciona a la documentación de la API
    path('', RedirectView.as_view(url='/api/', permanent=False), name='root'),
    
    # Vista de información de la API
    path('api/', api_root, name='api-root'),
    
    # Panel de administración
    path('admin/', admin.site.urls),

    # === AUTENTICACIÓN JWT ===
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/token/verify/', TokenVerifyView.as_view(), name='token_verify'),

    # === DOCUMENTACIÓN DE LA API ===
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/schema/swagger-ui/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/schema/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),

    # === ENDPOINTS DE APLICACIONES ===
    path('api/usuarios/', include('usuarios.urls')),
    path('api/cursos/', include('cursos.urls')),
    path('api/traducciones/', include('traducciones.urls')),
    path('api/comunidad/', include('comunidad.urls')),
    path('api/gamificacion/', include('gamificacion.urls')),
    path('api/accesibilidad/', include('accesibilidad.urls')),
]

# Servir archivos multimedia y estáticos en desarrollo
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

# Servir archivos multimedia (media files) y estáticos en desarrollo
# IMPORTANTE: Esto solo debe usarse en entorno de desarrollo (settings.DEBUG = True).
# En producción, usa un servidor web como Nginx o Apache para servir estos archivos.
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT) # Asegura que también sirva estáticos