# 🔄 Entrenamiento YouTube con Reproducción en Bucle

## 🎯 Para Qué Sirve

Este script **reproduce automáticamente un video corto en bucle** hasta capturar 100+ secuencias, perfecto para:

- ✅ **YouTube Shorts** (videos de 7-15 segundos)
- ✅ **Videos cortos de LSC** (diccionarios, demos)
- ✅ **Máxima eficiencia** (1 video de 7 seg → 100 secuencias)

---

## 🚀 Uso con Tu Video de 7 Segundos

### Comando Básico

```bash
cd traductor_integrado

# Video de letra J (7 segundos)
python entrenar_youtube_bucle.py \
  --url "https://youtube.com/shorts/OECzoiZqkIQ?si=HalYachxQP7DqlDd" \
  --sena j
```

### ¿Qué Hace el Script?

```
1. Descarga el video (7 segundos)
2. Reproduce en bucle automáticamente
3. Captura secuencias con overlap del 50%
4. Repite hasta tener 100 secuencias
5. Guarda todo listo para entrenar
```

---

## 📊 Cálculos Automáticos

### Video de 7 Segundos

```
Duración video: 7 segundos
Duración seña: 3 segundos (90 frames)
Secuencias por bucle: ~15-20
Bucles necesarios: ~5-7
Tiempo total: ~1-2 minutos
```

### Resultado Final

```
✅ 100 secuencias capturadas
✅ 90 frames cada una
✅ Total: 9,000 frames
✅ Listo para entrenar
```

---

## ⚙️ Opciones Avanzadas

### Si el Video Tiene Intro/Outro

```bash
# Saltar los primeros 2 segundos (intro)
python entrenar_youtube_bucle.py \
  --url "URL" \
  --sena j \
  --inicio 2.0

# Usar solo de 2s a 5s (evitar intro y outro)
python entrenar_youtube_bucle.py \
  --url "URL" \
  --sena j \
  --inicio 2.0 \
  --fin 5.0
```

### Más o Menos Muestras

```bash
# 150 secuencias (más datos)
python entrenar_youtube_bucle.py \
  --url "URL" \
  --sena j \
  --muestras 150

# 50 secuencias (prueba rápida)
python entrenar_youtube_bucle.py \
  --url "URL" \
  --sena j \
  --muestras 50
```

### Procesamiento Rápido (Sin Mostrar Video)

```bash
# Procesa más rápido sin ventana
python entrenar_youtube_bucle.py \
  --url "URL" \
  --sena j \
  --no-mostrar
```

---

## 🎬 Ejemplo Real: Letra J

```bash
# Tu video de 7 segundos
python entrenar_youtube_bucle.py \
  --url "https://youtube.com/shorts/OECzoiZqkIQ?si=HalYachxQP7DqlDd" \
  --sena j

# Resultado esperado:
# 🔄 Bucle 1: 18 secuencias
# 🔄 Bucle 2: 36 secuencias
# 🔄 Bucle 3: 54 secuencias
# 🔄 Bucle 4: 72 secuencias
# 🔄 Bucle 5: 90 secuencias
# 🔄 Bucle 6: 100 secuencias ✅

# Tiempo total: ~1.5 minutos
```

---

## 📋 Plan Completo de Entrenamiento

### Fase 1: Letra J (Tu Video)

```bash
python entrenar_youtube_bucle.py \
  --url "https://youtube.com/shorts/OECzoiZqkIQ?si=HalYachxQP7DqlDd" \
  --sena j
```

### Fase 2: Otras Letras

```bash
# Buscar en YouTube: "LSC letra Z", "LSC letra Ñ"

python entrenar_youtube_bucle.py --url "URL_Z" --sena z
python entrenar_youtube_bucle.py --url "URL_Ñ" --sena ñ
```

### Fase 3: Entrenar Modelo

```bash
# Con las 3 letras
python entrenar_modelo_dinamico.py --senas j,z,ñ
```

### Fase 4: Probar

```bash
python probar_modelo_dinamico.py
```

---

## 💡 Ventajas del Modo Bucle

| Característica   | Modo Normal    | **Modo Bucle**         |
| ---------------- | -------------- | ---------------------- |
| Video de 7 seg   | 2-5 secuencias | **100 secuencias** ✅  |
| Necesitas pausas | Sí             | **No** ✅              |
| Reproducción     | Manual         | **Automática** ✅      |
| Tiempo para 100  | Imposible      | **1-2 minutos** ✅     |
| Variabilidad     | Baja           | **Media** (overlap) ✅ |

---

## 🔍 Cómo Funciona el Overlap

