# 🎯 Sistema Completo de Entrenamiento de Señas LSC

## 📊 Resumen de Herramientas Disponibles

### ✅ 3 Métodos de Entrenamiento

| Método                   | Script                         | Velocidad | Mejor para                            |
| ------------------------ | ------------------------------ | --------- | ------------------------------------- |
| **🎥 Desde YouTube**     | `entrenar_desde_youtube.py`    | ⚡ Rápido | Señas estándar con videos disponibles |
| **📹 Desde Video Local** | `entrenar_desde_video.py`      | ⚡ Rápido | Videos propios, múltiples señas       |
| **📸 Captura en Vivo**   | `recopilar_datos_dinamicos.py` | 🐌 Lento  | Control total, práctica               |

---

## 🚀 Inicio Rápido

### Opción 1: Desde YouTube (RECOMENDADO)

```bash
cd traductor_integrado

# Entrenar letra J desde YouTube Short
python entrenar_desde_youtube.py \
  --url "https://youtube.com/shorts/OECzoiZqkIQ?si=HalYachxQP7DqlDd" \
  --sena j

# Resultado:
# ✅ Video descargado automáticamente
# ✅ Señas extraídas automáticamente
# ✅ Listo para entrenar
```

### Opción 2: Desde Video Local

```bash
# 1. Graba video en tu celular (haz la seña 20 veces)
# 2. Transfiere a tu PC como "hola.mp4"
# 3. Procesa:

python entrenar_desde_video.py --video hola.mp4 --sena hola
```

### Opción 3: Captura en Vivo

```bash
# Captura en tiempo real (más lento pero controlado)
python recopilar_datos_dinamicos.py --sena j --muestras 100
```

---

## 📋 Plan de Entrenamiento Completo

### Fase 1: Abecedario Dinámico (6 letras)

```bash
# Buscar en YouTube: "LSC letra J", "LSC letra Z", etc.

python entrenar_desde_youtube.py --url "URL_J" --sena j
python entrenar_desde_youtube.py --url "URL_Z" --sena z
python entrenar_desde_youtube.py --url "URL_Ñ" --sena ñ
# ... otras letras según LSC oficial
```

**Tiempo estimado:** 30 minutos (si encuentras los videos)

### Fase 2: Números (4 números)

```bash
# Buscar: "LSC números"

python entrenar_desde_youtube.py --url "URL_6" --sena 6
python entrenar_desde_youtube.py --url "URL_7" --sena 7
python entrenar_desde_youtube.py --url "URL_8" --sena 8
python entrenar_desde_youtube.py --url "URL_9" --sena 9
```

**Tiempo estimado:** 20 minutos

### Fase 3: Saludos (7 señas)

```bash
# Buscar: "LSC saludos", "lengua de señas hola", etc.

python entrenar_desde_youtube.py --url "URL_HOLA" --sena hola
python entrenar_desde_youtube.py --url "URL_ADIOS" --sena adios
python entrenar_desde_youtube.py --url "URL_GRACIAS" --sena gracias
python entrenar_desde_youtube.py --url "URL_POR_FAVOR" --sena por_favor
python entrenar_desde_youtube.py --url "URL_BUENOS_DIAS" --sena buenos_dias
python entrenar_desde_youtube.py --url "URL_BUENAS_TARDES" --sena buenas_tardes
python entrenar_desde_youtube.py --url "URL_BUENAS_NOCHES" --sena buenas_noches
```

**Tiempo estimado:** 1 hora

### Fase 4: Colores (8 señas)

```bash
# Buscar: "LSC colores"

python entrenar_desde_youtube.py --url "URL_ROJO" --sena rojo
python entrenar_desde_youtube.py --url "URL_AZUL" --sena azul
python entrenar_desde_youtube.py --url "URL_VERDE" --sena verde
python entrenar_desde_youtube.py --url "URL_AMARILLO" --sena amarillo
python entrenar_desde_youtube.py --url "URL_NEGRO" --sena negro
python entrenar_desde_youtube.py --url "URL_BLANCO" --sena blanco
python entrenar_desde_youtube.py --url "URL_NARANJA" --sena naranja
python entrenar_desde_youtube.py --url "URL_MORADO" --sena morado
```

**Tiempo estimado:** 1 hora

### Fase 5: Familia (8 señas)

