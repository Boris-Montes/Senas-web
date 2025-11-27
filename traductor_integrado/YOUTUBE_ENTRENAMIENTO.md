# 🎥 Entrenar Señas LSC desde YouTube

## 🚀 Uso Rápido

### Instalar dependencia (solo la primera vez)

```bash
pip install yt-dlp
```

### Entrenar desde un video de YouTube

```bash
cd traductor_integrado

# Ejemplo: Letra J
python entrenar_desde_youtube.py --url "https://youtube.com/shorts/OECzoiZqkIQ?si=HalYachxQP7DqlDd" --sena j

# Ejemplo: Saludo "hola"
python entrenar_desde_youtube.py --url "https://youtu.be/VIDEO_ID" --sena hola

# Ejemplo: Color "rojo"
python entrenar_desde_youtube.py --url "https://youtube.com/watch?v=VIDEO_ID" --sena rojo
```

## 📋 Proceso Automático

1. ✅ **Descarga** el video de YouTube
2. ✅ **Detecta** automáticamente las señas
3. ✅ **Segmenta** en secuencias individuales
4. ✅ **Normaliza** a 90 frames cada una
5. ✅ **Guarda** listo para entrenar
6. ✅ **Limpia** el video temporal

## 🎯 Formatos de URL Soportados

```bash
# Video normal
https://youtube.com/watch?v=VIDEO_ID

# Video corto (Shorts)
https://youtube.com/shorts/VIDEO_ID

# URL corta
https://youtu.be/VIDEO_ID

# Móvil
https://m.youtube.com/watch?v=VIDEO_ID
```

## ⚙️ Opciones Avanzadas

### Ajustar Sensibilidad

```bash
# Señas muy sutiles
python entrenar_desde_youtube.py --url "URL" --sena j --umbral-movimiento 0.03

# Señas muy marcadas
python entrenar_desde_youtube.py --url "URL" --sena j --umbral-movimiento 0.08
```

### Mantener Video Descargado

```bash
# No eliminar el video después de procesar
python entrenar_desde_youtube.py --url "URL" --sena j --mantener-video
```

### Procesamiento Rápido

```bash
# No mostrar ventana (procesa más rápido)
python entrenar_desde_youtube.py --url "URL" --sena j --no-mostrar
```

## 🎬 Buscar Videos LSC en YouTube

### Canales Recomendados

**INSOR Colombia:**

- https://www.youtube.com/@INSORColombia
- Videos oficiales de LSC

**Fenascol:**

- https://www.youtube.com/@FenascolTV
- Diccionario LSC en video

**Búsquedas Útiles:**

```
"LSC letra J"
"lengua de señas colombiana abecedario"
"LSC números"
"lengua de señas saludos"
"LSC colores"
"lengua de señas familia"
```

## 📊 Ejemplo Completo: Abecedario Dinámico

```bash
# 1. Buscar videos en YouTube
# Buscar: "LSC letra J"
# Copiar URL del mejor video

# 2. Entrenar letra J
python entrenar_desde_youtube.py --url "https://youtube.com/shorts/OECzoiZqkIQ" --sena j

# 3. Repetir para otras letras
python entrenar_desde_youtube.py --url "URL_Z" --sena z
python entrenar_desde_youtube.py --url "URL_Ñ" --sena ñ

# 4. Entrenar modelo
python entrenar_modelo_dinamico.py --senas j,z,ñ
```

## ⚠️ Solución de Problemas

### Error: "yt-dlp no está instalado"

```bash
pip install yt-dlp
```

### Error: "No se encontraron señas"

**Posibles causas:**

1. Video no tiene pausas claras entre señas
2. Umbral de movimiento muy alto

**Soluciones:**

```bash
# Reducir umbral de movimiento
python entrenar_desde_youtube.py --url "URL" --sena j --umbral-movimiento 0.03

# Reducir frames de pausa
python entrenar_desde_youtube.py --url "URL" --sena j --frames-pausa 10
```

