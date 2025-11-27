# usuarios/tests.py
import pytest
from django.contrib.auth.models import User
from rest_framework import status
from usuarios.models import PerfilUsuario, PreferenciasAccesibilidad


@pytest.mark.django_db
class TestUserRegistration:
    """Tests para el registro de usuarios"""
    
    def test_register_user_success(self, api_client):
        """Test de registro exitoso de usuario"""
        url = '/api/usuarios/register/'
        data = {
            'username': 'newuser',
            'email': 'newuser@example.com',
            'password': 'NewPass123!',
            'password2': 'NewPass123!',
            'first_name': 'New',
            'last_name': 'User'
        }
        
        response = api_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert User.objects.filter(username='newuser').exists()
        
        # Verificar que se crearon perfil y preferencias
        user = User.objects.get(username='newuser')
        assert PerfilUsuario.objects.filter(usuario=user).exists()
        assert PreferenciasAccesibilidad.objects.filter(usuario=user).exists()
    
    def test_register_user_password_mismatch(self, api_client):
        """Test de registro con contraseñas que no coinciden"""
        url = '/api/usuarios/register/'
        data = {
            'username': 'newuser',
            'email': 'newuser@example.com',
            'password': 'NewPass123!',
            'password2': 'DifferentPass123!',
            'first_name': 'New',
            'last_name': 'User'
        }
        
        response = api_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert not User.objects.filter(username='newuser').exists()


@pytest.mark.django_db
class TestUserProfile:
    """Tests para el perfil de usuario"""
    
    def test_get_my_profile(self, authenticated_client):
        """Test para obtener el perfil del usuario autenticado"""
        url = '/api/usuarios/mi-perfil/'
        
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert 'username' in response.data
        assert response.data['username'] == authenticated_client.user.username
    
    def test_update_my_profile(self, authenticated_client):
        """Test para actualizar el perfil"""
        url = '/api/usuarios/mi-perfil/'
        data = {
            'biografia': 'Mi nueva biografía',
            'pais': 'Colombia',
            'ciudad': 'Bogotá'
        }
        
        response = authenticated_client.patch(url, data, format='json')
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['biografia'] == 'Mi nueva biografía'


@pytest.mark.django_db
class TestAuthentication:
    """Tests para autenticación JWT"""
    
    def test_obtain_token(self, api_client, create_user):
        """Test para obtener token JWT"""
        user = create_user(username='testuser', password='testpass123')
        url = '/api/token/'
        data = {
            'username': 'testuser',
            'password': 'testpass123'
        }
        
        response = api_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_200_OK
        assert 'access' in response.data
        assert 'refresh' in response.data
    
    def test_change_password(self, authenticated_client):
        """Test para cambiar contraseña"""
        url = '/api/usuarios/change-password/'
        data = {
            'old_password': 'testpass123',
            'new_password': 'NewSecurePass123!',
            'new_password2': 'NewSecurePass123!'
        }
        
        response = authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_200_OK

