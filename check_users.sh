#!/bin/bash
cd "$(dirname "$0")"
python manage.py shell <<EOF
from django.contrib.auth.models import User
from usuarios.models import PerfilUsuario, PreferenciasAccesibilidad

print("=== VERIFICACIÓN DE USUARIOS ===\n")
print(f"Total de usuarios: {User.objects.count()}\n")

if User.objects.count() > 0:
    print("Usuarios existentes:")
    for user in User.objects.all():
        print(f"\n- Usuario: {user.username}")
        print(f"  Email: {user.email}")
        print(f"  Nombre: {user.first_name} {user.last_name}")
        print(f"  Superusuario: {user.is_superuser}")
        
        # Verificar perfil
        try:
            perfil = user.mi_perfil
            print(f"  ✅ Tiene PerfilUsuario")
        except PerfilUsuario.DoesNotExist:
            print(f"  ❌ NO tiene PerfilUsuario - Creando...")
            PerfilUsuario.objects.create(usuario=user)
            print(f"  ✅ PerfilUsuario creado")
        
        # Verificar preferencias
        try:
            prefs = user.preferencias_usuario
            print(f"  ✅ Tiene PreferenciasAccesibilidad")
        except PreferenciasAccesibilidad.DoesNotExist:
            print(f"  ❌ NO tiene PreferenciasAccesibilidad - Creando...")
            PreferenciasAccesibilidad.objects.create(usuario=user)
            print(f"  ✅ PreferenciasAccesibilidad creadas")
else:
    print("❌ No hay usuarios en la base de datos.")
    print("\n📝 Para crear un superusuario, ejecuta:")
    print("   python manage.py createsuperuser")

print("\n=== FIN DE VERIFICACIÓN ===")
EOF
