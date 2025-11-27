# 🎥 Guía Completa: Entrenar Señas LSC desde Videos

## 🎯 Visión General

Este método te permite entrenar **TODAS las categorías de señas** de forma rápida y eficiente:

- ✅ **Abecedario dinámico** (J, Z, Ñ, etc.)
- ✅ **Números** (6, 7, 8, 9)
- ✅ **Saludos** (hola, adiós, buenos días, etc.)
- ✅ **Colores** (rojo, azul, verde, etc.)
- ✅ **Familia** (mamá, papá, hermano, etc.)
- ✅ **Animales** (perro, gato, pájaro, etc.)
- ✅ **Y cualquier otra seña LSC**

---

## 🎬 Cómo Funciona

### 1. Grabas un Video Simple

```
📱 Grabación (3-5 minutos):
   • Haz la seña 20-30 veces
   • Pausa 1-2 segundos entre cada una
   • Varía velocidad y amplitud
   • Mantén buena iluminación
```

### 2. El Script Detecta Automáticamente

```python
# Análisis automático:
🔍 Detecta cuándo empieza la seña (movimiento > umbral)
⏸️  Detecta cuándo termina (pausa > umbral)
✂️  Segmenta en secuencias individuales
📏 Normaliza todas a 90 frames
💾 Guarda en formato de entrenamiento
```

### 3. Resultado Final

```
✅ 20-30 secuencias extraídas automáticamente
✅ Listas para entrenar
✅ Mismo formato que captura en vivo
```

---

## 🚀 Uso Básico

### Paso 1: Grabar Video

**Desde tu celular o cámara:**

1. Abre la cámara
2. Posiciónate con buena iluminación
3. Graba haciendo la seña múltiples veces
4. Pausa 1-2 segundos entre cada repetición
5. Guarda el video (MP4, AVI, MOV, etc.)
6. Transfiere a tu PC

**Ejemplo de estructura del video:**

```
00:00 - 00:03 → Seña 1
00:03 - 00:05 → Pausa
00:05 - 00:08 → Seña 2
00:08 - 00:10 → Pausa
00:10 - 00:13 → Seña 3
...
```

### Paso 2: Procesar Video

```bash
cd traductor_integrado

# Procesar video de la letra J
python entrenar_desde_video.py --video mi_video_j.mp4 --sena j

# Procesar video de saludo "hola"
python entrenar_desde_video.py --video hola.mp4 --sena hola

# Procesar video de color "rojo"
python entrenar_desde_video.py --video rojo.mp4 --sena rojo
```

### Paso 3: Ver Resultados

El script mostrará en tiempo real:

- 🔴 **GRABANDO SEÑA** - Cuando detecta movimiento
- ⏸️ **EN PAUSA** - Cuando detecta pausa
- ✅ **Señas encontradas** - Contador de secuencias

```
🎬 PROCESANDO VIDEO - 'HOLA'
======================================================================

📊 Información del video:
   • Archivo: hola.mp4
   • FPS: 30.0
   • Total frames: 3600
   • Duración: 120.0 segundos

🔍 Buscando señas en el video...

   🎯 Seña detectada en frame 45 (movimiento: 0.082)
   ✅ Seña 1 guardada (95 frames → 90 frames)

   🎯 Seña detectada en frame 180 (movimiento: 0.075)
   ✅ Seña 2 guardada (88 frames → 90 frames)

   ... (continúa)

======================================================================
✅ EXTRACCIÓN COMPLETADA
======================================================================
📊 Resumen:
   • Total frames procesados: 3600
   • Señas encontradas: 24
   • Frames por seña: 90
======================================================================
```

---

## 📊 Ejemplos por Categoría

### Abecedario Dinámico

```bash
# Letras con movimiento
python entrenar_desde_video.py --video letra_j.mp4 --sena j
python entrenar_desde_video.py --video letra_z.mp4 --sena z
python entrenar_desde_video.py --video letra_ñ.mp4 --sena ñ
```

### Saludos

