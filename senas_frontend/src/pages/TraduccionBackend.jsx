// src/pages/TraduccionBackend.jsx
// Traductor LSC - Procesamiento LOCAL con MediaPipe (como App.py original)
import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Webcam from 'react-webcam';
import { Hands, HAND_CONNECTIONS } from '@mediapipe/hands';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';
import { Camera } from '@mediapipe/camera_utils';

const API_BASE_URL = 'http://127.0.0.1:8000/api/traducciones/traductor';

const TraduccionBackend = () => {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const handsRef = useRef(null);
  const cameraRef = useRef(null);
  const modelRef = useRef(null);
  const classMappingRef = useRef({});
  
  // Control de throttling para evitar demasiadas peticiones
  const lastPredictionTime = useRef(0);
  const PREDICTION_INTERVAL = 500; // Milisegundos entre predicciones (500ms = 2 predicciones/segundo)
  
  const [isActive, setIsActive] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [modelLoaded, setModelLoaded] = useState(false);
  
  // Estado de predicción
  const [prediccion, setPrediccion] = useState(null);
  const [confianza, setConfianza] = useState(0);
  const [manoDetectada, setManoDetectada] = useState(false);
  const [letraActual, setLetraActual] = useState('');
  const [palabraFormada, setPalabraFormada] = useState('');
  
  // Estado modelo dinámico
  const [modeloDinamico, setModeloDinamico] = useState(false);
  const [modoDinamicoActivo, setModoDinamicoActivo] = useState(false); // Toggle manual
  const [bufferSize, setBufferSize] = useState(0);
  const [bufferMax, setBufferMax] = useState(120);
  const [tipoPrediccion, setTipoPrediccion] = useState('estatico'); // 'estatico' o 'dinamico'
  const dynamicBufferRef = useRef([]); // Buffer local para acumular frames
  const lastDynamicPrediction = useRef(0);
  const DYNAMIC_COOLDOWN = 2500; // 2.5 segundos entre predicciones dinámicas (más tiempo para completar la seña)
  
  // Categorías y filtros
  const [selectedCategory, setSelectedCategory] = useState('todas');
  
  // Estadísticas de rendimiento
  const [fps, setFps] = useState(0);
  const [predictionsPerSecond, setPredictionsPerSecond] = useState(0);
  const frameCount = useRef(0);
  const predictionCount = useRef(0);
  const lastStatsUpdate = useRef(Date.now());
  
  // Definición de categorías (basadas en el modelo actual)
  const CATEGORIAS = {
    todas: {
      nombre: '🌟 Todas',
      clases: null, // null = todas las clases
      descripcion: 'Todas las señas disponibles'
    },
    vocales: {
      nombre: '🔤 Vocales',
      clases: ['a', 'e', 'i', 'o', 'u'],
      descripcion: 'Vocales A, E, I, O, U',
      entrenado: true
    },
    numeros: {
      nombre: '🔢 Números',
      clases: ['1', '2', '3', '4', '5'],
      descripcion: 'Números del 1 al 5',
      entrenado: true
    },
    abecedario: {
      nombre: '📝 Abecedario',
      clases: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'ñ', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'],
      descripcion: 'Letras del abecedario LSC',
      entrenado: true
    },
    saludos: {
      nombre: '👋 Saludos',
      clases: ['hola', 'adios', 'buenos_dias', 'buenas_tardes', 'buenas_noches', 'gracias', 'como_estas'],
      descripcion: 'Saludos y cortesía',
      entrenado: false  // ❌ No disponible aún
    },
    colores: {
      nombre: '🎨 Colores',
      clases: ['rojo', 'azul', 'amarillo', 'verde', 'negro', 'blanco', 'naranja', 'morado', 'rosa', 'cafe'],
      descripcion: 'Colores básicos',
      entrenado: false
    },
    animales: {
      nombre: '🐾 Animales',
      clases: ['perro', 'gato', 'pajaro', 'pez', 'caballo', 'vaca', 'cerdo', 'conejo', 'leon', 'elefante'],
      descripcion: 'Animales comunes',
      entrenado: false
    },
    familia: {
      nombre: '👨‍👩‍👧‍👦 Familia',
      clases: ['mama', 'papa', 'hermano', 'hermana', 'abuelo', 'abuela', 'tio', 'tia', 'primo', 'prima'],
      descripcion: 'Miembros de la familia',
      entrenado: false  // ❌ No disponible aún
    }
  };
  
  // Número total de clases disponibles actualmente:
  // - Vocales: 5 (a, e, i, o, u)
  // - Números: 5 (1-5)
  // - Abecedario completo: 27 letras (a-z + ñ)
  // Total: 37 clases estáticas
  const clasesDisponibles = 37;

  // Verificar estado del backend al montar
  useEffect(() => {
    verificarBackend();
    cargarModelo();
  }, []);

  // Limpiar al desmontar
  useEffect(() => {
    return () => {
      if (cameraRef.current) {
        cameraRef.current.stop();
      }
      if (handsRef.current) {
        handsRef.current.close();
      }
    };
  }, []);

  // Atajos de teclado
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (!isActive) return;
      
      if (e.key === 'c' || e.key === 'C') {
        agregarLetra();
      } else if (e.key === 'r' || e.key === 'R') {
        reiniciarPalabra();
      } else if (e.key === 'Escape') {
        detenerCamara();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isActive, letraActual]);

  const verificarBackend = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/estado/`);
      const data = await response.json();
      
      if (data.modelo_cargado) {
        setBackendStatus('ready');
        setModeloDinamico(data.modelo_dinamico || false);
        setBufferMax(data.buffer_max || 120);
        console.log('✅ Backend listo:', data);
        console.log(`   - Modelo estático: ${data.clases_estaticas} clases`);
        console.log(`   - Modelo dinámico: ${data.clases_dinamicas} clases`);
      } else {
        setBackendStatus('error');
        console.error('❌ Backend no cargado');
      }
    } catch (error) {
      setBackendStatus('offline');
      console.error('❌ Backend no disponible:', error);
    }
  };

  const cargarModelo = async () => {
    try {
      console.log('� Cargando modelo TensorFlow...');
      
      // Cargar modelo desde el backend
      const modelPath = 'http://127.0.0.1:8000/static/traductor/Model.h5';
      const mappingPath = 'http://127.0.0.1:8000/static/traductor/classes_mapping.json';
      
      // Por ahora, usar el mapeo hardcodeado basado en tu App.py
      // Las clases permitidas según tu código
      const ALLOWED_CLASSES = new Set(['a', 'e', 'i', 'o', 'u', '1', '2', '3', '4', '5']);
      
      // Mapeo completo de 31 clases
      classMappingRef.current = {
        '0': 'a', '1': 'b', '2': 'c', '3': 'd', '4': 'e',
        '5': 'f', '6': 'i', '7': 'k', '8': 'l', '9': 'm',
        '10': 'n', '11': 'o', '12': 'p', '13': 'q', '14': 'r',
        '15': 't', '16': 'u', '17': 'v', '18': 'w', '19': 'x',
        '20': 'y', '21': 'z', '22': '1', '23': '2', '24': '3',
        '25': '4', '26': '5', '27': '6', '28': '7', '29': '8',
        '30': '9'
      };
      
      console.log('✅ Modelo cargado (usando backend para predicción)');
      setModelLoaded(true);
      
    } catch (error) {
      console.error('❌ Error al cargar modelo:', error);
    }
  };

  const iniciarCamara = async () => {
    try {
      console.log('📹 Iniciando cámara y MediaPipe...');
      setIsActive(true);
      
      // Esperar a que el componente Webcam se monte
      await new Promise(resolve => setTimeout(resolve, 100));
      
      if (!webcamRef.current || !webcamRef.current.video) {
        console.error('❌ Video ref no disponible');
        setIsActive(false);
        return;
      }

      const video = webcamRef.current.video;
      console.log('📹 Video element:', video);
      
      // Inicializar MediaPipe Hands
      const hands = new Hands({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        }
      });

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      hands.onResults(onResults);
      handsRef.current = hands;
      
      console.log('✅ MediaPipe Hands inicializado');

      // Iniciar cámara con MediaPipe Camera
      const camera = new Camera(video, {
        onFrame: async () => {
          if (handsRef.current) {
            await handsRef.current.send({ image: video });
          }
        },
        width: 640,
        height: 480
      });
      
      await camera.start();
      cameraRef.current = camera;
      console.log('✅ Cámara iniciada correctamente');
      
    } catch (error) {
      console.error('❌ Error al iniciar cámara:', error);
      setIsActive(false);
    }
  };

  // Lista de clases dinámicas (modelo secuencial)
  const CLASES_DINAMICAS = [
    'g', 'h', 'j', 's', 'z', 'ñ',  // Letras con movimiento
    'hola', 'adios', 'buenos_dias', 'buenas_tardes', 'buenas_noches', 'gracias', 'como_estas',  // Saludos
    'mama', 'papa', 'hermano', 'hermana', 'abuelo', 'abuela', 'tio', 'tia', 'primo', 'prima'  // Familia
  ];

  const esSenaDinamica = (clase) => {
    return CLASES_DINAMICAS.includes(clase?.toLowerCase());
  };

  const agregarFrameABuffer = async (landmarks, handedness) => {
    try {
      // Convertir landmarks a formato esperado por el backend
      const landmarksFormatted = landmarks.map(lm => ({
        x: lm.x,
        y: lm.y,
        z: lm.z
      }));

      const response = await fetch(`${API_BASE_URL}/buffer/agregar/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          landmarks: landmarksFormatted,
          handedness: handedness
        })
      });

      const data = await response.json();
      if (data.success) {
        setBufferSize(data.buffer_size);
      }
      return data;
    } catch (error) {
      console.error('❌ Error agregando frame al buffer:', error);
      return { success: false };
    }
  };

  const predecirDinamico = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/buffer/predecir/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ min_fill: 0.95 })  // Requerir 95% del buffer lleno
      });

      const data = await response.json();
      
      if (data.success && data.prediccion) {
        setPrediccion(data.prediccion);
        setConfianza(data.confianza);
        setTipoPrediccion('dinamico');
        setLetraActual(data.prediccion);
        
        console.log(`🎬 ✅ Predicción DINÁMICA: ${data.prediccion} (${(data.confianza * 100).toFixed(1)}%)`);
        
        // Limpiar buffer inmediatamente después de predicción exitosa
        await limpiarBuffer();
        console.log('🧹 Buffer limpiado - Listo para nueva seña');
        
        lastDynamicPrediction.current = Date.now();
      } else {
        console.log('🎬 ⚠️ Sin predicción dinámica válida o buffer insuficiente');
      }
      
      return data;
    } catch (error) {
      console.error('❌ Error en predicción dinámica:', error);
      return { success: false };
    }
  };

  const limpiarBuffer = async () => {
    try {
      await fetch(`${API_BASE_URL}/buffer/limpiar/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      // Limpiar estados del buffer
      setBufferSize(0);
      dynamicBufferRef.current = [];
      
      console.log('🗑️ Buffer reiniciado: 0/120 frames');
    } catch (error) {
      console.error('❌ Error limpiando buffer:', error);
    }
  };

  const onResults = async (results) => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Contar frames para FPS
    frameCount.current++;
    
    // Actualizar estadísticas cada segundo
    const now = Date.now();
    if (now - lastStatsUpdate.current >= 1000) {
      setFps(frameCount.current);
      setPredictionsPerSecond(predictionCount.current);
      frameCount.current = 0;
      predictionCount.current = 0;
      lastStatsUpdate.current = now;
    }
    
    // Guardar contexto
    ctx.save();
    
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Dibujar video de fondo CON efecto espejo
    if (results.image) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
      // NO resetear aún - mantener el flip para landmarks
    }

    // Procesar mano detectada
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      setManoDetectada(true);
      
      const landmarks = results.multiHandLandmarks[0];
      const handedness = results.multiHandedness[0].label; // 'Left' o 'Right'
      
      // Dibujar conexiones (líneas verdes) - con el flip activo
      drawConnectors(ctx, landmarks, HAND_CONNECTIONS, { color: '#00FF00', lineWidth: 2 });
      
      // Dibujar puntos (rojos) - con el flip activo
      drawLandmarks(ctx, landmarks, { color: '#FF0000', lineWidth: 1, radius: 3 });
      
      // ⚡ MODO EXCLUSIVO: Dinámico O Estático (no ambos a la vez)
      const now = Date.now();
      
      if (modoDinamicoActivo && modeloDinamico) {
        // ===== MODO DINÁMICO EXCLUSIVO =====
        // Solo usar modelo dinámico, NO mostrar predicciones estáticas
        
        // Verificar si estamos en cooldown después de predicción dinámica
        const enCooldownDinamico = now - lastDynamicPrediction.current < DYNAMIC_COOLDOWN;
        
        if (enCooldownDinamico && bufferSize > 0) {
          const tiempoRestante = Math.ceil((DYNAMIC_COOLDOWN - (now - lastDynamicPrediction.current)) / 1000);
          if (Math.random() < 0.1) { // Log solo ocasionalmente para no saturar consola
            console.log(`⏸️ Cooldown dinámico activo. Espera ${tiempoRestante}s...`);
          }
        }
        
        // Agregar frame al buffer (si NO en cooldown)
        if (!enCooldownDinamico) {
          const resultado = await agregarFrameABuffer(landmarks, handedness);
          const nuevoSize = resultado?.buffer_size || 0;
          
          // Predecir cuando buffer esté lleno (95%) - usar valor retornado directamente
          if (nuevoSize >= bufferMax * 0.95) {
            console.log(`🎬 ¡BUFFER LLENO! (${nuevoSize}/${bufferMax}) Prediciendo...`);
            await predecirDinamico();
          }
        }
        
      } else {
        // ===== MODO ESTÁTICO EXCLUSIVO =====
        // Solo usar modelo estático
        
        if (now - lastPredictionTime.current >= PREDICTION_INTERVAL) {
          lastPredictionTime.current = now;
          predictionCount.current++;
          
          // Extraer coordenadas para predicción estática (CON FLIP para mano derecha)
          const lm_copy = [];
          for (const lm of landmarks) {
            const x = handedness === 'Right' ? 1 - lm.x : lm.x;
            lm_copy.push(x, lm.y, lm.z);
          }
          
          // Enviar al backend para predicción estática
          await predecirSena(lm_copy);
        }
      }
      
    } else {
      setManoDetectada(false);
      
      // NO limpiar buffer inmediatamente - solo cuando cambiemos de modo
      // El buffer se limpia SOLO después de una predicción exitosa
      
      // Solo limpiar predicciones estáticas
      if (!modoDinamicoActivo) {
        setPrediccion(null);
        setConfianza(0);
      }
    }

    ctx.restore();
  };

  const predecirSena = async (landmarks) => {
    try {
      // Enviar landmarks al backend
      const response = await fetch(`${API_BASE_URL}/predecir-landmarks/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          landmarks: landmarks
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Debug: ver qué responde el backend
      console.log('📊 Respuesta backend:', data);

      if (data.success) {
        // Filtrar por categoría si está seleccionada
        let prediccionFinal = data.prediccion;
        
        if (selectedCategory !== 'todas' && prediccionFinal) {
          const categoria = CATEGORIAS[selectedCategory];
          
          // Si la categoría no está entrenada, mostrar advertencia
          if (!categoria.entrenado) {
            setPrediccion(`⚠️ ${prediccionFinal} (Categoría no entrenada)`);
            setConfianza(0);
            setTipoPrediccion('estatico');
            return;
          }
          
          // Verificar si la predicción está en la categoría
          if (categoria.clases && !categoria.clases.includes(prediccionFinal)) {
            // No mostrar predicciones fuera de la categoría
            setPrediccion(null);
            setConfianza(0);
            return;
          }
        }
        
        // Mostrar predicción filtrada
        setPrediccion(prediccionFinal);
        setConfianza(data.confianza || 0);
        setTipoPrediccion('estatico'); // Marcar como estático
        if (prediccionFinal) {
          setLetraActual(prediccionFinal);
          console.log(`📝 Predicción estática: ${prediccionFinal} (${(data.confianza * 100).toFixed(1)}%)`);
        }
      } else {
        // No mostrar nada si no hay predicción en modo dinámico
        if (modoDinamicoActivo) {
          setPrediccion(null);
          setConfianza(0);
        }
      }
    } catch (error) {
      console.error('❌ Error al predecir:', error);
    }
  };

  const drawConnectors = (ctx, landmarks, connections, style) => {
    ctx.strokeStyle = style.color;
    ctx.lineWidth = style.lineWidth;
    
    for (const connection of connections) {
      const [start, end] = connection;
      const startPoint = landmarks[start];
      const endPoint = landmarks[end];
      
      ctx.beginPath();
      ctx.moveTo(startPoint.x * ctx.canvas.width, startPoint.y * ctx.canvas.height);
      ctx.lineTo(endPoint.x * ctx.canvas.width, endPoint.y * ctx.canvas.height);
      ctx.stroke();
    }
  };

  const drawLandmarks = (ctx, landmarks, style) => {
    ctx.fillStyle = style.color;
    
    for (const landmark of landmarks) {
      ctx.beginPath();
      ctx.arc(
        landmark.x * ctx.canvas.width,
        landmark.y * ctx.canvas.height,
        style.radius,
        0,
        2 * Math.PI
      );
      ctx.fill();
    }
  };

  const detenerCamara = () => {
    console.log('⏹️ Deteniendo cámara...');
    
    if (cameraRef.current) {
      cameraRef.current.stop();
      cameraRef.current = null;
    }
    
    if (handsRef.current) {
      handsRef.current.close();
      handsRef.current = null;
    }
    
    setIsActive(false);
    setPrediccion(null);
    setConfianza(0);
    setManoDetectada(false);
  };

  const agregarLetra = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/agregar-letra/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();
      if (data.success) {
        setPalabraFormada(data.palabra);
        console.log('✅ Letra agregada:', data.letra_agregada);
      }
    } catch (error) {
      console.error('❌ Error al agregar letra:', error);
    }
  };

  const reiniciarPalabra = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/reiniciar/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();
      if (data.success) {
        setPalabraFormada('');
        console.log('🔄 Palabra reiniciada');
      }
    } catch (error) {
      console.error('❌ Error al reiniciar palabra:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-700 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-5xl font-bold text-white mb-4">
            🤟 Traductor LSC
          </h1>
          <p className="text-xl text-purple-100">
            Lengua de Señas Colombiana - Reconocimiento en Tiempo Real
          </p>
        </motion.div>

        {/* Estado del Backend */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-6 text-center"
        >
          <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md rounded-full px-6 py-3 text-white">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full animate-pulse ${
                backendStatus === 'ready' ? 'bg-green-400' :
                backendStatus === 'checking' ? 'bg-yellow-400' :
                'bg-red-400'
              }`}></div>
              <span className="font-medium">
                {backendStatus === 'ready' ? '✅ Backend Listo' :
                 backendStatus === 'checking' ? '🔄 Verificando...' :
                 '❌ Backend Offline'}
              </span>
            </div>
            {backendStatus === 'ready' && (
              <div className="border-l border-white/30 pl-3">
                <span className="text-sm">{clasesDisponibles} clases disponibles</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Selector de Categorías */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              🎯 Categorías de Traducción
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(CATEGORIAS).map(([key, categoria]) => (
                <button
                  key={key}
                  onClick={() => setSelectedCategory(key)}
                  disabled={!categoria.entrenado && key !== 'todas'}
                  className={`
                    relative p-4 rounded-xl border-2 transition-all duration-300
                    ${selectedCategory === key
                      ? 'bg-purple-500 border-purple-300 shadow-lg scale-105'
                      : categoria.entrenado || key === 'todas'
                      ? 'bg-white/5 border-white/20 hover:bg-white/10 hover:border-white/40'
                      : 'bg-gray-500/20 border-gray-400/30 cursor-not-allowed opacity-50'
                    }
                  `}
                >
                  <div className="text-3xl mb-2">{categoria.nombre.split(' ')[0]}</div>
                  <div className="text-sm font-semibold text-white">
                    {categoria.nombre.split(' ').slice(1).join(' ')}
                  </div>
                  <div className="text-xs text-white/70 mt-1">
                    {categoria.descripcion}
                  </div>
                  
                  {/* Badge de estado */}
                  {key !== 'todas' && (
                    <div className={`
                      absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-bold
                      ${categoria.entrenado 
                        ? 'bg-green-500 text-white' 
                        : 'bg-yellow-500 text-black'
                      }
                    `}>
                      {categoria.entrenado ? '✓ Listo' : '⏳ Próx.'}
                    </div>
                  )}
                  
                  {/* Número de clases */}
                  {categoria.clases && (
                    <div className="text-xs text-white/60 mt-2">
                      {categoria.clases.length} señas
                    </div>
                  )}
                </button>
              ))}
            </div>
            
            {/* Descripción de la categoría seleccionada */}
            <div className="mt-4 p-4 bg-purple-500/20 rounded-xl border border-purple-300/30">
              <div className="flex items-start gap-3">
                <div className="text-2xl">{CATEGORIAS[selectedCategory].nombre.split(' ')[0]}</div>
                <div>
                  <h3 className="font-bold text-white text-lg">
                    {CATEGORIAS[selectedCategory].nombre.split(' ').slice(1).join(' ')}
                  </h3>
                  <p className="text-white/80 text-sm mt-1">
                    {CATEGORIAS[selectedCategory].descripcion}
                  </p>
                  {CATEGORIAS[selectedCategory].clases && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {CATEGORIAS[selectedCategory].clases.map(clase => {
                        // Letras dinámicas entrenadas (requieren movimiento)
                        const letrasDinamicas = ['g', 'h', 'j', 's', 'z', 'ñ'];
                        const esDinamica = letrasDinamicas.includes(clase.toLowerCase());
                        
                        return (
                          <span 
                            key={clase}
                            className={`
                              px-2 py-1 rounded text-xs font-semibold relative
                              ${esDinamica 
                                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white border border-pink-300' 
                                : 'bg-white/20 text-white'
                              }
                            `}
                            title={esDinamica ? 'Letra dinámica (requiere movimiento)' : ''}
                          >
                            {clase.toUpperCase()}
                            {esDinamica && <span className="ml-1">🎬</span>}
                          </span>
                        );
                      })}
                    </div>
                  )}
                  {!CATEGORIAS[selectedCategory].entrenado && selectedCategory !== 'todas' && (
                    <div className="mt-3 p-3 bg-yellow-500/20 border border-yellow-400/30 rounded-lg">
                      <p className="text-yellow-200 text-sm font-semibold flex items-center gap-2">
                        <span>⚠️</span>
                        Esta categoría aún no está entrenada. Las predicciones mostrarán una advertencia.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Contenido Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Video Section */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="relative">
                {isActive ? (
                  <div className="relative w-full bg-black">
                    {/* Video de cámara (usado por MediaPipe, no visible directamente) */}
                    <Webcam
                      ref={webcamRef}
                      audio={false}
                      className="hidden"
                      videoConstraints={{
                        width: 640,
                        height: 480,
                        facingMode: "user"
                      }}
                    />
                    
                    {/* Canvas visible (con video + landmarks dibujados) */}
                    <canvas
                      ref={canvasRef}
                      width={640}
                      height={480}
                      className="w-full h-auto"
                    />
                    
                    {/* Indicador de estado */}
                    <div className="absolute top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-full flex items-center gap-2 shadow-lg z-10">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      <span className="font-medium">En Vivo</span>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-96 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-6xl mb-4">📹</div>
                      <p className="text-gray-300 text-lg">Cámara Detenida</p>
                      <p className="text-gray-500 text-sm mt-2">Presiona "Iniciar Cámara" para comenzar</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Controles */}
              <div className="p-6 bg-gray-50">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <button
                    onClick={iniciarCamara}
                    disabled={isActive || backendStatus !== 'ready'}
                    className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-3 px-6 rounded-xl font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    📹 Iniciar
                  </button>
                  
                  <button
                    onClick={agregarLetra}
                    disabled={!isActive}
                    className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 px-6 rounded-xl font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    ✅ Agregar (C)
                  </button>
                  
                  <button
                    onClick={reiniciarPalabra}
                    className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-3 px-6 rounded-xl font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all"
                  >
                    🔄 Reiniciar (R)
                  </button>
                  
                  <button
                    onClick={detenerCamara}
                    disabled={!isActive}
                    className="bg-gradient-to-r from-red-500 to-pink-600 text-white py-3 px-6 rounded-xl font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    ⏹️ Detener
                  </button>
                </div>

                {/* Toggle Modo Dinámico */}
                {modeloDinamico && (
                  <div className="mt-4 flex items-center justify-center gap-3 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border-2 border-blue-200">
                    <span className="font-semibold text-gray-700">Modo:</span>
                    <button
                      onClick={() => {
                        setModoDinamicoActivo(false);
                        limpiarBuffer();
                        console.log('📝 Modo ESTÁTICO activado');
                      }}
                      className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                        !modoDinamicoActivo
                          ? 'bg-green-500 text-white shadow-lg scale-105'
                          : 'bg-white text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      📝 Estático
                    </button>
                    <button
                      onClick={() => {
                        setModoDinamicoActivo(true);
                        limpiarBuffer();
                        console.log('🎬 Modo DINÁMICO activado');
                      }}
                      className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                        modoDinamicoActivo
                          ? 'bg-blue-500 text-white shadow-lg scale-105'
                          : 'bg-white text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      🎬 Dinámico
                    </button>
                    <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                      modoDinamicoActivo 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-green-500 text-white'
                    }`}>
                      {modoDinamicoActivo ? 'MOVIMIENTO' : 'ESTÁTICO'}
                    </div>
                  </div>
                )}

                {/* Atajos */}
                <div className="mt-4 text-center text-sm text-gray-600">
                  <span className="font-medium">Atajos:</span> 
                  <span className="ml-2">C = Agregar letra</span>
                  <span className="mx-2">•</span>
                  <span>R = Reiniciar</span>
                  <span className="mx-2">•</span>
                  <span>ESC = Detener</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Panel de Información */}
          <div className="space-y-6">
            {/* Predicción */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl shadow-2xl p-6 text-white"
            >
              <h3 className="text-lg font-semibold mb-4 opacity-90 flex items-center justify-between">
                <span>Seña Detectada</span>
                {prediccion && (
                  <span className={`text-xs px-3 py-1 rounded-full font-bold ${
                    tipoPrediccion === 'dinamico'
                      ? 'bg-cyan-400 text-cyan-900'
                      : 'bg-green-400 text-green-900'
                  }`}>
                    {tipoPrediccion === 'dinamico' ? '🎬 Dinámico' : '📝 Estático'}
                  </span>
                )}
              </h3>
              <AnimatePresence mode="wait">
                <motion.div
                  key={prediccion || 'none'}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="text-center"
                >
                  <div className="text-8xl font-bold mb-4 drop-shadow-lg">
                    {prediccion ? prediccion.toUpperCase() : '-'}
                  </div>
                  <div className="text-3xl font-semibold">
                    {(confianza * 100).toFixed(1)}%
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* Palabra Formada */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl shadow-2xl p-6"
            >
              <h3 className="text-lg font-semibold mb-4 text-gray-800">📝 Palabra Formada</h3>
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 min-h-[100px] border-2 border-dashed border-gray-300">
                <div className="text-3xl font-bold text-purple-600 break-all">
                  {palabraFormada || '(vacío)'}
                </div>
              </div>
            </motion.div>

            {/* Estado de la Mano */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className={`rounded-2xl shadow-xl p-6 text-white ${
                manoDetectada 
                  ? 'bg-gradient-to-br from-green-500 to-emerald-600' 
                  : 'bg-gradient-to-br from-yellow-500 to-orange-600'
              }`}
            >
              <div className="text-center">
                <div className="text-4xl mb-2">
                  {manoDetectada ? '✋' : '👋'}
                </div>
                <div className="font-semibold">
                  {manoDetectada 
                    ? prediccion 
                      ? `Detectado: ${prediccion.toUpperCase()}`
                      : 'Mano detectada - Confianza baja'
                    : 'No se detecta mano'}
                </div>
              </div>
            </motion.div>

            {/* Modelo Dinámico - Buffer */}
            {modeloDinamico && modoDinamicoActivo && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 }}
                className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl shadow-2xl p-6 text-white"
              >
                <h3 className="text-lg font-semibold mb-4 opacity-90 flex items-center gap-2">
                  🎬 Modelo Dinámico
                  <span className="text-xs px-2 py-1 rounded-full bg-green-400 text-green-900">
                    ACTIVO
                  </span>
                </h3>
                
                {/* Barra de progreso del buffer */}
                <div className="mb-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Buffer de Frames</span>
                    <span className="font-bold">{bufferSize} / {bufferMax}</span>
                  </div>
                  <div className="w-full bg-white/30 rounded-full h-3 overflow-hidden">
                    <motion.div
                      className="bg-white h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${(bufferSize / bufferMax) * 100}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <div className="text-xs mt-1 opacity-75">
                    {bufferSize >= bufferMax * 0.95
                      ? '✅ ¡Listo! Prediciendo...' 
                      : bufferSize >= bufferMax * 0.5
                        ? `⏳ Capturando movimiento... (${Math.floor((bufferSize / bufferMax) * 100)}%)`
                        : `📹 Iniciando captura... (${Math.floor((bufferSize / bufferMax) * 100)}%)`
                    }
                  </div>
                </div>
                
                {/* Indicador de tipo de predicción actual */}
                <div className="bg-white/20 rounded-lg p-3 text-center">
                  <div className="text-sm opacity-75 mb-1">Último modelo usado</div>
                  <div className="text-2xl font-bold">
                    {tipoPrediccion === 'dinamico' ? '🎬 Dinámico' : '📝 Estático'}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Estadísticas */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl shadow-2xl p-6"
            >
              <h3 className="text-lg font-semibold mb-4 text-gray-800">📊 Estadísticas</h3>
              <div className="space-y-3">
                {/* Categoría Activa */}
                <div className="p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg border-2 border-purple-200">
                  <div className="text-sm text-gray-600 mb-1">🎯 Categoría Activa</div>
                  <div className="font-bold text-purple-700 text-lg">
                    {CATEGORIAS[selectedCategory].nombre}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {CATEGORIAS[selectedCategory].clases 
                      ? `${CATEGORIAS[selectedCategory].clases.length} señas`
                      : 'Todas las señas disponibles'
                    }
                  </div>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Clases Totales</span>
                  <span className="font-bold text-purple-600">{clasesDisponibles}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Estado Backend</span>
                  <span className="font-bold">
                    {backendStatus === 'ready' ? '✅' : 
                     backendStatus === 'checking' ? '🔄' : '❌'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Modelo Dinámico</span>
                  <span className="font-bold">
                    {modeloDinamico ? '✅ Activo' : '❌ Desactivado'}
                  </span>
                </div>
                {isActive && (
                  <>
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="text-gray-600">FPS (Frames)</span>
                      <span className="font-bold text-blue-600">{fps}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <span className="text-gray-600">Predicciones/seg</span>
                      <span className="font-bold text-green-600">{predictionsPerSecond}</span>
                    </div>
                    <div className="p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                      <p className="text-xs text-gray-700">
                        ⚡ Throttling activo: 1 predicción cada {PREDICTION_INTERVAL}ms
                      </p>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Footer Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center text-white/80 text-sm"
        >
          <p>Procesamiento en tiempo real con MediaPipe • Backend con TensorFlow</p>
          <p className="mt-1">37 señas disponibles: Vocales (5) • Números 1-5 (5) • Abecedario completo (27 letras)</p>
        </motion.div>
      </div>
    </div>
  );
};

export default TraduccionBackend;