```bash
# Buscar: "LSC familia"

python entrenar_desde_youtube.py --url "URL_MAMA" --sena mama
python entrenar_desde_youtube.py --url "URL_PAPA" --sena papa
python entrenar_desde_youtube.py --url "URL_HERMANO" --sena hermano
python entrenar_desde_youtube.py --url "URL_HERMANA" --sena hermana
python entrenar_desde_youtube.py --url "URL_ABUELO" --sena abuelo
python entrenar_desde_youtube.py --url "URL_ABUELA" --sena abuela
python entrenar_desde_youtube.py --url "URL_TIO" --sena tio
python entrenar_desde_youtube.py --url "URL_TIA" --sena tia
```

**Tiempo estimado:** 1 hora

### Fase 6: Animales (6 señas)

```bash
# Buscar: "LSC animales"

python entrenar_desde_youtube.py --url "URL_PERRO" --sena perro
python entrenar_desde_youtube.py --url "URL_GATO" --sena gato
python entrenar_desde_youtube.py --url "URL_PAJARO" --sena pajaro
python entrenar_desde_youtube.py --url "URL_PEZ" --sena pez
python entrenar_desde_youtube.py --url "URL_CABALLO" --sena caballo
python entrenar_desde_youtube.py --url "URL_VACA" --sena vaca
```

**Tiempo estimado:** 45 minutos

---

## 🎓 Entrenar Modelos LSTM

### Después de extraer datos de todas las señas:

```bash
# Opción 1: Modelo por categoría (Recomendado)

# Abecedario dinámico
python entrenar_modelo_dinamico.py --senas j,z,ñ

# Saludos
python entrenar_modelo_dinamico.py --senas hola,adios,gracias,por_favor,buenos_dias,buenas_tardes,buenas_noches

# Colores
python entrenar_modelo_dinamico.py --senas rojo,azul,verde,amarillo,negro,blanco,naranja,morado

# Familia
python entrenar_modelo_dinamico.py --senas mama,papa,hermano,hermana,abuelo,abuela,tio,tia

# Animales
python entrenar_modelo_dinamico.py --senas perro,gato,pajaro,pez,caballo,vaca
```

```bash
# Opción 2: Modelo Universal (Todas juntas)

python entrenar_modelo_dinamico.py --senas j,z,ñ,hola,adios,gracias,rojo,azul,mama,papa,perro,gato
```

---

## 📊 Comparación de Métodos

### 🎥 Desde YouTube

**Ventajas:**

- ✅ **Más rápido** - Solo copias URL
- ✅ **Calidad garantizada** - Videos oficiales LSC
- ✅ **Señas correctas** - De fuentes confiables
- ✅ **Múltiples repeticiones** - Videos didácticos tienen varias
- ✅ **Sin grabar** - No necesitas cámara

**Desventajas:**

- ⚠️ Depende de disponibilidad de videos
- ⚠️ Necesita internet
- ⚠️ Variabilidad limitada (misma persona)

**Mejor para:**

- Inicio rápido
- Señas estándar
- Abecedario, números básicos
- Saludos comunes

### 📹 Desde Video Local

**Ventajas:**

- ✅ **Control total** - Grabas como quieras
- ✅ **Alta calidad** - Cámara de celular HD
- ✅ **Variabilidad** - Diferentes personas
- ✅ **Rápido** - Grabas múltiples señas de una vez
- ✅ **Reutilizable** - Guardas el video

**Desventajas:**

- ⚠️ Necesitas grabar
- ⚠️ Requiere espacio en disco

**Mejor para:**

- Señas personalizadas
- Múltiples personas
- Alta variabilidad
- Colores, familia, animales

### 📸 Captura en Vivo

**Ventajas:**

- ✅ **Control máximo** - Frame por frame
- ✅ **Feedback inmediato** - Ves resultados
- ✅ **Práctica** - Aprendes las señas mientras capturas

**Desventajas:**

- ⚠️ **Muy lento** - 100 señas × 5 segundos cada una
- ⚠️ Cuenta regresiva entre cada una
- ⚠️ Tedioso para muchas señas

**Mejor para:**

- Aprender señas nuevas
- Práctica personal
- Pocas señas (<10)

---

## 🎯 Recomendación: Método Híbrido

### Estrategia Óptima

```bash
# 1. YouTube para señas estándar (rápido)
python entrenar_desde_youtube.py --url "URL_J" --sena j
python entrenar_desde_youtube.py --url "URL_HOLA" --sena hola

# 2. Videos propios para variabilidad
python entrenar_desde_video.py --video saludos_maria.mp4 --sena hola
python entrenar_desde_video.py --video saludos_juan.mp4 --sena hola

# 3. Captura en vivo para práctica
python recopilar_datos_dinamicos.py --sena custom --muestras 20
```

