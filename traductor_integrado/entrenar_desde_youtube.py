"""
Script para Descargar y Entrenar Señas LSC desde YouTube
Descarga videos de YouTube y los procesa automáticamente
"""

import os
import sys
import argparse
from datetime import datetime

# Importar el extractor de videos
try:
    from entrenar_desde_video import ExtractorSenasVideo
except ImportError:
    print("❌ Error: No se pudo importar ExtractorSenasVideo")
    print("   Asegúrate de que entrenar_desde_video.py está en el mismo directorio")
    sys.exit(1)


def descargar_video_youtube(url, output_path='temp_videos'):
    """
    Descarga un video de YouTube usando yt-dlp
    
    Args:
        url (str): URL del video de YouTube
        output_path (str): Carpeta donde guardar el video
        
    Returns:
        str: Ruta al video descargado o None si falla
    """
    try:
        import yt_dlp
    except ImportError:
        print("\n❌ Error: yt-dlp no está instalado")
        print("\n📦 Instalando yt-dlp...")
        import subprocess
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "yt-dlp"])
            import yt_dlp
            print("✅ yt-dlp instalado correctamente\n")
        except:
            print("\n❌ No se pudo instalar yt-dlp automáticamente")
            print("   Instala manualmente con: pip install yt-dlp")
            return None
    
    # Crear directorio temporal
    os.makedirs(output_path, exist_ok=True)
    
    # Configuración de descarga
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    output_template = os.path.join(output_path, f'video_{timestamp}.%(ext)s')
    
    ydl_opts = {
        'format': 'best[ext=mp4]/best',  # Preferir MP4
        'outtmpl': output_template,
        'quiet': False,
        'no_warnings': False,
        'extract_flat': False,
    }
    
    print(f"\n{'='*70}")
    print(f"📥 DESCARGANDO VIDEO DE YOUTUBE")
    print(f"{'='*70}")
    print(f"🔗 URL: {url}")
    print(f"📁 Carpeta: {output_path}")
    print(f"\nDescargando...\n")
    
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            video_file = ydl.prepare_filename(info)
            
            print(f"\n{'='*70}")
            print(f"✅ VIDEO DESCARGADO")
            print(f"{'='*70}")
            print(f"📹 Título: {info.get('title', 'N/A')}")
            print(f"⏱️  Duración: {info.get('duration', 0)} segundos")
            print(f"📁 Archivo: {video_file}")
            print(f"{'='*70}\n")
            
            return video_file
            
    except Exception as e:
        print(f"\n❌ Error al descargar el video: {str(e)}")
        return None