```bash
# Diferentes saludos
python entrenar_desde_video.py --video hola.mp4 --sena hola
python entrenar_desde_video.py --video adios.mp4 --sena adios
python entrenar_desde_video.py --video buenos_dias.mp4 --sena buenos_dias
python entrenar_desde_video.py --video buenas_tardes.mp4 --sena buenas_tardes
python entrenar_desde_video.py --video buenas_noches.mp4 --sena buenas_noches
python entrenar_desde_video.py --video gracias.mp4 --sena gracias
python entrenar_desde_video.py --video por_favor.mp4 --sena por_favor
```

### Colores

```bash
# Colores básicos
python entrenar_desde_video.py --video rojo.mp4 --sena rojo
python entrenar_desde_video.py --video azul.mp4 --sena azul
python entrenar_desde_video.py --video verde.mp4 --sena verde
python entrenar_desde_video.py --video amarillo.mp4 --sena amarillo
python entrenar_desde_video.py --video negro.mp4 --sena negro
python entrenar_desde_video.py --video blanco.mp4 --sena blanco
python entrenar_desde_video.py --video naranja.mp4 --sena naranja
python entrenar_desde_video.py --video morado.mp4 --sena morado
```

### Familia

```bash
# Miembros de la familia
python entrenar_desde_video.py --video mama.mp4 --sena mama
python entrenar_desde_video.py --video papa.mp4 --sena papa
python entrenar_desde_video.py --video hermano.mp4 --sena hermano
python entrenar_desde_video.py --video hermana.mp4 --sena hermana
python entrenar_desde_video.py --video abuelo.mp4 --sena abuelo
python entrenar_desde_video.py --video abuela.mp4 --sena abuela
python entrenar_desde_video.py --video tio.mp4 --sena tio
python entrenar_desde_video.py --video tia.mp4 --sena tia
```

### Animales

```bash
# Animales comunes
python entrenar_desde_video.py --video perro.mp4 --sena perro
python entrenar_desde_video.py --video gato.mp4 --sena gato
python entrenar_desde_video.py --video pajaro.mp4 --sena pajaro
python entrenar_desde_video.py --video pez.mp4 --sena pez
python entrenar_desde_video.py --video caballo.mp4 --sena caballo
python entrenar_desde_video.py --video vaca.mp4 --sena vaca
```

---

## ⚙️ Configuración Avanzada

### Ajustar Sensibilidad de Detección

```bash
# Señas muy rápidas (aumentar umbral)
python entrenar_desde_video.py --video j.mp4 --sena j --umbral-movimiento 0.08

# Señas lentas (reducir umbral)
python entrenar_desde_video.py --video hola.mp4 --sena hola --umbral-movimiento 0.03

# Pausas más cortas (10 frames = 0.33 segundos)
python entrenar_desde_video.py --video saludos.mp4 --sena hola --frames-pausa 10

# Pausas más largas (30 frames = 1 segundo)
python entrenar_desde_video.py --video colores.mp4 --sena rojo --frames-pausa 30
```

### Ajustar Duración de Señas

```bash
# Señas cortas (2 segundos = 60 frames)
python entrenar_desde_video.py --video numeros.mp4 --sena 7 --duracion 2.0

# Señas normales (3 segundos = 90 frames) - DEFAULT
python entrenar_desde_video.py --video hola.mp4 --sena hola --duracion 3.0

# Señas largas (4 segundos = 120 frames)
python entrenar_desde_video.py --video familia.mp4 --sena mama --duracion 4.0
```

### Procesamiento Rápido (sin mostrar video)

```bash
# No muestra ventana (procesa más rápido)
python entrenar_desde_video.py --video hola.mp4 --sena hola --no-mostrar
```

---

## 📏 Parámetros Explicados

| Parámetro             | Valor Default | Descripción                           | Cuándo Ajustar                                  |
| --------------------- | ------------- | ------------------------------------- | ----------------------------------------------- |
| `--umbral-movimiento` | 0.05          | Mínimo movimiento para detectar seña  | Señas muy sutiles: 0.03, Señas exageradas: 0.08 |
| `--umbral-pausa`      | 0.01          | Máximo movimiento para detectar pausa | Manos muy quietas: 0.005, Manos inquietas: 0.02 |
| `--frames-pausa`      | 15            | Frames de pausa para separar señas    | Pausas cortas: 10, Pausas largas: 30            |
| `--duracion`          | 3.0           | Duración objetivo por seña (segundos) | Señas rápidas: 2.0, Señas lentas: 4.0           |
| `--fps`               | 30            | Frames por segundo objetivo           | Depende del video original                      |

