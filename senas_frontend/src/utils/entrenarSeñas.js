// 🎯 HERRAMIENTA DE ENTRENAMIENTO MANUAL
// Esta herramienta te permite capturar landmarks de tus propias manos
// para calcular umbrales precisos para cada seña

/**
 * CÓMO USAR:
 *
 * 1. Importa este módulo en TraduccionMejorada.jsx
 * 2. Activa modo "Entrenamiento"
 * 3. Realiza cada seña 10 veces
 * 4. El sistema calculará promedios y umbrales óptimos
 * 5. Exporta los datos como JSON
 */

export class EntrenadorSenas {
  constructor() {
    this.datosEntrenamiento = {};
  }

  // Iniciar captura para una seña específica
  iniciarCaptura(nombreSena) {
    if (!this.datosEntrenamiento[nombreSena]) {
      this.datosEntrenamiento[nombreSena] = {
        muestras: [],
        promedios: null,
        rangos: null,
      };
    }
  }

  // Capturar landmarks de una muestra
  capturarMuestra(nombreSena, landmarks) {
    if (!this.datosEntrenamiento[nombreSena]) {
      console.error(`Seña ${nombreSena} no inicializada`);
      return;
    }

    // Extraer características geométricas
    const caracteristicas = this.extraerCaracteristicas(landmarks);

    this.datosEntrenamiento[nombreSena].muestras.push({
      timestamp: Date.now(),
      landmarks: landmarks,
      caracteristicas: caracteristicas,
    });

    console.log(
      `✅ Capturada muestra ${this.datosEntrenamiento[nombreSena].muestras.length} para ${nombreSena}`
    );
  }

  // Extraer características geométricas importantes
  extraerCaracteristicas(landmarks) {
    const wrist = landmarks[0];

    // Puntas de los dedos
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const ringTip = landmarks[16];
    const pinkyTip = landmarks[20];

    // Bases de los dedos
    const thumbMCP = landmarks[2];
    const indexMCP = landmarks[5];
    const middleMCP = landmarks[9];
    const ringMCP = landmarks[13];
    const pinkyMCP = landmarks[17];

    // Articulaciones medias
    const indexPIP = landmarks[6];
    const middlePIP = landmarks[10];
    const ringPIP = landmarks[14];
    const pinkyPIP = landmarks[18];

    // Calcular distancias clave
    return {
      // Distancias punta-muñeca
      thumbToWrist: this.distancia3D(thumbTip, wrist),
      indexToWrist: this.distancia3D(indexTip, wrist),
      middleToWrist: this.distancia3D(middleTip, wrist),
      ringToWrist: this.distancia3D(ringTip, wrist),
      pinkyToWrist: this.distancia3D(pinkyTip, wrist),

      // Distancias punta-base (para determinar extensión)
      thumbExtension: this.distancia3D(thumbTip, thumbMCP),
      indexExtension: this.distancia3D(indexTip, indexMCP),
      middleExtension: this.distancia3D(middleTip, middleMCP),
      ringExtension: this.distancia3D(ringTip, ringMCP),
      pinkyExtension: this.distancia3D(pinkyTip, pinkyMCP),

      // Ángulos de flexión (usando articulaciones)
      indexAngle: this.calcularAngulo(indexMCP, indexPIP, indexTip),
      middleAngle: this.calcularAngulo(middleMCP, middlePIP, middleTip),
      ringAngle: this.calcularAngulo(ringMCP, ringPIP, ringTip),
      pinkyAngle: this.calcularAngulo(pinkyMCP, pinkyPIP, pinkyTip),

      // Distancias entre dedos
      thumbToIndex: this.distancia3D(thumbTip, indexTip),
      indexToMiddle: this.distancia3D(indexTip, middleTip),
      middleToRing: this.distancia3D(middleTip, ringTip),
      ringToPinky: this.distancia3D(ringTip, pinkyTip),

      // Orientación de la palma (usando vectores)
      palmOrientation: this.calcularOrientacionPalma(landmarks),

      // Área de la mano (convex hull aproximado)
      handArea: this.calcularAreaMano(landmarks),

      // Centro de masa
      centerOfMass: this.calcularCentroMasa(landmarks),
    };
  }

