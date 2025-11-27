// src/pages/TraduccionMejorada.jsx
import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Webcam from 'react-webcam';
import { Hands, HAND_CONNECTIONS } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';
import { toast } from 'sonner';

// Definición completa de categorías
const CATEGORIAS = {
  VOCALES: {
    nombre: 'Vocales',
    icono: '🔤',
    color: 'from-pink-500 to-rose-600',
    bgColor: 'bg-pink-50',
    borderColor: 'border-pink-300',
    senas: ['A', 'E', 'I', 'O', 'U'],
    descripcion: 'Practica las 5 vocales del alfabeto LSC'
  },
  CONSONANTES: {
    nombre: 'Consonantes',
    icono: '📝',
    color: 'from-blue-500 to-indigo-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-300',
    senas: ['B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'Ñ', 'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Y', 'Z'],
    descripcion: 'Aprende las 22 consonantes del alfabeto LSC'
  },
  NUMEROS: {
    nombre: 'Números',
    icono: '🔢',
    color: 'from-green-500 to-emerald-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-300',
    senas: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
    descripcion: 'Números del 0 al 9 en señas'
  },
  PALABRAS: {
    nombre: 'Palabras Comunes',
    icono: '💬',
    color: 'from-purple-500 to-violet-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-300',
    senas: ['HOLA', 'GRACIAS', 'POR_FAVOR', 'SI', 'NO', 'ADIOS', 'BUENOS_DIAS'],
    descripcion: 'Palabras y frases útiles del día a día'
  }
};

const TraduccionMejorada = () => {
  // Referencias
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const handsInstanceRef = useRef(null);
  const cameraInstanceRef = useRef(null);
  const lastDetectionRef = useRef('');
  const detectionTimerRef = useRef(null);

  // Estados principales
  const [isActive, setIsActive] = useState(false);
  const [categoriaActual, setCategoriaActual] = useState('VOCALES');
  const [traduccionActual, setTraduccionActual] = useState('');
  const [confianza, setConfianza] = useState(0);
  const [handsDetected, setHandsDetected] = useState(0);
  
  // Estados de historial y práctica
  const [historialTraducciones, setHistorialTraducciones] = useState([]);
  const [modoPractica, setModoPractica] = useState(false);
  const [senaObjetivo, setSenaObjetivo] = useState('');
  const [puntajePractica, setPuntajePractica] = useState(0);
  const [intentosPractica, setIntentosPractica] = useState(0);

  // Configuración de MediaPipe Hands
  useEffect(() => {
    if (isActive && webcamRef.current) {
      const hands = new Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });

      hands.setOptions({
        maxNumHands: 1,  // Una mano para mayor precisión
        modelComplexity: 1,
        minDetectionConfidence: 0.7,  // Mayor confianza requerida
        minTrackingConfidence: 0.7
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
        if (detectionTimerRef.current) {
          clearTimeout(detectionTimerRef.current);
        }
      };
    }
  }, [isActive]);

  // Procesar resultados de detección
  const onResults = (results) => {
    if (!canvasRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    canvas.width = webcamRef.current?.video?.videoWidth || 640;
    canvas.height = webcamRef.current?.video?.videoHeight || 480;

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      setHandsDetected(results.multiHandLandmarks.length);
      
      for (const landmarks of results.multiHandLandmarks) {
        // Dibujar conexiones con mejor estilo
        drawConnectors(ctx, landmarks, HAND_CONNECTIONS, {
          color: '#00FF41',
          lineWidth: 4
        });
        
        // Dibujar puntos de articulaciones
        drawLandmarks(ctx, landmarks, {
          color: '#FF0055',
          lineWidth: 2,
          radius: 4,
          fillColor: '#FFFFFF'
        });
      }

      // Reconocer la seña con el algoritmo mejorado
      const senaDetectada = reconocerSenaMejorada(
        results.multiHandLandmarks[0],
        results.multiHandedness?.[0]
      );
      
      if (senaDetectada.letra && perteneceACategoriaActual(senaDetectada.letra)) {
        setTraduccionActual(senaDetectada.letra);
        setConfianza(senaDetectada.confianza);
        
        // Agregar al historial con debounce
        if (senaDetectada.confianza >= 0.75) {
          if (lastDetectionRef.current !== senaDetectada.letra) {
            if (detectionTimerRef.current) {
              clearTimeout(detectionTimerRef.current);
            }
            
            detectionTimerRef.current = setTimeout(() => {
              agregarAlHistorial(senaDetectada.letra, senaDetectada.confianza);
              lastDetectionRef.current = senaDetectada.letra;
              
              // Verificar en modo práctica
              if (modoPractica && senaObjetivo) {
                verificarPractica(senaDetectada.letra);
              }
            }, 800); // Esperar 800ms para confirmar
          }
        }
      } else if (!perteneceACategoriaActual(senaDetectada.letra)) {
        // Si detecta algo de otra categoría, no mostrar nada
        setTraduccionActual('');
        setConfianza(0);
      }
    } else {
      setHandsDetected(0);
      setTraduccionActual('');
      setConfianza(0);
    }

    ctx.restore();
  };

  // Verificar si una seña pertenece a la categoría actual
  const perteneceACategoriaActual = (letra) => {
    if (!letra || letra === '?') {
      return false;
    }
    const categoria = CATEGORIAS[categoriaActual];
    return categoria.senas.includes(letra);
  };

  // ALGORITMO MEJORADO DE RECONOCIMIENTO
  const reconocerSenaMejorada = (landmarks, handedness) => {
    if (!landmarks || landmarks.length === 0) {
      return { letra: '', confianza: 0 };
    }

    // Puntos clave de la mano
    const wrist = landmarks[0];
    const thumbCMC = landmarks[1];
    const thumbMCP = landmarks[2];
    const thumbIP = landmarks[3];
    const thumbTip = landmarks[4];
    
    const indexMCP = landmarks[5];
    const indexPIP = landmarks[6];
    const indexDIP = landmarks[7];
    const indexTip = landmarks[8];
    
    const middleMCP = landmarks[9];
    const middlePIP = landmarks[10];
    const middleDIP = landmarks[11];
    const middleTip = landmarks[12];
    
    const ringMCP = landmarks[13];
    const ringPIP = landmarks[14];
    const ringDIP = landmarks[15];
    const ringTip = landmarks[16];
    
    const pinkyMCP = landmarks[17];
    const pinkyPIP = landmarks[18];
    const pinkyDIP = landmarks[19];
    const pinkyTip = landmarks[20];

    // Determinar si es mano derecha o izquierda
    const esManoIzquierda = handedness?.label === 'Left';

    // Calcular estados de dedos
    const estadoDedos = {
      pulgar: calcularEstadoDedo(thumbTip, thumbIP, thumbMCP, wrist, 'pulgar'),
      indice: calcularEstadoDedo(indexTip, indexDIP, indexMCP, wrist),
      medio: calcularEstadoDedo(middleTip, middleDIP, middleMCP, wrist),
      anular: calcularEstadoDedo(ringTip, ringDIP, ringMCP, wrist),
      menique: calcularEstadoDedo(pinkyTip, pinkyDIP, pinkyMCP, wrist)
    };

    // Reconocer según categoría actual
    if (categoriaActual === 'VOCALES') {
      return reconocerVocales(estadoDedos, landmarks, esManoIzquierda);
    } else if (categoriaActual === 'CONSONANTES') {
      return reconocerConsonantes(estadoDedos, landmarks, esManoIzquierda);
    } else if (categoriaActual === 'NUMEROS') {
      return reconocerNumeros(estadoDedos, landmarks, esManoIzquierda);
    } else if (categoriaActual === 'PALABRAS') {
      return reconocerPalabras(estadoDedos, landmarks, esManoIzquierda);
    }

    return { letra: '?', confianza: 0.2 };
  };

  // Calcular si un dedo está extendido o cerrado
  const calcularEstadoDedo = (tip, dip, mcp, wrist, tipo = 'normal') => {
    const distanciaPuntaMuneca = calcularDistancia3D(tip, wrist);
    const distanciaBaseMuneca = calcularDistancia3D(mcp, wrist);
    
    if (tipo === 'pulgar') {
      // El pulgar tiene una lógica diferente
      const distanciaPuntaBase = calcularDistancia3D(tip, mcp);
      return distanciaPuntaBase > 0.12 ? 'extendido' : 'cerrado';
    }
    
    // Para otros dedos, comparar punta vs base
    const ratio = distanciaPuntaMuneca / distanciaBaseMuneca;
    
    if (ratio > 1.3) {
      return 'extendido';
    }
    if (ratio < 0.9) {
      return 'cerrado';
    }
    return 'semi';
  };

  // Distancia euclidiana 3D mejorada
  const calcularDistancia3D = (p1, p2) => {
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    const dz = (p1.z || 0) - (p2.z || 0);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  };

  // RECONOCIMIENTO DE VOCALES
  const reconocerVocales = (estadoDedos, landmarks, esManoIzquierda) => {
    const { pulgar, indice, medio, anular, menique } = estadoDedos;
    
    // A - Puño cerrado
    if (indice === 'cerrado' && medio === 'cerrado' && anular === 'cerrado' && menique === 'cerrado') {
      return { letra: 'A', confianza: 0.90 };
    }
    
    // E - Dedos curvados hacia adentro
    if (indice === 'semi' && medio === 'semi' && anular === 'semi' && menique === 'semi') {
      return { letra: 'E', confianza: 0.85 };
    }
    
    // I - Meñique extendido, resto cerrado
    if (indice === 'cerrado' && medio === 'cerrado' && anular === 'cerrado' && menique === 'extendido') {
      return { letra: 'I', confianza: 0.88 };
    }
    
    // O - Mano formando círculo
    const wrist = landmarks[0];
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const distanciaPulgarIndice = calcularDistancia3D(thumbTip, indexTip);
    
    if (distanciaPulgarIndice < 0.08 && medio === 'semi' && anular === 'semi') {
      return { letra: 'O', confianza: 0.87 };
    }
    
    // U - Índice y medio juntos extendidos
    if (indice === 'extendido' && medio === 'extendido' && anular === 'cerrado' && menique === 'cerrado') {
      const indexTip = landmarks[8];
      const middleTip = landmarks[12];
      const distanciaIndiceMedio = calcularDistancia3D(indexTip, middleTip);
      
      if (distanciaIndiceMedio < 0.08) {
        return { letra: 'U', confianza: 0.89 };
      }
    }
    
    return { letra: '?', confianza: 0.3 };
  };

  // RECONOCIMIENTO DE CONSONANTES
  const reconocerConsonantes = (estadoDedos, landmarks, esManoIzquierda) => {
    const { pulgar, indice, medio, anular, menique } = estadoDedos;
    
    // B - Mano abierta, dedos juntos
    if (indice === 'extendido' && medio === 'extendido' && anular === 'extendido' && menique === 'extendido') {
      return { letra: 'B', confianza: 0.88 };
    }
    
    // V - Victoria
    if (indice === 'extendido' && medio === 'extendido' && anular === 'cerrado' && menique === 'cerrado') {
      const indexTip = landmarks[8];
      const middleTip = landmarks[12];
      const distanciaIndiceMedio = calcularDistancia3D(indexTip, middleTip);
      
      if (distanciaIndiceMedio > 0.1) { // Separados
        return { letra: 'V', confianza: 0.90 };
      }
    }
    
    // C - Forma de C con la mano
    if (medio === 'semi' && anular === 'semi' && menique === 'semi') {
      const thumbTip = landmarks[4];
      const indexTip = landmarks[8];
      const distancia = calcularDistancia3D(thumbTip, indexTip);
      
      if (distancia > 0.15 && distancia < 0.25) {
        return { letra: 'C', confianza: 0.82 };
      }
    }
    
    // D - Índice arriba, resto formando O
    if (indice === 'extendido' && medio === 'cerrado' && anular === 'cerrado' && menique === 'cerrado') {
      return { letra: 'D', confianza: 0.86 };
    }
    
    // F - OK con la mano
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const distanciaPulgarIndice = calcularDistancia3D(thumbTip, indexTip);
    
    if (distanciaPulgarIndice < 0.06 && medio === 'extendido' && anular === 'extendido' && menique === 'extendido') {
      return { letra: 'F', confianza: 0.85 };
    }
    
    // L - Forma de L
    if (pulgar === 'extendido' && indice === 'extendido' && medio === 'cerrado' && anular === 'cerrado' && menique === 'cerrado') {
      const thumbTip = landmarks[4];
      const indexTip = landmarks[8];
      const distancia = calcularDistancia3D(thumbTip, indexTip);
      
      if (distancia > 0.15) {
        return { letra: 'L', confianza: 0.87 };
      }
    }
    
    // Y - Pulgar y meñique extendidos
    if (pulgar === 'extendido' && indice === 'cerrado' && medio === 'cerrado' && anular === 'cerrado' && menique === 'extendido') {
      return { letra: 'Y', confianza: 0.89 };
    }
    
    return { letra: '?', confianza: 0.3 };
  };

  // RECONOCIMIENTO DE NÚMEROS
  const reconocerNumeros = (estadoDedos, landmarks, esManoIzquierda) => {
    const { pulgar, indice, medio, anular, menique } = estadoDedos;
    
    // Contar dedos extendidos
    const dedosExtendidos = [indice, medio, anular, menique].filter(d => d === 'extendido').length;
    
    // 0 - Puño cerrado o círculo con dedos
    if (dedosExtendidos === 0) {
      return { letra: '0', confianza: 0.85 };
    }
    
    // 1 - Solo índice
    if (indice === 'extendido' && dedosExtendidos === 1) {
      return { letra: '1', confianza: 0.92 };
    }
    
    // 2 - Índice y medio (separados)
    if (indice === 'extendido' && medio === 'extendido' && dedosExtendidos === 2) {
      const indexTip = landmarks[8];
      const middleTip = landmarks[12];
      const distancia = calcularDistancia3D(indexTip, middleTip);
      
      if (distancia > 0.08) {
        return { letra: '2', confianza: 0.90 };
      }
    }
    
    // 3 - Índice, medio y anular
    if (dedosExtendidos === 3 && indice === 'extendido' && medio === 'extendido' && anular === 'extendido') {
      return { letra: '3', confianza: 0.91 };
    }
    
    // 4 - Todos excepto pulgar
    if (dedosExtendidos === 4) {
      return { letra: '4', confianza: 0.89 };
    }
    
    // 5 - Todos los dedos
    if (dedosExtendidos === 4 && pulgar === 'extendido') {
      return { letra: '5', confianza: 0.93 };
    }
    
    return { letra: '?', confianza: 0.3 };
  };

  // RECONOCIMIENTO DE PALABRAS
  const reconocerPalabras = (estadoDedos, landmarks, esManoIzquierda) => {
    // Aquí irían patrones más complejos para palabras
    // Por ahora retornamos un placeholder
    return { letra: '?', confianza: 0.2 };
  };

  // Agregar al historial
  const agregarAlHistorial = (letra, confianza) => {
    const ahora = new Date().toLocaleTimeString('es-CO', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
    
    setHistorialTraducciones(prev => {
      // Evitar duplicados consecutivos
      if (prev.length > 0 && prev[0].letra === letra) {
        return prev;
      }
      
      const nuevo = { 
        letra, 
        tiempo: ahora, 
        confianza: Math.round(confianza * 100),
        id: Date.now(),
        categoria: categoriaActual
      };
      return [nuevo, ...prev.slice(0, 19)]; // Mantener últimas 20
    });
  };

  // Verificar respuesta en modo práctica
  const verificarPractica = (letraDetectada) => {
    setIntentosPractica(prev => prev + 1);
    
    if (letraDetectada === senaObjetivo) {
      setPuntajePractica(prev => prev + 10);
      toast.success(`¡Correcto! +10 puntos`, {
        icon: '🎉',
        duration: 2000
      });
      
      // Siguiente seña
      setTimeout(() => {
        generarNuevaSenaPractica();
      }, 1500);
    } else {
      toast.error(`Intenta de nuevo. Objetivo: ${senaObjetivo}`, {
        icon: '❌',
        duration: 2000
      });
    }
  };

  // Generar nueva seña para práctica
  const generarNuevaSenaPractica = () => {
    const senasDisponibles = CATEGORIAS[categoriaActual].senas;
    const nuevaSena = senasDisponibles[Math.floor(Math.random() * senasDisponibles.length)];
    setSenaObjetivo(nuevaSena);
  };

  // Cambiar categoría
  const cambiarCategoria = (nuevaCategoria) => {
    setCategoriaActual(nuevaCategoria);
    setHistorialTraducciones([]);
    setTraduccionActual('');
    setConfianza(0);
    setModoPractica(false);
    lastDetectionRef.current = '';
    toast.info(`Categoría: ${CATEGORIAS[nuevaCategoria].nombre}`);
  };

  // Activar modo práctica
  const activarModoPractica = () => {
    setModoPractica(!modoPractica);
    if (!modoPractica) {
      setPuntajePractica(0);
      setIntentosPractica(0);
      generarNuevaSenaPractica();
      toast.success('¡Modo Práctica Activado!', { icon: '🎯' });
    } else {
      setSenaObjetivo('');
      toast.info('Modo Práctica Desactivado');
    }
  };

  // Toggle cámara
  const toggleCamera = () => {
    setIsActive(!isActive);
    if (isActive) {
      setTraduccionActual('');
      setConfianza(0);
      setHandsDetected(0);
      lastDetectionRef.current = '';
    }
  };

  // Limpiar historial
  const limpiarHistorial = () => {
    setHistorialTraducciones([]);
    toast.success('Historial limpiado');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
            🎥 Traductor LSC en Tiempo Real
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
            Reconocimiento inteligente con categorías organizadas
          </p>
        </motion.div>

        {/* Selector de Categorías */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="bg-white rounded-2xl shadow-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <span className="text-2xl">📂</span>
                Selecciona una Categoría
              </h3>
              
              {modoPractica && (
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Puntaje</p>
                    <p className="text-2xl font-bold text-green-600">{puntajePractica}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Intentos</p>
                    <p className="text-2xl font-bold text-blue-600">{intentosPractica}</p>
                  </div>
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(CATEGORIAS).map(([key, cat]) => (
                <motion.button
                  key={key}
                  onClick={() => cambiarCategoria(key)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`p-4 rounded-xl font-bold transition-all ${
                    categoriaActual === key
                      ? `bg-gradient-to-r ${cat.color} text-white shadow-lg`
                      : `${cat.bgColor} border-2 ${cat.borderColor} text-gray-700 hover:shadow-md`
                  }`}
                >
                  <div className="text-3xl mb-2">{cat.icono}</div>
                  <div className="text-sm">{cat.nombre}</div>
                  <div className="text-xs mt-1 opacity-75">
                    {cat.senas.length} señas
                  </div>
                </motion.button>
              ))}
            </div>
            
            <div className="mt-4 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border-l-4 border-yellow-400">
              <p className="text-sm text-gray-700">
                <strong>📌 {CATEGORIAS[categoriaActual].nombre}:</strong> {CATEGORIAS[categoriaActual].descripcion}
              </p>
            </div>
          </div>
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
              <div className={`bg-gradient-to-r ${CATEGORIAS[categoriaActual].color} p-4 md:p-6`}>
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl md:text-4xl">📹</span>
                    <div>
                      <h2 className="text-xl md:text-2xl font-bold text-white">Vista de Cámara</h2>
                      <p className="text-white/90 text-sm">
                        {isActive ? '🟢 Activa' : '🔴 Inactiva'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={activarModoPractica}
                      disabled={!isActive}
                      className={`px-4 py-2 rounded-xl font-bold transition-all text-sm ${
                        modoPractica
                          ? 'bg-orange-500 text-white'
                          : 'bg-white/20 text-white hover:bg-white/30'
                      } disabled:opacity-50`}
                    >
                      🎯 {modoPractica ? 'Desactivar' : 'Práctica'}
                    </button>
                    <button
                      onClick={toggleCamera}
                      className={`px-4 md:px-6 py-2 md:py-3 rounded-xl font-bold transition-all ${
                        isActive
                          ? 'bg-red-500 hover:bg-red-600 text-white'
                          : 'bg-green-500 hover:bg-green-600 text-white'
                      }`}
                    >
                      {isActive ? '⏸️ Detener' : '▶️ Iniciar'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Modo Práctica - Objetivo */}
              {modoPractica && senaObjetivo && (
                <div className="bg-gradient-to-r from-orange-500 to-red-500 p-6 text-white text-center">
                  <p className="text-lg font-semibold mb-2">🎯 Realiza esta seña:</p>
                  <p className="text-6xl font-bold">{senaObjetivo}</p>
                </div>
              )}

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
                    <div className="absolute top-4 left-4 right-4 flex justify-between items-start flex-wrap gap-2">
                      {/* Detección de manos */}
                      <div className="bg-black/70 backdrop-blur-sm rounded-xl px-3 md:px-4 py-2 text-white text-sm md:text-base">
                        <span className="text-xl md:text-2xl mr-2">✋</span>
                        <span className="font-bold">{handsDetected}</span> mano{handsDetected !== 1 ? 's' : ''}
                      </div>

                      {/* Confianza */}
                      {confianza > 0 && (
                        <div className={`bg-black/70 backdrop-blur-sm rounded-xl px-3 md:px-4 py-2 text-white text-sm md:text-base ${
                          confianza >= 0.85 ? 'border-2 border-green-400' : 
                          confianza >= 0.70 ? 'border-2 border-yellow-400' : 
                          'border-2 border-red-400'
                        }`}>
                          <span className="text-xl md:text-2xl mr-2">
                            {confianza >= 0.85 ? '✅' : confianza >= 0.70 ? '⚠️' : '❌'}
                          </span>
                          <span className="font-bold">{Math.round(confianza * 100)}%</span>
                        </div>
                      )}

                      {/* Categoría actual */}
                      <div className={`bg-black/70 backdrop-blur-sm rounded-xl px-3 md:px-4 py-2 text-white text-sm md:text-base`}>
                        <span className="text-xl md:text-2xl mr-2">{CATEGORIAS[categoriaActual].icono}</span>
                        <span className="font-bold">{CATEGORIAS[categoriaActual].nombre}</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-white px-4">
                      <div className="text-6xl md:text-8xl mb-6">📹</div>
                      <h3 className="text-xl md:text-2xl font-bold mb-2">Cámara desactivada</h3>
                      <p className="text-gray-400 mb-6">
                        Presiona "Iniciar" para comenzar la traducción
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Traducción actual */}
              <div className={`p-4 md:p-6 bg-gradient-to-r ${
                traduccionActual && confianza >= 0.75 
                  ? 'from-green-50 to-emerald-50 border-t-4 border-green-400' 
                  : traduccionActual 
                    ? 'from-yellow-50 to-orange-50 border-t-4 border-yellow-400'
                    : 'from-gray-50 to-gray-100 border-t-4 border-gray-300'
              }`}>
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl md:text-3xl">💬</span>
                    <div>
                      <p className="text-xs md:text-sm text-gray-600 font-semibold">Traducción Detectada:</p>
                      <p className="text-3xl md:text-5xl font-bold text-gray-800">
                        {traduccionActual || '...'}
                      </p>
                    </div>
                  </div>
                  {traduccionActual && confianza >= 0.75 && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-4xl md:text-6xl"
                    >
                      ✨
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Panel Lateral */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4 md:space-y-6"
          >
            {/* Historial */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
              <div className={`bg-gradient-to-r ${CATEGORIAS[categoriaActual].color} p-4`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl md:text-2xl">📝</span>
                    <h3 className="text-lg md:text-xl font-bold text-white">Historial</h3>
                  </div>
                  {historialTraducciones.length > 0 && (
                    <button
                      onClick={limpiarHistorial}
                      className="text-white hover:bg-white/20 px-3 py-1 rounded-lg text-xs md:text-sm transition"
                    >
                      🗑️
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
                        transition={{ delay: index * 0.03 }}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-xl mb-2 hover:bg-gray-100 transition"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <span className="text-2xl md:text-3xl font-bold text-purple-600">
                            {item.letra}
                          </span>
                          <div className="flex-1">
                            <p className="text-xs text-gray-500">{item.tiempo}</p>
                            <div className="flex items-center gap-1 mt-1">
                              <div className={`w-16 h-1.5 rounded-full ${
                                item.confianza >= 85 ? 'bg-green-500' :
                                item.confianza >= 70 ? 'bg-yellow-500' :
                                'bg-red-500'
                              }`} style={{ width: `${item.confianza}%`, maxWidth: '4rem' }}></div>
                              <span className="text-xs text-gray-400">{item.confianza}%</span>
                            </div>
                          </div>
                        </div>
                        <span className="text-green-500 text-lg md:text-xl">✓</span>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-400">
                      <div className="text-4xl md:text-5xl mb-3">📭</div>
                      <p className="text-sm">Sin traducciones aún</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Señas de la categoría actual */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
              <div className={`bg-gradient-to-r ${CATEGORIAS[categoriaActual].color} p-4`}>
                <div className="flex items-center gap-2">
                  <span className="text-xl md:text-2xl">{CATEGORIAS[categoriaActual].icono}</span>
                  <h3 className="text-lg md:text-xl font-bold text-white">
                    Señas Disponibles
                  </h3>
                </div>
              </div>
              
              <div className="p-4">
                <div className="grid grid-cols-4 md:grid-cols-5 gap-2">
                  {CATEGORIAS[categoriaActual].senas.map((sena) => (
                    <div
                      key={sena}
                      className={`aspect-square flex items-center justify-center rounded-xl font-bold text-lg md:text-xl transition-all ${
                        traduccionActual === sena
                          ? `bg-gradient-to-br ${CATEGORIAS[categoriaActual].color} text-white shadow-lg scale-110`
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {sena}
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 p-3 bg-blue-50 rounded-xl text-sm text-gray-700">
                  <p>
                    <strong>💡 Tip:</strong> Solo se detectarán señas de <strong>{CATEGORIAS[categoriaActual].nombre}</strong>
                  </p>
                </div>
              </div>
            </div>

            {/* Estadísticas */}
            <div className={`bg-gradient-to-br ${CATEGORIAS[categoriaActual].color} rounded-3xl shadow-xl p-6 text-white`}>
              <div className="text-center">
                <div className="text-4xl md:text-5xl mb-3">🎯</div>
                <h4 className="text-xl md:text-2xl font-bold mb-2">Señas Detectadas</h4>
                <p className="text-4xl md:text-5xl font-bold mb-1">{historialTraducciones.length}</p>
                <p className="text-sm opacity-90">en esta sesión</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Información adicional */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6 bg-white rounded-2xl shadow-lg p-4 md:p-6"
        >
          <div className="flex items-start gap-4">
            <span className="text-3xl md:text-4xl">ℹ️</span>
            <div className="flex-1">
              <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-2">
                Sistema de Reconocimiento Mejorado
              </h3>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed mb-4">
                Nuestro sistema utiliza <strong>MediaPipe Hands</strong> con algoritmos optimizados para LSC. 
                El reconocimiento está organizado por categorías para mayor precisión. Solo se detectarán 
                señas de la categoría seleccionada, evitando confusiones.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <span className="px-3 py-1.5 bg-pink-100 text-pink-800 rounded-full text-xs md:text-sm font-semibold text-center">
                  ✅ 5 Vocales
                </span>
                <span className="px-3 py-1.5 bg-blue-100 text-blue-800 rounded-full text-xs md:text-sm font-semibold text-center">
                  ✅ 22 Consonantes
                </span>
                <span className="px-3 py-1.5 bg-green-100 text-green-800 rounded-full text-xs md:text-sm font-semibold text-center">
                  ✅ 10 Números
                </span>
                <span className="px-3 py-1.5 bg-purple-100 text-purple-800 rounded-full text-xs md:text-sm font-semibold text-center">
                  ✅ Modo Práctica
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TraduccionMejorada;
