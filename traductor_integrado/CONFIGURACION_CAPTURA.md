# ⚙️ Configuración de Captura de Señas Dinámicas

## 📊 Configuración Actual

### Parámetros por Defecto

| Parámetro            | Valor         | Resultado           |
| -------------------- | ------------- | ------------------- |
| **FPS**              | 30            | Frames por segundo  |
| **Duración**         | 2.0 segundos  | Tiempo de grabación |
| **Frames/secuencia** | **60 frames** | 30 FPS × 2 segundos |
| **Muestras**         | 100           | Secuencias por seña |

### ✅ Ventajas de 60 frames

1. **Mayor información temporal** - Captura movimientos completos
2. **Mejor detección de patrones** - LSTM tiene más datos para aprender
3. **Movimientos más fluidos** - No se pierden transiciones
4. **Más robusto** - Funciona con señas rápidas y lentas

---

## 🎯 Comandos de Uso

### Configuración Básica (Recomendada)

```bash
# 60 frames por secuencia (30 FPS × 2 segundos)
python recopilar_datos_dinamicos.py --sena j

# Equivalente explícito:
python recopilar_datos_dinamicos.py --sena j --fps 30 --duracion 2.0
```

### Configuraciones Alternativas

#### Movimientos Rápidos (30 frames)

```bash
# Para señas muy rápidas (1 segundo)
python recopilar_datos_dinamicos.py --sena j --duracion 1.0
# Resultado: 30 frames
```

#### Movimientos Lentos (90 frames)

```bash
# Para señas más lentas o complejas (3 segundos)
python recopilar_datos_dinamicos.py --sena ñ --duracion 3.0
# Resultado: 90 frames
```

#### Práctica Rápida (pocas muestras)

```bash
# Solo 20 muestras para pruebas
python recopilar_datos_dinamicos.py --sena z --muestras 20
```

---

## 📏 Comparación de Configuraciones

### Opción 1: Corta (30 frames)

```
FPS: 30 | Duración: 1.0s | Frames: 30
```

- ✅ Captura rápida
- ✅ Menos datos a procesar
- ❌ Puede perder información
- ❌ No apto para movimientos complejos

**Uso:** Señas muy rápidas y simples

### Opción 2: Media - RECOMENDADA (60 frames)

```
FPS: 30 | Duración: 2.0s | Frames: 60
```

- ✅ **Balance perfecto**
- ✅ Captura movimientos completos
- ✅ Suficiente información temporal
- ✅ No excesivamente pesado

**Uso:** Mayoría de señas dinámicas (J, Z, Ñ, etc.)

### Opción 3: Larga (90 frames)

```
FPS: 30 | Duración: 3.0s | Frames: 90
```

- ✅ Máxima información
- ✅ Apto para movimientos muy complejos
- ❌ Archivos más grandes
- ❌ Entrenamiento más lento

**Uso:** Señas muy complejas con múltiples movimientos

---

## 🔍 Detección Automática de FPS

El script detecta automáticamente el FPS real de tu cámara:

```
📊 Configuración:
   • Duración por seña: 2.0 segundos
   • FPS solicitado: 30
   • FPS real detectado: 28.5  👈 Se ajusta automáticamente
   • Frames por seña (ajustado): 57
   • Muestras objetivo: 100
```

**¿Qué significa?**

- Si tu cámara no alcanza 30 FPS, el script lo detecta
- Ajusta automáticamente los frames por secuencia
- Asegura consistencia en todas las capturas

---

## 💾 Tamaño de Datos

### Por Secuencia

```
1 secuencia = 60 frames × 63 landmarks = 3,780 valores
Tamaño: ~30 KB
```

### Por Seña (100 muestras)

```
100 secuencias × 60 frames × 63 landmarks = 378,000 valores
Tamaño: ~3 MB
```

### Proyecto Completo (10 señas)

```
10 señas × 100 secuencias = 1,000 secuencias
Tamaño total: ~30 MB
```

---

## 🎬 Proceso de Captura