**Resultado:**

- 🎯 Base sólida con videos oficiales (YouTube)
- 🎯 Variabilidad con múltiples personas (videos propios)
- 🎯 Práctica y dominio de señas (captura en vivo)

---

## 🔍 Fuentes de Videos LSC

### Canales de YouTube Recomendados

1. **INSOR Colombia**

   - https://www.youtube.com/@INSORColombia
   - Videos oficiales, diccionario LSC

2. **Fenascol TV**

   - https://www.youtube.com/@FenascolTV
   - Tutoriales, señas cotidianas

3. **LSC Aprende**
   - Buscar: "LSC [palabra]"
   - Múltiples creadores de contenido

### Búsquedas Efectivas

```
"LSC letra [letra]"
"lengua de señas colombiana abecedario"
"LSC números del 1 al 10"
"señas colombianas saludos"
"LSC colores"
"lengua de señas familia"
"LSC animales"
"diccionario LSC"
```

---

## 📁 Estructura de Archivos

```
traductor_integrado/
├── datos_dinamicos/           # Datos extraídos
│   ├── j/
│   │   ├── secuencias_video_*.pickle
│   │   └── secuencias_*.pickle
│   ├── hola/
│   ├── rojo/
│   └── mama/
│
├── temp_videos/               # Videos temporales de YouTube
│   └── video_*.mp4           # Se eliminan automáticamente
│
├── entrenar_desde_youtube.py  # ⭐ Desde YouTube
├── entrenar_desde_video.py    # ⭐ Desde video local
├── recopilar_datos_dinamicos.py # ⭐ Captura en vivo
├── entrenar_modelo_dinamico.py  # Entrenar LSTM
│
├── YOUTUBE_ENTRENAMIENTO.md   # Guía YouTube
├── GUIA_ENTRENAR_DESDE_VIDEO.md # Guía video local
├── GUIA_SENAS_MOVIMIENTO.md   # Guía técnica LSTM
└── PROCESO_SENAS_DINAMICAS.md # Proceso completo
```

---

## 🚀 Inicio Ultra Rápido

### 1. Instalar dependencias (una sola vez)

```bash
pip install yt-dlp
```

### 2. Entrenar tu primera seña

```bash
cd traductor_integrado

# Letra J desde YouTube
python entrenar_desde_youtube.py \
  --url "https://youtube.com/shorts/OECzoiZqkIQ?si=HalYachxQP7DqlDd" \
  --sena j
```

### 3. Ver resultado

```
✅ Señas extraídas: 5-10
✅ 90 frames por seña
✅ Listo para entrenar
```

### 4. Entrenar modelo

```bash
python entrenar_modelo_dinamico.py --senas j
```

### 5. ¡Listo! 🎉

Tu modelo LSTM está entrenado y listo para reconocer la letra J.

---

## 📊 Tiempo Total Estimado

### Plan Completo (39 señas)

| Categoría  | Señas  | Tiempo (YouTube) | Tiempo (Videos propios) |
| ---------- | ------ | ---------------- | ----------------------- |
| Abecedario | 6      | 30 min           | 1 hora                  |
| Números    | 4      | 20 min           | 40 min                  |
| Saludos    | 7      | 1 hora           | 1.5 horas               |
| Colores    | 8      | 1 hora           | 1.5 horas               |
| Familia    | 8      | 1 hora           | 1.5 horas               |
| Animales   | 6      | 45 min           | 1 hora                  |
| **TOTAL**  | **39** | **~5 horas**     | **~8 horas**            |

**Entrenamiento LSTM:** +2-3 horas

**Total Sistema Completo:** 7-11 horas 🎯

---

## 💡 Próximos Pasos

1. ✅ **Empezar con YouTube** (método más rápido)
2. ✅ **Buscar video de letra J** en YouTube
3. ✅ **Ejecutar script** con la URL
4. ✅ **Verificar extracción** (mínimo 5 secuencias)
5. ✅ **Repetir** para otras señas
6. ✅ **Entrenar LSTM** con todas las señas
7. ✅ **Integrar en sistema** (backend + frontend)

---

**Fecha:** 6 de octubre de 2025  
**Versión:** 3.0.0 - Sistema Completo  
**Estado:** ✅ Listo para producción  
**Métodos:** 3 (YouTube, Video, Captura en vivo)