  // Calcular distancia 3D entre dos puntos
  distancia3D(p1, p2) {
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    const dz = (p1.z || 0) - (p2.z || 0);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  // Calcular ángulo entre 3 puntos (en grados)
  calcularAngulo(p1, p2, p3) {
    const v1 = { x: p1.x - p2.x, y: p1.y - p2.y, z: (p1.z || 0) - (p2.z || 0) };
    const v2 = { x: p3.x - p2.x, y: p3.y - p2.y, z: (p3.z || 0) - (p2.z || 0) };

    const dot = v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
    const mag1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y + v1.z * v1.z);
    const mag2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y + v2.z * v2.z);

    const cosAngle = dot / (mag1 * mag2);
    return Math.acos(Math.max(-1, Math.min(1, cosAngle))) * (180 / Math.PI);
  }

  // Calcular orientación de la palma
  calcularOrientacionPalma(landmarks) {
    const wrist = landmarks[0];
    const indexMCP = landmarks[5];
    const pinkyMCP = landmarks[17];

    // Vector normal a la palma
    const v1 = {
      x: indexMCP.x - wrist.x,
      y: indexMCP.y - wrist.y,
      z: (indexMCP.z || 0) - (wrist.z || 0),
    };
    const v2 = {
      x: pinkyMCP.x - wrist.x,
      y: pinkyMCP.y - wrist.y,
      z: (pinkyMCP.z || 0) - (wrist.z || 0),
    };

    // Producto cruz
    const normal = {
      x: v1.y * v2.z - v1.z * v2.y,
      y: v1.z * v2.x - v1.x * v2.z,
      z: v1.x * v2.y - v1.y * v2.x,
    };

    // Normalizar
    const mag = Math.sqrt(
      normal.x * normal.x + normal.y * normal.y + normal.z * normal.z
    );
    return {
      x: normal.x / mag,
      y: normal.y / mag,
      z: normal.z / mag,
    };
  }

  // Calcular área aproximada de la mano
  calcularAreaMano(landmarks) {
    // Usar puntos extremos: pulgar, índice, medio, anular, meñique
    const puntos = [
      landmarks[4], // Pulgar
      landmarks[8], // Índice
      landmarks[12], // Medio
      landmarks[16], // Anular
      landmarks[20], // Meñique
      landmarks[0], // Muñeca
    ];

    // Algoritmo de Shoelace para área de polígono
    let area = 0;
    for (let i = 0; i < puntos.length; i++) {
      const j = (i + 1) % puntos.length;
      area += puntos[i].x * puntos[j].y;
      area -= puntos[j].x * puntos[i].y;
    }
    return Math.abs(area / 2);
  }

  // Calcular centro de masa
  calcularCentroMasa(landmarks) {
    let sumX = 0,
      sumY = 0,
      sumZ = 0;
    landmarks.forEach((p) => {
      sumX += p.x;
      sumY += p.y;
      sumZ += p.z || 0;
    });
    return {
      x: sumX / landmarks.length,
      y: sumY / landmarks.length,
      z: sumZ / landmarks.length,
    };
  }

  // Calcular promedios y rangos de todas las muestras
  calcularEstadisticas(nombreSena) {
    const muestras = this.datosEntrenamiento[nombreSena]?.muestras;

    if (!muestras || muestras.length < 5) {
      console.warn(`⚠️ Se necesitan al menos 5 muestras para ${nombreSena}`);
      return null;
    }

    // Obtener todas las características
    const caracteristicas = muestras.map((m) => m.caracteristicas);
    const keys = Object.keys(caracteristicas[0]);

    const promedios = {};
    const desviaciones = {};
    const rangos = {};

    keys.forEach((key) => {
      // Calcular promedio
      const valores = caracteristicas.map((c) => {
        const val = c[key];
        return typeof val === "object" ? val.x : val; // Para vectores, usar x
      });

      const promedio = valores.reduce((a, b) => a + b, 0) / valores.length;
      promedios[key] = promedio;

      // Calcular desviación estándar
      const varianza =
        valores.reduce((sum, val) => sum + Math.pow(val - promedio, 2), 0) /
        valores.length;
      const desviacion = Math.sqrt(varianza);
      desviaciones[key] = desviacion;

      // Calcular rangos (min, max)
      rangos[key] = {
        min: Math.min(...valores),
        max: Math.max(...valores),
        promedio: promedio,
        desviacion: desviacion,
        umbralInferior: promedio - 2 * desviacion,
        umbralSuperior: promedio + 2 * desviacion,
      };
    });

    this.datosEntrenamiento[nombreSena].promedios = promedios;
    this.datosEntrenamiento[nombreSena].desviaciones = desviaciones;
    this.datosEntrenamiento[nombreSena].rangos = rangos;

    console.log(`✅ Estadísticas calculadas para ${nombreSena}:`, rangos);
    return rangos;
  }

  // Generar función de reconocimiento optimizada
  generarFuncionReconocimiento(nombreSena) {
    const rangos = this.datosEntrenamiento[nombreSena]?.rangos;

    if (!rangos) {
      console.error(`❌ No hay datos para ${nombreSena}`);
      return null;
    }

    // Generar código JavaScript
    const codigo = `
// Función de reconocimiento para: ${nombreSena}
// Generada automáticamente con ${
      this.datosEntrenamiento[nombreSena].muestras.length
    } muestras
function reconocer_${nombreSena}(landmarks) {
  const caracteristicas = extraerCaracteristicas(landmarks);
  let puntuacion = 0;
  let maxPuntuacion = 0;

  // Verificar cada característica
  ${Object.entries(rangos)
    .map(
      ([key, rango]) => `
  // ${key}
  if (caracteristicas.${key} >= ${rango.umbralInferior.toFixed(4)} && 
      caracteristicas.${key} <= ${rango.umbralSuperior.toFixed(4)}) {
    puntuacion += 1;
  }
  maxPuntuacion += 1;
  `
    )
    .join("\n")}

  const confianza = puntuacion / maxPuntuacion;
  return {
    letra: confianza >= 0.7 ? '${nombreSena}' : null,
    confianza: confianza
  };
}
    `;

    return codigo;
  }

  // Exportar datos de entrenamiento
  exportarDatos() {
    const dataStr = JSON.stringify(this.datosEntrenamiento, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `senas_lsc_entrenamiento_${Date.now()}.json`;
    link.click();

    console.log("✅ Datos exportados");
  }

  // Importar datos de entrenamiento previos
  importarDatos(jsonData) {
    try {
      this.datosEntrenamiento = JSON.parse(jsonData);
      console.log("✅ Datos importados:", Object.keys(this.datosEntrenamiento));
    } catch (error) {
      console.error("❌ Error importando datos:", error);
    }
  }

  // Generar reporte completo
  generarReporte() {
    const reporte = {
      fecha: new Date().toISOString(),
      totalSenas: Object.keys(this.datosEntrenamiento).length,
      senas: {},
    };

    Object.entries(this.datosEntrenamiento).forEach(([nombre, datos]) => {
      reporte.senas[nombre] = {
        muestras: datos.muestras.length,
        estadisticas: datos.rangos ? "Calculadas" : "Pendiente",
        calidad:
          datos.muestras.length >= 10
            ? "✅ Buena"
            : datos.muestras.length >= 5
            ? "⚠️ Regular"
            : "❌ Insuficiente",
      };
    });

    console.table(reporte.senas);
    return reporte;
  }
}