### Error: "No se pudo descargar el video"

**Posibles causas:**

1. URL incorrecta
2. Video privado o restringido
3. Problemas de conexión

**Soluciones:**

1. Verifica que la URL sea correcta
2. Usa videos públicos
3. Actualiza yt-dlp: `pip install --upgrade yt-dlp`

## 🎯 Estrategia Completa

### Opción 1: Videos de YouTube (Recomendado para inicio)

```bash
# Buscar videos oficiales de cada seña
# Ventajas: Contenido de calidad, señas correctas, múltiples repeticiones

# Abecedario
python entrenar_desde_youtube.py --url "URL_J" --sena j
python entrenar_desde_youtube.py --url "URL_Z" --sena z

# Saludos
python entrenar_desde_youtube.py --url "URL_HOLA" --sena hola
python entrenar_desde_youtube.py --url "URL_ADIOS" --sena adios
```

### Opción 2: Grabar Tus Propios Videos

```bash
# Para señas no disponibles en YouTube
# O para personalizar el dataset

python entrenar_desde_video.py --video mi_video.mp4 --sena custom
```

### Opción 3: Híbrido (Más Eficiente)

```bash
# YouTube para señas estándar
python entrenar_desde_youtube.py --url "URL" --sena hola

# Videos propios para variaciones
python entrenar_desde_video.py --video hola_variaciones.mp4 --sena hola
```

## 📈 Resultado Esperado

```
🎬 ENTRENADOR LSC DESDE YOUTUBE
======================================================================

📥 DESCARGANDO VIDEO DE YOUTUBE
======================================================================
🔗 URL: https://youtube.com/shorts/OECzoiZqkIQ
📁 Carpeta: temp_videos

Descargando...

======================================================================
✅ VIDEO DESCARGADO
======================================================================
📹 Título: Letra J - LSC
⏱️  Duración: 15 segundos
📁 Archivo: temp_videos/video_20251006_210000.mp4
======================================================================

======================================================================
🎯 INICIANDO EXTRACCIÓN DE SEÑAS
======================================================================

🎬 PROCESANDO VIDEO - 'J'
======================================================================

📊 Información del video:
   • Archivo: video_20251006_210000.mp4
   • FPS: 30.0
   • Total frames: 450
   • Duración: 15.0 segundos

🔍 Buscando señas en el video...

   🎯 Seña detectada en frame 45
   ✅ Seña 1 guardada (92 frames → 90 frames)

   🎯 Seña detectada en frame 180
   ✅ Seña 2 guardada (88 frames → 90 frames)

   ... (continúa)

======================================================================
✅ EXTRACCIÓN COMPLETADA
======================================================================
📊 Resumen:
   • Total frames procesados: 450
   • Señas encontradas: 5
   • Frames por seña: 90
======================================================================

🎉====================================================================🎉
  ¡ENTRENAMIENTO DESDE YOUTUBE COMPLETADO!
🎉====================================================================🎉

✅ Video procesado: video_20251006_210000.mp4
✅ Señas extraídas: 5
✅ Seña: j

📝 Próximo paso:
   python entrenar_modelo_dinamico.py --senas j

🗑️  Video temporal eliminado: video_20251006_210000.mp4
```

## 💡 Tips Finales

1. ✅ **Videos cortos (Shorts)** suelen tener mejor calidad
2. ✅ **Canales oficiales** garantizan señas correctas
3. ✅ **Múltiples fuentes** aumentan variabilidad del dataset
4. ✅ **Verificar señas** con diccionario LSC oficial antes de entrenar
5. ✅ **Combinar fuentes** (YouTube + videos propios) = mejor modelo

---

**Fecha:** 6 de octubre de 2025  
**Versión:** 1.0.0  
**Requiere:** yt-dlp  
**Compatible con:** Todas las URLs de YouTube