def main():
    parser = argparse.ArgumentParser(
        description='Descargar y extraer señas LSC desde YouTube',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Ejemplos de uso:
  # Descargar y procesar video de YouTube
  python %(prog)s --url "https://youtube.com/shorts/OECzoiZqkIQ" --sena j
  
  # Con configuración personalizada
  python %(prog)s --url "https://youtu.be/VIDEO_ID" --sena hola --duracion 3.0
  
  # Mantener video descargado
  python %(prog)s --url "URL" --sena j --mantener-video
  
  # Procesar sin mostrar video (más rápido)
  python %(prog)s --url "URL" --sena j --no-mostrar

Tipos de URLs soportadas:
  • https://youtube.com/watch?v=VIDEO_ID
  • https://youtu.be/VIDEO_ID
  • https://youtube.com/shorts/VIDEO_ID
  • https://m.youtube.com/watch?v=VIDEO_ID

Categorías que puedes entrenar:
  • Abecedario: j, z, ñ, etc.
  • Números: 0-9
  • Saludos: hola, adios, gracias, etc.
  • Colores: rojo, azul, verde, etc.
  • Familia: mama, papa, hermano, etc.
  • Animales: perro, gato, pajaro, etc.

Consejos:
  1. Busca videos LSC oficiales (INSOR, Fenascol, etc.)
  2. Prefiere videos con buena iluminación
  3. Videos con múltiples repeticiones son ideales
  4. Ajusta --umbral-movimiento si es necesario
        """
    )
    
    parser.add_argument('--url', type=str, required=True,
                       help='URL del video de YouTube')
    parser.add_argument('--sena', type=str, required=True,
                       help='Nombre de la seña (ej: j, hola, rojo, mama)')
    parser.add_argument('--duracion', type=float, default=3.0,
                       help='Duración objetivo de cada seña en segundos (default: 3.0)')
    parser.add_argument('--fps', type=int, default=30,
                       help='FPS objetivo para normalizar (default: 30)')
    parser.add_argument('--umbral-movimiento', type=float, default=0.05,
                       help='Umbral para detectar movimiento (default: 0.05)')
    parser.add_argument('--umbral-pausa', type=float, default=0.01,
                       help='Umbral para detectar pausa (default: 0.01)')
    parser.add_argument('--frames-pausa', type=int, default=15,
                       help='Frames consecutivos de pausa para separar señas (default: 15)')
    parser.add_argument('--no-mostrar', action='store_true',
                       help='No mostrar video durante procesamiento (más rápido)')
    parser.add_argument('--mantener-video', action='store_true',
                       help='No eliminar el video descargado después de procesar')
    parser.add_argument('--carpeta-temporal', type=str, default='temp_videos',
                       help='Carpeta para videos temporales (default: temp_videos)')
    
    args = parser.parse_args()
    
    print("\n" + "🎬" + "="*68 + "🎬")
    print("  ENTRENADOR LSC DESDE YOUTUBE")
    print("  Descarga y procesa videos automáticamente")
    print("🎬" + "="*68 + "🎬\n")
    
    # Paso 1: Descargar video
    video_path = descargar_video_youtube(args.url, args.carpeta_temporal)
    
    if video_path is None or not os.path.exists(video_path):
        print("\n❌ Error: No se pudo descargar el video")
        return
    
    # Paso 2: Procesar video
    try:
        print("\n" + "="*70)
        print("🎯 INICIANDO EXTRACCIÓN DE SEÑAS")
        print("="*70 + "\n")
        
        extractor = ExtractorSenasVideo(
            video_path=video_path,
            sena=args.sena,
            fps_objetivo=args.fps,
            duracion_sena=args.duracion,
            umbral_movimiento=args.umbral_movimiento,
            umbral_pausa=args.umbral_pausa,
            frames_pausa=args.frames_pausa
        )
        
        # Extraer señas
        secuencias = extractor.segmentar_senas(mostrar_video=not args.no_mostrar)
        
        # Guardar si se encontraron señas
        if len(secuencias) > 0:
            extractor.guardar_datos()
            
            print("\n" + "🎉" + "="*68 + "🎉")
            print("  ¡ENTRENAMIENTO DESDE YOUTUBE COMPLETADO!")
            print("🎉" + "="*68 + "🎉\n")
            print(f"✅ Video procesado: {os.path.basename(video_path)}")
            print(f"✅ Señas extraídas: {len(secuencias)}")
            print(f"✅ Seña: {args.sena}")
            print(f"\n📝 Próximo paso:")
            print(f"   python entrenar_modelo_dinamico.py --senas {args.sena}\n")
        else:
            print("\n⚠️  No se encontraron señas en el video")
            print("   Consejos:")
            print("   - Verifica que el video tenga pausas claras entre señas")
            print("   - Ajusta --umbral-movimiento (prueba con 0.03 o 0.08)")
            print("   - Ajusta --umbral-pausa (prueba con 0.005 o 0.02)")
            print("   - Ajusta --frames-pausa (prueba con 10 o 25)")
    
    except Exception as e:
        print(f"\n❌ Error al procesar el video: {str(e)}")
        import traceback
        traceback.print_exc()
    
    finally:
        # Paso 3: Limpiar video temporal (si no se especifica mantener)
        if not args.mantener_video and os.path.exists(video_path):
            try:
                os.remove(video_path)
                print(f"\n🗑️  Video temporal eliminado: {os.path.basename(video_path)}")
            except:
                print(f"\n⚠️  No se pudo eliminar el video temporal: {video_path}")
        elif args.mantener_video:
            print(f"\n💾 Video guardado en: {video_path}")


if __name__ == '__main__':
    main()
