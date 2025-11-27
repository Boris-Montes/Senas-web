"""
🎯 Iniciador del Traductor LSC
Versión simplificada y lista para usar
"""

import os
import sys

# Asegurar que estamos en el directorio correcto
script_dir = os.path.dirname(os.path.abspath(__file__))
os.chdir(script_dir)

print("="*60)
print("🎯 TRADUCTOR DE LENGUAJE DE SEÑAS")
print("="*60)
print(f"\n📁 Directorio: {script_dir}")
print("\n🔍 Verificando archivos necesarios...")

# Verificar archivos
archivos_necesarios = [
    'Model.h5',
    'classes_mapping.pickle',
    'App.py'
]

archivos_faltantes = []
for archivo in archivos_necesarios:
    if os.path.exists(archivo):
        print(f"  ✅ {archivo}")
    else:
        print(f"  ❌ {archivo} - FALTANTE")
        archivos_faltantes.append(archivo)

if archivos_faltantes:
    print(f"\n❌ Error: Faltan archivos necesarios")
    print(f"Archivos faltantes: {', '.join(archivos_faltantes)}")
    sys.exit(1)

print("\n✅ Todos los archivos están presentes")
print("\n🚀 Iniciando traductor...")
print("\n📋 INSTRUCCIONES:")
print("   • Se abrirá una ventana con tu cámara")
print("   • Haz señas de vocales (a, e, i, o, u) o números (1-5)")
print("   • La letra detectada aparecerá en pantalla")
print("\n⌨️  CONTROLES:")
print("   • C: Agregar letra actual a la palabra")
print("   • R: Reiniciar palabra")
print("   • ESC: Salir")
print("   • D: Activar/desactivar modo debug")
print("   • G: Activar/desactivar gestos dinámicos")
print("\n" + "="*60 + "\n")

# Ejecutar el traductor
with open('App.py', 'r', encoding='utf-8') as f:
    exec(f.read())