### 1. Iniciar Script

```bash
python recopilar_datos_dinamicos.py --sena j
```

### 2. Ver Configuración

```
🎬 CAPTURA DE SEÑA DINÁMICA - 'J'
======================================================================

📊 Configuración:
   • Duración por seña: 2.0 segundos
   • FPS solicitado: 30
   • FPS real detectado: 30.0
   • Frames por seña (ajustado): 60  👈 60 frames por secuencia
   • Muestras objetivo: 100
```

### 3. Capturar

1. Presionar **ESPACIO**
2. Cuenta regresiva: 3... 2... 1...
3. 🔴 **GRABANDO** - Hacer la seña durante 2 segundos
4. Repetir 100 veces

### 4. Progreso en Tiempo Real

```
🔴 GRABANDO: 35/60 frames (58%)
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░

✅ Secuencia 45/100 capturada (60 frames)
```

---

## 🎯 Señas Dinámicas a Capturar

### Letras con Movimiento

```bash
python recopilar_datos_dinamicos.py --sena j  # Movimiento en J
python recopilar_datos_dinamicos.py --sena z  # Zigzag
python recopilar_datos_dinamicos.py --sena ñ  # Ondulación
```

### Números con Movimiento

```bash
python recopilar_datos_dinamicos.py --sena 6
python recopilar_datos_dinamicos.py --sena 7
python recopilar_datos_dinamicos.py --sena 8
python recopilar_datos_dinamicos.py --sena 9
```

---

## 📊 Resultado Final

Al completar 100 secuencias:

```
======================================================================
✅ SECUENCIAS GUARDADAS EXITOSAMENTE
======================================================================
📁 Archivo: datos_dinamicos/j/secuencias_20251006_193000.pickle
📊 Estadísticas:
   • Secuencias capturadas: 100
   • Frames por secuencia: 60
   • Total de frames: 6,000
   • Duración por seña: 2.0 segundos
   • FPS solicitado: 30
   • FPS real detectado: 30.0
   • Shape de datos: (100, 60, 63)

📝 Próximo paso:
   python entrenar_modelo_dinamico.py --sena j
======================================================================
```

---

## 🔧 Solución de Problemas

### Problema: "Muy pocos frames capturados"

**Causa:** FPS real es menor que el solicitado

**Solución:**

```bash
# Reducir FPS objetivo
python recopilar_datos_dinamicos.py --sena j --fps 20

# O aumentar duración
python recopilar_datos_dinamicos.py --sena j --duracion 2.5
```

### Problema: "Movimiento se termina antes de 2 segundos"

**Causa:** Seña muy rápida

**Solución:**

```bash
# Reducir duración a 1 segundo
python recopilar_datos_dinamicos.py --sena j --duracion 1.0
```

### Problema: "Necesito más tiempo para el movimiento"

**Causa:** Seña compleja o lenta

**Solución:**

```bash
# Aumentar duración a 3 segundos
python recopilar_datos_dinamicos.py --sena ñ --duracion 3.0
```

---

## 📝 Recomendaciones Finales

### Para la Mayoría de Señas

✅ Usar configuración por defecto:

```bash
python recopilar_datos_dinamicos.py --sena [letra]
```

- 30 FPS
- 2.0 segundos
- 60 frames
- 100 muestras

### Para Pruebas Rápidas

✅ Reducir muestras:

```bash
python recopilar_datos_dinamicos.py --sena j --muestras 20
```

### Para Señas Especiales

✅ Ajustar duración según necesidad:

```bash
# Rápida (1s)
python recopilar_datos_dinamicos.py --sena j --duracion 1.0

# Normal (2s) - DEFAULT
python recopilar_datos_dinamicos.py --sena j --duracion 2.0

# Lenta (3s)
python recopilar_datos_dinamicos.py --sena j --duracion 3.0
```

---

**Fecha:** 6 de octubre de 2025  
**Versión:** 2.0.0  
**Configuración:** 60 frames (30 FPS × 2s) ✅