---

## 🎯 Estrategia de Entrenamiento Completo

### Opción 1: Video por Seña (Recomendado)

```bash
# 1 video = 1 seña con múltiples repeticiones
# Ventajas: Más control, mejor calidad

# Grabar:
📹 hola.mp4 (20 repeticiones de "hola")
📹 adios.mp4 (20 repeticiones de "adiós")
📹 gracias.mp4 (20 repeticiones de "gracias")

# Procesar:
python entrenar_desde_video.py --video hola.mp4 --sena hola
python entrenar_desde_video.py --video adios.mp4 --sena adios
python entrenar_desde_video.py --video gracias.mp4 --sena gracias
```

### Opción 2: Video por Categoría

```bash
# 1 video = Múltiples señas de la misma categoría
# Luego procesas múltiples veces cambiando --sena

# Grabar:
📹 saludos.mp4 (hola, adiós, gracias, por favor, buenos días)

# Procesar manualmente identificando cada seña:
# (necesitarías editar el video o ajustar timestamps)
```

### Opción 3: Híbrido (Más Eficiente)

```bash
# Combinar captura en vivo + videos

# Señas simples/estáticas → Captura en vivo
python recopilar_datos_dinamicos.py --sena j --muestras 50

# Señas complejas/múltiples → Videos
python entrenar_desde_video.py --video saludos.mp4 --sena hola
python entrenar_desde_video.py --video colores.mp4 --sena rojo
```

---

## 📊 Plan de Entrenamiento Completo

### Fase 1: Abecedario Dinámico (6 letras)

```bash
# Tiempo estimado: 1 hora (grabación + procesamiento)

python entrenar_desde_video.py --video j.mp4 --sena j
python entrenar_desde_video.py --video z.mp4 --sena z
python entrenar_desde_video.py --video ñ.mp4 --sena ñ
# ... otras letras según LSC oficial
```

### Fase 2: Números (4 números)

```bash
# Tiempo estimado: 30 minutos

python entrenar_desde_video.py --video 6.mp4 --sena 6
python entrenar_desde_video.py --video 7.mp4 --sena 7
python entrenar_desde_video.py --video 8.mp4 --sena 8
python entrenar_desde_video.py --video 9.mp4 --sena 9
```

### Fase 3: Saludos (7 señas)

```bash
# Tiempo estimado: 1.5 horas

python entrenar_desde_video.py --video hola.mp4 --sena hola
python entrenar_desde_video.py --video adios.mp4 --sena adios
python entrenar_desde_video.py --video buenos_dias.mp4 --sena buenos_dias
python entrenar_desde_video.py --video buenas_tardes.mp4 --sena buenas_tardes
python entrenar_desde_video.py --video buenas_noches.mp4 --sena buenas_noches
python entrenar_desde_video.py --video gracias.mp4 --sena gracias
python entrenar_desde_video.py --video por_favor.mp4 --sena por_favor
```

### Fase 4: Colores (8 señas)

```bash
# Tiempo estimado: 1.5 horas

python entrenar_desde_video.py --video rojo.mp4 --sena rojo
python entrenar_desde_video.py --video azul.mp4 --sena azul
python entrenar_desde_video.py --video verde.mp4 --sena verde
python entrenar_desde_video.py --video amarillo.mp4 --sena amarillo
python entrenar_desde_video.py --video negro.mp4 --sena negro
python entrenar_desde_video.py --video blanco.mp4 --sena blanco
python entrenar_desde_video.py --video naranja.mp4 --sena naranja
python entrenar_desde_video.py --video morado.mp4 --sena morado
```

### Fase 5: Familia (8 señas)

```bash
# Tiempo estimado: 1.5 horas

python entrenar_desde_video.py --video mama.mp4 --sena mama
python entrenar_desde_video.py --video papa.mp4 --sena papa
python entrenar_desde_video.py --video hermano.mp4 --sena hermano
python entrenar_desde_video.py --video hermana.mp4 --sena hermana
python entrenar_desde_video.py --video abuelo.mp4 --sena abuelo
python entrenar_desde_video.py --video abuela.mp4 --sena abuela
python entrenar_desde_video.py --video tio.mp4 --sena tio
python entrenar_desde_video.py --video tia.mp4 --sena tia
```