// Función helper para comparar una seña nueva con el dataset
export function compararConDataset(caracteristicasNuevas, datosEntrenados) {
  const resultados = [];

  Object.entries(datosEntrenados).forEach(([nombreSena, datos]) => {
    if (!datos.rangos) return;

    let coincidencias = 0;
    let total = 0;

    Object.entries(datos.rangos).forEach(([key, rango]) => {
      total++;
      const valorNuevo = caracteristicasNuevas[key];

      if (typeof valorNuevo === "object") {
        // Para vectores, comparar componente x
        if (
          valorNuevo.x >= rango.umbralInferior &&
          valorNuevo.x <= rango.umbralSuperior
        ) {
          coincidencias++;
        }
      } else {
        // Para escalares
        if (
          valorNuevo >= rango.umbralInferior &&
          valorNuevo <= rango.umbralSuperior
        ) {
          coincidencias++;
        }
      }
    });

    const confianza = coincidencias / total;

    if (confianza >= 0.6) {
      // Umbral mínimo
      resultados.push({
        sena: nombreSena,
        confianza: confianza,
        coincidencias: coincidencias,
        total: total,
      });
    }
  });

  // Ordenar por confianza
  resultados.sort((a, b) => b.confianza - a.confianza);

  return resultados.length > 0 ? resultados[0] : { sena: "?", confianza: 0 };
}
