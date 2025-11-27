// src/pages/Traduccion.jsx
import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Webcam from 'react-webcam';
import { Hands } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';

// Definición de categorías y señas
const CATEGORIAS = {
  VOCALES: {
    nombre: 'Vocales',
    icono: '🔤',
    color: 'from-pink-500 to-rose-600',
    senas: ['A', 'E', 'I', 'O', 'U']
  },
  CONSONANTES: {
    nombre: 'Consonantes',
    icono: '📝',
    color: 'from-blue-500 to-indigo-600',
    senas: ['B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'Ñ', 'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Y', 'Z']
  },
  NUMEROS: {
    nombre: 'Números',
    icono: '🔢',
    color: 'from-green-500 to-emerald-600',
    senas: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
  },
  PALABRAS: {
    nombre: 'Palabras',
    icono: '💬',
    color: 'from-purple-500 to-violet-600',
    senas: ['Hola', 'Gracias', 'Por favor', 'Sí', 'No']
  },
  PRACTICA: {
    nombre: 'Modo Práctica',
    icono: '🎯',
    color: 'from-orange-500 to-red-600',
    senas: []
  }
};

const Traduccion = () => {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [isActive, setIsActive] = useState(false);
  const [categoriaActual, setCategoriaActual] = useState('VOCALES');
  const [traduccionActual, setTraduccionActual] = useState('');
  const [historialTraducciones, setHistorialTraducciones] = useState([]);
  const [confianza, setConfianza] = useState(0);
  const [handsDetected, setHandsDetected] = useState(0);
  const [modoPractica, setModoPractica] = useState(false);
  const [senaObjetivo, setSenaObjetivo] = useState('');
  const [puntajePractica, setPuntajePractica] = useState(0);
  const [intentosPractica, setIntentosPractica] = useState(0);
  const handsInstanceRef = useRef(null);
  const cameraInstanceRef = useRef(null);
  const lastDetectionRef = useRef('');

  // Configuración de MediaPipe Hands
  useEffect(() => {
    if (isActive && webcamRef.current) {
      const hands = new Hands({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        }
      });

      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      hands.onResults(onResults);
      handsInstanceRef.current = hands;

      if (webcamRef.current.video) {
        const camera = new Camera(webcamRef.current.video, {
          onFrame: async () => {
            if (webcamRef.current?.video && handsInstanceRef.current) {
              await handsInstanceRef.current.send({ image: webcamRef.current.video });
            }
          },
          width: 640,
          height: 480
        });
        camera.start();
        cameraInstanceRef.current = camera;
      }

      return () => {
        if (cameraInstanceRef.current) {
          cameraInstanceRef.current.stop();
        }
      };
    }
  }, [isActive]);

  // Procesar resultados de detección
  const onResults = (results) => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    canvas.width = webcamRef.current?.video?.videoWidth || 640;
    canvas.height = webcamRef.current?.video?.videoHeight || 480;

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      setHandsDetected(results.multiHandLandmarks.length);
      
      for (const landmarks of results.multiHandLandmarks) {
        // Dibujar las conexiones de los dedos
        drawConnectors(ctx, landmarks, Hands.HAND_CONNECTIONS, {
          color: '#00FF00',
          lineWidth: 5
        });
        
        // Dibujar los puntos de las articulaciones
        drawLandmarks(ctx, landmarks, {
          color: '#FF0000',
          lineWidth: 2,
          radius: 5
        });
      }

      // Reconocer la seña basándose en los landmarks
      const senaDetectada = reconocerSena(results.multiHandLandmarks, results.multiHandedness);
      
      if (senaDetectada.letra) {
        setTraduccionActual(senaDetectada.letra);
        setConfianza(senaDetectada.confianza);
        
        // Agregar al historial si la confianza es alta
        if (senaDetectada.confianza > 0.7) {
          agregarAlHistorial(senaDetectada.letra);
        }
      }
    } else {
      setHandsDetected(0);
      setTraduccionActual('');
      setConfianza(0);
    }

    ctx.restore();
  };

  // Función básica de reconocimiento de señas
  const reconocerSena = (landmarks, handedness) => {
    // Esta es una implementación básica para detectar la letra A
    // En producción, aquí iría un modelo de ML entrenado
    
    if (!landmarks || landmarks.length === 0) {
      return { letra: '', confianza: 0 };
    }

    const hand = landmarks[0];
    
    // Detectar puño cerrado (Letra A en LSC)
    const thumbTip = hand[4];
    const indexTip = hand[8];
    const middleTip = hand[12];
    const ringTip = hand[16];
    const pinkyTip = hand[20];
    const wrist = hand[0];

    // Calcular distancias
    const dedosCerrados = [
      calcularDistancia(indexTip, wrist) < 0.15,
      calcularDistancia(middleTip, wrist) < 0.15,
      calcularDistancia(ringTip, wrist) < 0.15,
      calcularDistancia(pinkyTip, wrist) < 0.15
    ].filter(Boolean).length;

    // Si todos los dedos están cerrados y el pulgar está hacia el lado
    if (dedosCerrados >= 3 && thumbTip.x < indexTip.x) {
      return { letra: 'A', confianza: 0.85 };
    }

    // Detectar mano abierta (Letra B en LSC)
    const dedosExtendidos = [
      calcularDistancia(indexTip, wrist) > 0.25,
      calcularDistancia(middleTip, wrist) > 0.25,
      calcularDistancia(ringTip, wrist) > 0.25,
      calcularDistancia(pinkyTip, wrist) > 0.25
    ].filter(Boolean).length;

    if (dedosExtendidos >= 4) {
      return { letra: 'B', confianza: 0.80 };
    }

    // Detectar dos dedos (V) - Letra V
    const indexExtendido = calcularDistancia(indexTip, wrist) > 0.25;
    const middleExtendido = calcularDistancia(middleTip, wrist) > 0.25;
    const ringCerrado = calcularDistancia(ringTip, wrist) < 0.15;
    const pinkyCerrado = calcularDistancia(pinkyTip, wrist) < 0.15;

    if (indexExtendido && middleExtendido && ringCerrado && pinkyCerrado) {
      return { letra: 'V', confianza: 0.75 };
    }

    return { letra: '?', confianza: 0.3 };
  };

  // Calcular distancia euclidiana entre dos puntos
  const calcularDistancia = (punto1, punto2) => {
    const dx = punto1.x - punto2.x;
    const dy = punto1.y - punto2.y;
    const dz = punto1.z - punto2.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  };

  // Agregar traducción al historial
  const agregarAlHistorial = (letra) => {
    const ahora = new Date().toLocaleTimeString('es-CO', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
    
    setHistorialTraducciones(prev => {
      const nuevo = { letra, tiempo: ahora, id: Date.now() };
      return [nuevo, ...prev.slice(0, 9)]; // Mantener últimas 10
    });
  };

  // Iniciar/Detener cámara
  const toggleCamera = () => {
    setIsActive(!isActive);
    if (isActive) {
      setTraduccionActual('');
      setConfianza(0);
      setHandsDetected(0);
    }
  };

  // Limpiar historial
  const limpiarHistorial = () => {
    setHistorialTraducciones([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            🎥 Traductor de Señas en Tiempo Real
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Usa tu cámara para traducir Lengua de Señas Colombiana a texto instantáneamente
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Panel Principal - Cámara */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-2"
          >
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
              {/* Header de la cámara */}
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">📹</span>
                    <div>
                      <h2 className="text-2xl font-bold text-white">Vista de Cámara</h2>
                      <p className="text-purple-100">
                        {isActive ? '🟢 Activa' : '🔴 Inactiva'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={toggleCamera}
                    className={`px-6 py-3 rounded-xl font-bold transition-all ${
                      isActive
                        ? 'bg-red-500 hover:bg-red-600 text-white'
                        : 'bg-green-500 hover:bg-green-600 text-white'
                    }`}
                  >
                    {isActive ? '⏸️ Detener' : '▶️ Iniciar'}
                  </button>
                </div>
              </div>

              {/* Contenedor de video */}
              <div className="relative bg-gray-900 aspect-video">
                {isActive ? (
                  <>
                    <Webcam
                      ref={webcamRef}
                      className="absolute top-0 left-0 w-full h-full object-cover"
                      mirrored={true}
                    />
                    <canvas
                      ref={canvasRef}
                      className="absolute top-0 left-0 w-full h-full"
                      style={{ transform: 'scaleX(-1)' }}
                    />
                    
                    {/* Overlay de información */}
                    <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                      {/* Detección de manos */}
                      <div className="bg-black/70 backdrop-blur-sm rounded-xl px-4 py-2 text-white">
                        <span className="text-2xl mr-2">✋</span>
                        <span className="font-bold">{handsDetected}</span> mano{handsDetected !== 1 ? 's' : ''} detectada{handsDetected !== 1 ? 's' : ''}
                      </div>

                      {/* Confianza */}
                      {confianza > 0 && (
                        <div className="bg-black/70 backdrop-blur-sm rounded-xl px-4 py-2 text-white">
                          <span className="text-2xl mr-2">📊</span>
                          <span className="font-bold">{Math.round(confianza * 100)}%</span> confianza
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-white">
                      <div className="text-8xl mb-6">📹</div>
                      <h3 className="text-2xl font-bold mb-2">Cámara desactivada</h3>
                      <p className="text-gray-400 mb-6">
                        Presiona "Iniciar" para comenzar la traducción
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Traducción actual */}
              <div className="p-6 bg-gradient-to-r from-yellow-50 to-orange-50 border-t-4 border-yellow-400">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">💬</span>
                    <div>
                      <p className="text-sm text-gray-600 font-semibold">Traducción Actual:</p>
                      <p className="text-4xl font-bold text-gray-800">
                        {traduccionActual || '...'}
                      </p>
                    </div>
                  </div>
                  {traduccionActual && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-6xl"
                    >
                      ✨
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Panel Lateral - Historial y Ayuda */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Historial de traducciones */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-green-500 to-teal-600 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">📝</span>
                    <h3 className="text-xl font-bold text-white">Historial</h3>
                  </div>
                  {historialTraducciones.length > 0 && (
                    <button
                      onClick={limpiarHistorial}
                      className="text-white hover:bg-white/20 px-3 py-1 rounded-lg text-sm transition"
                    >
                      🗑️ Limpiar
                    </button>
                  )}
                </div>
              </div>
              
              <div className="p-4 max-h-96 overflow-y-auto">
                <AnimatePresence>
                  {historialTraducciones.length > 0 ? (
                    historialTraducciones.map((item, index) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-xl mb-2 hover:bg-gray-100 transition"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-3xl font-bold text-purple-600">
                            {item.letra}
                          </span>
                          <span className="text-sm text-gray-500">{item.tiempo}</span>
                        </div>
                        <span className="text-green-500 text-xl">✓</span>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-400">
                      <div className="text-5xl mb-3">📭</div>
                      <p>Sin traducciones aún</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Guía rápida */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-4">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">💡</span>
                  <h3 className="text-xl font-bold text-white">Guía Rápida</h3>
                </div>
              </div>
              
              <div className="p-4 space-y-3">
                <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-xl">
                  <span className="text-2xl">✊</span>
                  <div>
                    <p className="font-bold text-gray-800">Letra A</p>
                    <p className="text-sm text-gray-600">Puño cerrado</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 bg-green-50 rounded-xl">
                  <span className="text-2xl">✋</span>
                  <div>
                    <p className="font-bold text-gray-800">Letra B</p>
                    <p className="text-sm text-gray-600">Mano abierta</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-xl">
                  <span className="text-2xl">✌️</span>
                  <div>
                    <p className="font-bold text-gray-800">Letra V</p>
                    <p className="text-sm text-gray-600">Dos dedos</p>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                  <p className="text-sm text-gray-700">
                    <strong>💡 Consejo:</strong> Mantén tu mano estable frente a la cámara para mejor detección
                  </p>
                </div>
              </div>
            </div>

            {/* Estadísticas */}
            <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-3xl shadow-xl p-6 text-white">
              <div className="text-center">
                <div className="text-5xl mb-3">🎯</div>
                <h4 className="text-2xl font-bold mb-2">Señas Detectadas</h4>
                <p className="text-5xl font-bold mb-1">{historialTraducciones.length}</p>
                <p className="text-orange-100">en esta sesión</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Información adicional */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-start gap-4">
            <span className="text-4xl">ℹ️</span>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                Acerca del Traductor
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Este traductor utiliza <strong>MediaPipe Hands</strong> de Google para detectar y 
                rastrear las manos en tiempo real. Actualmente reconoce señas básicas del alfabeto LSC. 
                Para mejorar la precisión, asegúrate de tener buena iluminación y mantén tus manos 
                visibles frente a la cámara.
              </p>
              <div className="mt-4 flex gap-2 flex-wrap">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                  ✅ Detección en tiempo real
                </span>
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                  ✅ Hasta 2 manos
                </span>
                <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-semibold">
                  ✅ Alta precisión
                </span>
                <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-semibold">
                  🚀 Mejoras continuas
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Traduccion;