```
Secuencia 1: Frames 0-90
Secuencia 2: Frames 45-135  👈 Overlap del 50%
Secuencia 3: Frames 90-180
Secuencia 4: Frames 135-225
...

Ventaja: Aumenta variabilidad sin necesitar más video
```

---

## 📊 Salida Esperada

```
🔄 ENTRENADOR YOUTUBE CON REPRODUCCIÓN EN BUCLE
==================================================================

📥 DESCARGANDO VIDEO DE YOUTUBE
==================================================================
✅ VIDEO DESCARGADO
📹 Título: Letra J - LSC
⏱️  Duración: 7 segundos

🔄 EXTRACCIÓN CON REPRODUCCIÓN EN BUCLE - 'J'
==================================================================

📊 Información del video:
   • Duración total: 7.0 segundos
   • Duración útil: 7.0 segundos
   • Muestras objetivo: 100
   • Bucles estimados: 6

🔄 Procesando video en bucle...

   ✅ Secuencia 1/100 capturada (bucle 1)
   ✅ Secuencia 2/100 capturada (bucle 1)
   ...
   ✅ Secuencia 18/100 capturada (bucle 1)
   ✅ Secuencia 19/100 capturada (bucle 2)
   ...
   ✅ Secuencia 100/100 capturada (bucle 6)

==================================================================
✅ EXTRACCIÓN EN BUCLE COMPLETADA
==================================================================
📊 Resumen:
   • Secuencias capturadas: 100
   • Bucles completados: 6
   • Frames por secuencia: 90
==================================================================

✅ SECUENCIAS GUARDADAS EXITOSAMENTE
==================================================================
📁 Archivo: datos_dinamicos/j/secuencias_youtube_bucle_*.pickle
📊 Estadísticas:
   • Secuencias guardadas: 100
   • Frames por secuencia: 90
   • Total de frames: 9,000
   • Shape de datos: (100, 90, 63)

📝 Próximo paso:
   python entrenar_modelo_dinamico.py --senas j
==================================================================
```

---

## ⚠️ Solución de Problemas

### Problema: "Muy pocas secuencias por bucle"

**Solución:**

```bash
# Reducir duración de seña a 2 segundos
python entrenar_youtube_bucle.py --url "URL" --sena j --duracion 2.0
```

### Problema: "Video tiene intro de 3 segundos"

**Solución:**

```bash
# Saltar intro
python entrenar_youtube_bucle.py --url "URL" --sena j --inicio 3.0
```

### Problema: "Quiero solo la parte de 2s a 5s"

**Solución:**

```bash
# Rango específico
python entrenar_youtube_bucle.py --url "URL" --sena j --inicio 2.0 --fin 5.0
```

---

## 🎯 Comparación de Métodos

### 1. Modo Bucle (ESTE)

```bash
python entrenar_youtube_bucle.py --url "URL" --sena j
```

- ✅ **Mejor para:** Videos cortos (5-15 segundos)
- ✅ **Secuencias:** 100+ automáticamente
- ✅ **Tiempo:** 1-2 minutos
- ✅ **Esfuerzo:** Mínimo (solo URL)

### 2. Modo Normal

```bash
python entrenar_desde_youtube.py --url "URL" --sena j
```

- ✅ **Mejor para:** Videos largos con pausas
- ⚠️ **Secuencias:** 5-20 (depende del video)
- ⚠️ **Tiempo:** Depende de la duración
- ⚠️ **Esfuerzo:** Bajo (solo URL)

### 3. Captura en Vivo

```bash
python recopilar_datos_dinamicos.py --sena j --muestras 100
```

- ✅ **Mejor para:** Control total
- ❌ **Secuencias:** 100 una por una
- ❌ **Tiempo:** 8-10 minutos
- ❌ **Esfuerzo:** Alto (hacer seña 100 veces)

---

## 🚀 Inicio Ultra Rápido

```bash
# 1. Instalar dependencias (si no lo hiciste)
pip install yt-dlp

# 2. Entrenar letra J desde tu video
python entrenar_youtube_bucle.py \
  --url "https://youtube.com/shorts/OECzoiZqkIQ?si=HalYachxQP7DqlDd" \
  --sena j

# 3. Entrenar modelo
python entrenar_modelo_dinamico.py --senas j

# 4. Probar
python probar_modelo_dinamico.py
```

**Tiempo total:** ~5 minutos para tener letra J funcionando ✅

---

**Fecha:** 6 de octubre de 2025  
**Versión:** 1.0.0  
**Optimizado para:** YouTube Shorts y videos cortos  
**Eficiencia:** 100 secuencias en ~1-2 minutos 🚀