### Fase 6: Animales (6 señas)

```bash
# Tiempo estimado: 1 hora

python entrenar_desde_video.py --video perro.mp4 --sena perro
python entrenar_desde_video.py --video gato.mp4 --sena gato
python entrenar_desde_video.py --video pajaro.mp4 --sena pajaro
python entrenar_desde_video.py --video pez.mp4 --sena pez
python entrenar_desde_video.py --video caballo.mp4 --sena caballo
python entrenar_desde_video.py --video vaca.mp4 --sena vaca
```

---

## 🎓 Entrenar Modelos

### Una vez extraídos los datos:

```bash
# Entrenar modelo por categoría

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

# O TODO junto (modelo universal)
python entrenar_modelo_dinamico.py --senas j,z,ñ,hola,adios,gracias,rojo,azul,mama,papa,perro,gato,...
```

---

## ⚠️ Consejos Importantes

### Para Grabar Videos de Calidad

1. ✅ **Iluminación** - Luz frontal clara, sin sombras fuertes
2. ✅ **Fondo** - Preferiblemente uniforme (pared blanca/clara)
3. ✅ **Encuadre** - Mano completamente visible en todo momento
4. ✅ **Resolución** - Mínimo 720p, ideal 1080p
5. ✅ **Estabilidad** - Usa trípode o apoya el celular
6. ✅ **Velocidad** - Varía entre lento, normal y rápido
7. ✅ **Amplitud** - Varía tamaño del movimiento
8. ✅ **Posición** - Varía ubicación en el frame
9. ✅ **Pausas** - 1-2 segundos entre señas (importante)
10. ✅ **Repeticiones** - Mínimo 15, ideal 25-30

### Para Mejorar Detección

- Si **detecta muchas falsas señas**: Aumentar `--umbral-movimiento` a 0.08
- Si **no detecta algunas señas**: Reducir `--umbral-movimiento` a 0.03
- Si **mezcla señas consecutivas**: Aumentar `--frames-pausa` a 25
- Si **corta señas largas**: Reducir `--frames-pausa` a 10

---

## 🚀 Ventajas vs Captura en Vivo

| Aspecto           | Captura en Vivo              | Desde Video                     |
| ----------------- | ---------------------------- | ------------------------------- |
| **Velocidad**     | ⚠️ Lenta (1 seña/5 seg)      | ✅ Rápida (20 señas/min)        |
| **Comodidad**     | ⚠️ Esperar cuenta regresiva  | ✅ Grabar todo de una vez       |
| **Calidad**       | ✅ Buena                     | ✅ Excelente (HD)               |
| **Reutilización** | ❌ No                        | ✅ Sí (video guardado)          |
| **Escalabilidad** | ⚠️ Difícil (1 seña a la vez) | ✅ Fácil (múltiples categorías) |
| **Control**       | ✅ Alto                      | ✅ Alto                         |
| **Setup**         | ✅ Simple                    | ✅ Simple                       |

---

## 📝 Estructura de Archivos Resultante

```
traductor_integrado/
├── datos_dinamicos/
│   ├── j/
│   │   └── secuencias_video_20251006_200000.pickle
│   ├── hola/
│   │   └── secuencias_video_20251006_201500.pickle
│   ├── rojo/
│   │   └── secuencias_video_20251006_203000.pickle
│   └── mama/
│       └── secuencias_video_20251006_204500.pickle
│
├── entrenar_desde_video.py  ← Script nuevo
├── entrenar_modelo_dinamico.py
└── recopilar_datos_dinamicos.py
```

---

## 🎯 Próximos Pasos

1. **Grabar videos** de las señas que quieras entrenar
2. **Procesar con el script** para extraer secuencias
3. **Entrenar modelo LSTM** con todas las señas
4. **Integrar en el sistema** (backend + frontend)
5. **¡Disfrutar el traductor completo!** 🎉

---

**Fecha:** 6 de octubre de 2025  
**Versión:** 1.0.0  
**Método:** Segmentación automática con detección de movimiento  
**Compatible con:** Todas las categorías LSC
