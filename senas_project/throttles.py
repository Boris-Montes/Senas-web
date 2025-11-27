# senas_project/throttles.py
"""
Configuración de Rate Limiting para la API
"""
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle


class BurstRateThrottle(UserRateThrottle):
    """
    Rate limiting para usuarios autenticados - Ráfagas cortas
    """
    scope = 'burst'


class SustainedRateThrottle(UserRateThrottle):
    """
    Rate limiting para usuarios autenticados - Uso sostenido
    """
    scope = 'sustained'


class AnonBurstRateThrottle(AnonRateThrottle):
    """
    Rate limiting para usuarios anónimos - Ráfagas cortas
    """
    scope = 'anon_burst'


class AnonSustainedRateThrottle(AnonRateThrottle):
    """
    Rate limiting para usuarios anónimos - Uso sostenido
    """
    scope = 'anon_sustained'
