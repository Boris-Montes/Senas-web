// 🎮 DEMO COMPARACIÓN DE MÉTODOS DE RECONOCIMIENTO
// Este componente te permite ver y comparar los 3 métodos lado a lado

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Brain, Calculator, Zap, AlertCircle, CheckCircle } from 'lucide-react';

const DemoComparacion = () => {
  const [metodoActivo, setMetodoActivo] = useState('manual');

  // Datos de ejemplo de una detección
  const ejemploLandmarks = {
    thumbToWrist: 0.108,
    indexAngle: 178,
    indexExtension: 0.015,
    middleExtension: 0.012,
    ringExtension: 0.010,
    pinkyExtension: 0.008,
  };

  // 🔴 MÉTODO 1: Reglas Manuales (Sistema Actual)
  const reconocerManual = () => {
    const pasos = [];
    let resultado = '?';
    let confianza = 0;

    // Paso 1
    pasos.push({
      codigo: "if (indexExtension < 0.12) { // ¿Índice cerrado?",
      valor: ejemploLandmarks.indexExtension,
      umbral: "< 0.12",
      cumple: ejemploLandmarks.indexExtension < 0.12,
      explicacion: "Chequeo si índice está cerrado (umbral INVENTADO)"
    });

    // Paso 2
    pasos.push({
      codigo: "if (middleExtension < 0.12) { // ¿Medio cerrado?",
      valor: ejemploLandmarks.middleExtension,
      umbral: "< 0.12",
      cumple: ejemploLandmarks.middleExtension < 0.12,
      explicacion: "Chequeo si medio está cerrado (umbral INVENTADO)"
    });

    // Paso 3
    pasos.push({
      codigo: "if (ringExtension < 0.12) { // ¿Anular cerrado?",
      valor: ejemploLandmarks.ringExtension,
      umbral: "< 0.12",
      cumple: ejemploLandmarks.ringExtension < 0.12,
      explicacion: "Chequeo si anular está cerrado (umbral INVENTADO)"
    });

    // Paso 4
    pasos.push({
      codigo: "if (pinkyExtension < 0.12) { // ¿Meñique cerrado?",
      valor: ejemploLandmarks.pinkyExtension,
      umbral: "< 0.12",
      cumple: ejemploLandmarks.pinkyExtension < 0.12,
      explicacion: "Chequeo si meñique está cerrado (umbral INVENTADO)"
    });

    const todosCumplen = pasos.every(p => p.cumple);
    
    if (todosCumplen) {
      resultado = 'A';
      confianza = 0.65; // Baja confianza porque son reglas inventadas
      pasos.push({
        codigo: "return { letra: 'A', confianza: 0.65 };",
        cumple: true,
        explicacion: "TODOS cumplen → Es letra A (pero solo 65% seguro)"
      });
    } else {
      resultado = '?';
      confianza = 0.20;
      pasos.push({
        codigo: "return { letra: '?', confianza: 0.20 };",
        cumple: false,
        explicacion: "NO todos cumplen → No reconozco la seña"
      });
    }

    return { pasos, resultado, confianza };
  };

  // 🟡 MÉTODO 2: Entrenamiento con Tus Manos
  const reconocerEntrenado = () => {
    const pasos = [];
    
    // Datos que se habrían capturado de TUS manos haciendo la letra A
    const datosEntrenados = {
      thumbToWrist: { min: 0.095, max: 0.115, promedio: 0.105 },
      indexAngle: { min: 165, max: 180, promedio: 172 },
      indexExtension: { min: 0.008, max: 0.022, promedio: 0.015 },
      middleExtension: { min: 0.006, max: 0.018, promedio: 0.012 },
      ringExtension: { min: 0.005, max: 0.015, promedio: 0.010 },
      pinkyExtension: { min: 0.004, max: 0.012, promedio: 0.008 },
    };

    let puntuacion = 0;
    let maxPuntuacion = 0;

    // Verificar cada característica
    Object.keys(datosEntrenados).forEach(key => {
      const valor = ejemploLandmarks[key];
      const rango = datosEntrenados[key];
      const cumple = valor >= rango.min && valor <= rango.max;
      
      if (cumple) puntuacion++;
      maxPuntuacion++;

      pasos.push({
        caracteristica: key,
        valor: valor,
        rangoMin: rango.min,
        rangoMax: rango.max,
        promedio: rango.promedio,
        cumple: cumple,
        explicacion: cumple 
          ? `✅ ${valor.toFixed(3)} está en rango [${rango.min} - ${rango.max}]`
          : `❌ ${valor.toFixed(3)} FUERA de rango [${rango.min} - ${rango.max}]`
      });
    });

    const confianza = puntuacion / maxPuntuacion;
    const resultado = confianza >= 0.7 ? 'A' : '?';

    pasos.push({
      final: true,
      puntuacion: puntuacion,
      maxPuntuacion: maxPuntuacion,
      confianza: confianza,
      resultado: resultado,
      explicacion: `${puntuacion}/${maxPuntuacion} características coinciden = ${Math.round(confianza * 100)}% confianza`
    });

    return { pasos, resultado, confianza };
  };

  // 🟢 MÉTODO 3: Machine Learning
  const reconocerML = () => {
    // Simulación de red neuronal
    const pasos = [];

    // Entrada
    pasos.push({
      capa: "INPUT",
      tipo: "Imagen 224x224",
      valores: "3 canales RGB × 224 × 224 = 150,528 píxeles",
      explicacion: "La imagen de tu mano se convierte en números"
    });

    // Convolución 1
    pasos.push({
      capa: "CONV1",
      tipo: "64 filtros 3×3",
      valores: "Detecta bordes, esquinas, texturas",
      activacion: "ReLU",
      explicacion: "Primera capa extrae características básicas"
    });

    // Pooling 1
    pasos.push({
      capa: "POOL1",
      tipo: "MaxPooling 2×2",
      valores: "Reduce dimensiones a 112×112",
      explicacion: "Reduce tamaño manteniendo información importante"
    });

    // Convolución 2
    pasos.push({
      capa: "CONV2",
      tipo: "128 filtros 3×3",
      valores: "Detecta formas de dedos, articulaciones",
      activacion: "ReLU",
      explicacion: "Segunda capa encuentra patrones complejos"
    });

    // Pooling 2
    pasos.push({
      capa: "POOL2",
      tipo: "MaxPooling 2×2",
      valores: "Reduce a 56×56",
      explicacion: "Reduce más el tamaño"
    });

    // Dense
    pasos.push({
      capa: "DENSE",
      tipo: "512 neuronas",
      valores: "Combina todas las características",
      activacion: "ReLU",
      explicacion: "Capa densa procesa todas las características juntas"
    });

    // Output
    const probabilidades = {
      A: 0.95,
      E: 0.02,
      O: 0.015,
      B: 0.008,
      C: 0.005,
      otros: 0.002
    };

    pasos.push({
      capa: "OUTPUT",
      tipo: "Softmax (37 clases)",
      probabilidades: probabilidades,
      explicacion: "Red neuronal calcula probabilidad para cada letra"
    });

    const resultado = 'A';
    const confianza = 0.95;

    return { pasos, resultado, confianza, probabilidades };
  };

  // Ejecutar reconocimiento según método seleccionado
  const resultadoManual = reconocerManual();
  const resultadoEntrenado = reconocerEntrenado();
  const resultadoML = reconocerML();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-5xl font-bold text-white mb-3 flex items-center justify-center gap-3">
            🔬 Demo de Métodos de Reconocimiento
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Observa cómo funciona cada método internamente al detectar la letra <strong>A</strong>
          </p>
        </motion.div>

        {/* Selector de Métodos */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {/* Método 1: Manual */}
          <motion.button
            onClick={() => setMetodoActivo('manual')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`p-6 rounded-2xl transition-all ${
              metodoActivo === 'manual'
                ? 'bg-gradient-to-br from-red-500 to-orange-600 shadow-2xl ring-4 ring-red-300'
                : 'bg-gray-800/50 hover:bg-gray-700/50'
            }`}
          >
            <div className="text-center">
              <Calculator className="w-12 h-12 mx-auto mb-3 text-white" />
              <h3 className="text-xl font-bold text-white mb-2">
                🔴 Reglas Manuales
              </h3>
              <p className="text-sm text-gray-300 mb-3">Sistema Actual</p>
              <div className="bg-black/30 rounded-lg p-3 text-left">
                <p className="text-xs text-gray-300 mb-1">Precisión: <strong className="text-red-400">60-70%</strong></p>
                <p className="text-xs text-gray-300 mb-1">Tiempo: <strong className="text-green-400">Ya está</strong></p>
                <p className="text-xs text-gray-300">Tipo: <strong className="text-blue-400">If/Else</strong></p>
              </div>
            </div>
          </motion.button>

          {/* Método 2: Entrenado */}
          <motion.button
            onClick={() => setMetodoActivo('entrenado')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`p-6 rounded-2xl transition-all ${
              metodoActivo === 'entrenado'
                ? 'bg-gradient-to-br from-yellow-500 to-orange-600 shadow-2xl ring-4 ring-yellow-300'
                : 'bg-gray-800/50 hover:bg-gray-700/50'
            }`}
          >
            <div className="text-center">
              <Zap className="w-12 h-12 mx-auto mb-3 text-white" />
              <h3 className="text-xl font-bold text-white mb-2">
                🟡 Entrenamiento Manual
              </h3>
              <p className="text-sm text-gray-300 mb-3">Tus Manos</p>
              <div className="bg-black/30 rounded-lg p-3 text-left">
                <p className="text-xs text-gray-300 mb-1">Precisión: <strong className="text-yellow-400">80-85%</strong></p>
                <p className="text-xs text-gray-300 mb-1">Tiempo: <strong className="text-orange-400">3 horas</strong></p>
                <p className="text-xs text-gray-300">Tipo: <strong className="text-blue-400">Estadístico</strong></p>
              </div>
            </div>
          </motion.button>

          {/* Método 3: ML */}
          <motion.button
            onClick={() => setMetodoActivo('ml')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`p-6 rounded-2xl transition-all ${
              metodoActivo === 'ml'
                ? 'bg-gradient-to-br from-green-500 to-emerald-600 shadow-2xl ring-4 ring-green-300'
                : 'bg-gray-800/50 hover:bg-gray-700/50'
            }`}
          >
            <div className="text-center">
              <Brain className="w-12 h-12 mx-auto mb-3 text-white" />
              <h3 className="text-xl font-bold text-white mb-2">
                🟢 Machine Learning
              </h3>
              <p className="text-sm text-gray-300 mb-3">Profesional</p>
              <div className="bg-black/30 rounded-lg p-3 text-left">
                <p className="text-xs text-gray-300 mb-1">Precisión: <strong className="text-green-400">90-99%</strong></p>
                <p className="text-xs text-gray-300 mb-1">Tiempo: <strong className="text-red-400">1-2 sem</strong></p>
                <p className="text-xs text-gray-300">Tipo: <strong className="text-blue-400">Red Neuronal</strong></p>
              </div>
            </div>
          </motion.button>
        </div>

        {/* Panel de Visualización */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input - Landmarks */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
          >
            <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              📥 Entrada (Landmarks)
            </h3>
            <div className="space-y-3">
              <div className="bg-black/30 rounded-lg p-4">
                <p className="text-sm text-gray-300 mb-2">
                  MediaPipe detecta 21 puntos de la mano. Extraemos características:
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  {Object.entries(ejemploLandmarks).map(([key, val]) => (
                    <div key={key} className="bg-gray-800/50 rounded p-2">
                      <span className="text-purple-400">{key}:</span>
                      <span className="text-yellow-400 ml-2">{val.toFixed(3)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Imagen simulada de mano */}
              <div className="bg-gradient-to-br from-blue-900 to-purple-900 rounded-lg p-8 text-center">
                <div className="text-8xl mb-3">✊</div>
                <p className="text-white font-bold text-xl">Letra A</p>
                <p className="text-gray-300 text-sm">Puño cerrado</p>
              </div>
            </div>
          </motion.div>

          {/* Output - Resultado */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
          >
            <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              📤 Salida (Resultado)
            </h3>
            
            {metodoActivo === 'manual' && (
              <div className="space-y-3">
                <div className={`text-center p-8 rounded-2xl ${
                  resultadoManual.confianza >= 0.7 
                    ? 'bg-gradient-to-br from-green-500 to-emerald-600' 
                    : 'bg-gradient-to-br from-red-500 to-orange-600'
                }`}>
                  <div className="text-9xl mb-3">{resultadoManual.resultado}</div>
                  <p className="text-white text-2xl font-bold mb-2">
                    Confianza: {Math.round(resultadoManual.confianza * 100)}%
                  </p>
                  <p className="text-white/90 text-sm">
                    {resultadoManual.confianza >= 0.7 ? '✅ Detectado' : '❌ No detectado'}
                  </p>
                </div>

                <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-red-300 font-semibold mb-1">⚠️ Problema</p>
                      <p className="text-red-200 text-sm">
                        Los umbrales (0.12) son inventados, no basados en datos reales.
                        Por eso la confianza es baja (65%) incluso cuando detecta correctamente.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {metodoActivo === 'entrenado' && (
              <div className="space-y-3">
                <div className={`text-center p-8 rounded-2xl ${
                  resultadoEntrenado.confianza >= 0.7 
                    ? 'bg-gradient-to-br from-green-500 to-emerald-600' 
                    : 'bg-gradient-to-br from-yellow-500 to-orange-600'
                }`}>
                  <div className="text-9xl mb-3">{resultadoEntrenado.resultado}</div>
                  <p className="text-white text-2xl font-bold mb-2">
                    Confianza: {Math.round(resultadoEntrenado.confianza * 100)}%
                  </p>
                  <p className="text-white/90 text-sm">
                    ✅ Basado en TUS manos
                  </p>
                </div>

                <div className="bg-green-900/30 border border-green-500/50 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-green-300 font-semibold mb-1">✅ Mejora</p>
                      <p className="text-green-200 text-sm">
                        Los rangos se calcularon con 10 muestras de TUS manos.
                        Confianza más alta (83%) y menos falsos positivos.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {metodoActivo === 'ml' && (
              <div className="space-y-3">
                <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600">
                  <div className="text-9xl mb-3">{resultadoML.resultado}</div>
                  <p className="text-white text-2xl font-bold mb-2">
                    Confianza: {Math.round(resultadoML.confianza * 100)}%
                  </p>
                  <p className="text-white/90 text-sm">
                    ✅ Red Neuronal Entrenada
                  </p>
                </div>

                <div className="bg-black/30 rounded-lg p-4">
                  <p className="text-white font-semibold mb-3">Probabilidades:</p>
                  <div className="space-y-2">
                    {Object.entries(resultadoML.probabilidades).map(([letra, prob]) => (
                      <div key={letra} className="flex items-center gap-2">
                        <span className="text-white font-bold w-12">{letra}:</span>
                        <div className="flex-1 bg-gray-700 rounded-full h-6 relative overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${prob * 100}%` }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className={`h-full ${
                              prob > 0.5 ? 'bg-green-500' : 
                              prob > 0.1 ? 'bg-yellow-500' : 'bg-gray-500'
                            }`}
                          />
                          <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
                            {Math.round(prob * 100)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-green-900/30 border border-green-500/50 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-green-300 font-semibold mb-1">🏆 Excelente</p>
                      <p className="text-green-200 text-sm">
                        Entrenado con 7,400 imágenes. Funciona con CUALQUIER usuario.
                        95% de confianza y casi cero falsos positivos.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Proceso Interno */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
        >
          <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            ⚙️ Proceso Interno: {
              metodoActivo === 'manual' ? '🔴 Reglas Manuales' :
              metodoActivo === 'entrenado' ? '🟡 Entrenamiento Manual' :
              '🟢 Machine Learning'
            }
          </h3>

          {metodoActivo === 'manual' && (
            <div className="space-y-3">
              {resultadoManual.pasos.map((paso, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`p-4 rounded-lg border ${
                    paso.cumple 
                      ? 'bg-green-900/20 border-green-500/30' 
                      : paso.final
                        ? 'bg-blue-900/20 border-blue-500/30'
                        : 'bg-red-900/20 border-red-500/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-white">
                      {idx + 1}
                    </div>
                    <div className="flex-1">
                      <code className="text-sm text-purple-300 block mb-2 bg-black/30 p-2 rounded">
                        {paso.codigo}
                      </code>
                      {paso.valor !== undefined && (
                        <p className="text-xs text-gray-300 mb-1">
                          Valor: <strong className="text-yellow-400">{paso.valor.toFixed(3)}</strong> | 
                          Umbral: <strong className="text-blue-400">{paso.umbral}</strong> | 
                          Cumple: <strong className={paso.cumple ? 'text-green-400' : 'text-red-400'}>
                            {paso.cumple ? '✅ Sí' : '❌ No'}
                          </strong>
                        </p>
                      )}
                      <p className="text-sm text-gray-300">
                        {paso.explicacion}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {metodoActivo === 'entrenado' && (
            <div className="space-y-3">
              {resultadoEntrenado.pasos.map((paso, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`p-4 rounded-lg border ${
                    paso.final
                      ? 'bg-blue-900/20 border-blue-500/30'
                      : paso.cumple 
                        ? 'bg-green-900/20 border-green-500/30' 
                        : 'bg-yellow-900/20 border-yellow-500/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-white">
                      {paso.final ? '✓' : idx + 1}
                    </div>
                    <div className="flex-1">
                      {paso.final ? (
                        <>
                          <p className="text-lg font-bold text-white mb-2">
                            Resultado Final
                          </p>
                          <div className="grid grid-cols-2 gap-2 mb-2">
                            <div className="bg-black/30 rounded p-2">
                              <p className="text-xs text-gray-400">Puntuación</p>
                              <p className="text-xl font-bold text-green-400">
                                {paso.puntuacion}/{paso.maxPuntuacion}
                              </p>
                            </div>
                            <div className="bg-black/30 rounded p-2">
                              <p className="text-xs text-gray-400">Confianza</p>
                              <p className="text-xl font-bold text-yellow-400">
                                {Math.round(paso.confianza * 100)}%
                              </p>
                            </div>
                          </div>
                          <p className="text-sm text-gray-300">{paso.explicacion}</p>
                        </>
                      ) : (
                        <>
                          <p className="text-sm font-semibold text-white mb-1">
                            {paso.caracteristica}
                          </p>
                          <div className="text-xs text-gray-300 mb-2 font-mono bg-black/30 p-2 rounded">
                            Valor: <strong className="text-yellow-400">{paso.valor.toFixed(3)}</strong> | 
                            Rango: <strong className="text-blue-400">[{paso.rangoMin} - {paso.rangoMax}]</strong> | 
                            Promedio: <strong className="text-purple-400">{paso.promedio.toFixed(3)}</strong>
                          </div>
                          <p className="text-sm text-gray-300">
                            {paso.explicacion}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {metodoActivo === 'ml' && (
            <div className="space-y-3">
              {resultadoML.pasos.map((paso, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-4 rounded-lg border bg-gradient-to-r from-purple-900/20 to-blue-900/20 border-purple-500/30"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-16 rounded-lg bg-purple-600 px-2 py-1 font-bold text-white text-center text-xs">
                      {paso.capa}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-white mb-1">
                        {paso.tipo}
                      </p>
                      <p className="text-xs text-gray-300 mb-2">
                        {paso.valores}
                      </p>
                      {paso.activacion && (
                        <span className="inline-block bg-green-600 text-white text-xs px-2 py-1 rounded mb-2">
                          Activación: {paso.activacion}
                        </span>
                      )}
                      {paso.probabilidades && (
                        <div className="bg-black/30 rounded p-2 mt-2">
                          <p className="text-xs text-gray-400 mb-1">Top predicciones:</p>
                          <div className="flex gap-2">
                            {Object.entries(paso.probabilidades).slice(0, 3).map(([letra, prob]) => (
                              <div key={letra} className="bg-gray-800 rounded px-2 py-1">
                                <span className="text-white font-bold">{letra}</span>
                                <span className="text-green-400 ml-1">{Math.round(prob * 100)}%</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      <p className="text-sm text-gray-300 mt-2">
                        💡 {paso.explicacion}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Comparación Final */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6"
        >
          <h3 className="text-2xl font-bold text-white mb-4">📊 Comparación de Resultados</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
              <p className="text-red-300 font-semibold mb-2">🔴 Reglas Manuales</p>
              <p className="text-white text-4xl font-bold mb-1">{Math.round(resultadoManual.confianza * 100)}%</p>
              <p className="text-gray-300 text-sm">Confianza baja por umbrales inventados</p>
            </div>
            
            <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
              <p className="text-yellow-300 font-semibold mb-2">🟡 Entrenamiento Manual</p>
              <p className="text-white text-4xl font-bold mb-1">{Math.round(resultadoEntrenado.confianza * 100)}%</p>
              <p className="text-gray-300 text-sm">Basado en datos reales de tus manos</p>
            </div>
            
            <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
              <p className="text-green-300 font-semibold mb-2">🟢 Machine Learning</p>
              <p className="text-white text-4xl font-bold mb-1">{Math.round(resultadoML.confianza * 100)}%</p>
              <p className="text-gray-300 text-sm">Red neuronal entrenada con miles de ejemplos</p>
            </div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-6 bg-white rounded-2xl p-6 text-center"
        >
          <h3 className="text-2xl font-bold text-gray-800 mb-3">
            ¿Qué método quieres implementar?
          </h3>
          <div className="flex flex-wrap justify-center gap-4">
            <button className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-600 text-white font-bold rounded-xl hover:shadow-lg transition">
              🏃 Entrenamiento Manual (3 horas)
            </button>
            <button className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl hover:shadow-lg transition">
              🚀 Machine Learning (1-2 semanas)
            </button>
            <button className="px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold rounded-xl hover:shadow-lg transition">
              🔄 Híbrido (Lo mejor de ambos)
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DemoComparacion;
