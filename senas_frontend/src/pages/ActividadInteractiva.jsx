// src/pages/ActividadInteractiva.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import cursosService from '../services/cursosService';

const ActividadInteractiva = () => {
  const { cursoId, moduloId, leccionId, actividadId } = useParams();
  const navigate = useNavigate();
  const [actividad, setActividad] = useState(null);
  const [respuesta, setRespuesta] = useState('');
  const [opcionSeleccionada, setOpcionSeleccionada] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchActividad();
  }, [actividadId]);

  const fetchActividad = async () => {
    try {
      setIsLoading(true);
      const response = await cursosService.getActividad(actividadId);
      setActividad(response.data);
    } catch (error) {
      console.error('Error fetching actividad:', error);
      toast.error('Error al cargar la actividad');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnviarRespuesta = async (e) => {
    e.preventDefault();
    
    // Validar según tipo de actividad
    const respuestaFinal = actividad.tipo_actividad === 'seleccion_multiple' 
      ? opcionSeleccionada 
      : respuesta.trim();
    
    if (!respuestaFinal) {
      toast.error('Por favor selecciona o ingresa una respuesta');
      return;
    }

    try {
      setEnviando(true);
      
      // DEBUG: Ver qué estamos enviando
      console.log('🔍 DEBUG Frontend:');
      console.log('   Tipo actividad:', actividad.tipo_actividad);
      console.log('   Opción seleccionada:', opcionSeleccionada);
      console.log('   Respuesta a enviar:', respuestaFinal);
      
      const response = await cursosService.enviarActividad(actividadId, {
        respuesta: respuestaFinal,
      });

      console.log('📥 Respuesta del servidor:', response.data);
      setResultado(response.data);
      
      if (response.data.correcto) {
        toast.success(`¡Correcto! +${response.data.puntos_ganados || actividad.puntos} puntos 🎉`);
      } else {
        toast.error('Respuesta incorrecta. Inténtalo de nuevo');
      }
    } catch (error) {
      console.error('Error enviando respuesta:', error);
      toast.error(error.response?.data?.error || 'Error al enviar la respuesta');
    } finally {
      setEnviando(false);
    }
  };

  const handleSiguienteActividad = () => {
    // Navegar de vuelta a la lección
    navigate(`/app/cursos/${cursoId}/modulos/${moduloId}/lecciones/${leccionId}`);
    toast.success('¡Actividad completada!');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg font-medium">Cargando actividad... ✏️✨</p>
        </div>
      </div>
    );
  }

  if (!actividad) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="text-8xl mb-6">😕</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Actividad no encontrada</h2>
          <p className="text-gray-600 mb-6">No pudimos encontrar la actividad que buscas</p>
          <button
            onClick={() => navigate(`/app/cursos/${cursoId}/modulos/${moduloId}/lecciones/${leccionId}`)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
          >
            ← Volver a la Lección
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Blobs de fondo animados */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative max-w-4xl mx-auto px-4 py-8">
        {/* Breadcrumb completo */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center gap-2 text-sm mb-6 bg-white px-6 py-3 rounded-xl shadow-md flex-wrap"
        >
          <button
            onClick={() => navigate('/app/cursos')}
            className="text-gray-600 hover:text-purple-600 font-medium transition-colors"
          >
            📚 Cursos
          </button>
          <span className="text-gray-400">→</span>
          <button
            onClick={() => navigate(`/app/cursos/${cursoId}`)}
            className="text-gray-600 hover:text-purple-600 font-medium transition-colors"
          >
            Curso
          </button>
          <span className="text-gray-400">→</span>
          <button
            onClick={() => navigate(`/app/cursos/${cursoId}/modulos/${moduloId}`)}
            className="text-gray-600 hover:text-purple-600 font-medium transition-colors"
          >
            Módulo
          </button>
          <span className="text-gray-400">→</span>
          <button
            onClick={() => navigate(`/app/cursos/${cursoId}/modulos/${moduloId}/lecciones/${leccionId}`)}
            className="text-gray-600 hover:text-purple-600 font-medium transition-colors"
          >
            Lección
          </button>
          <span className="text-gray-400">→</span>
          <span className="text-gray-800 font-bold">Actividad</span>
        </motion.div>

        {/* Header de la Actividad con gradiente */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-8 md:p-12 text-white mb-8 shadow-2xl relative overflow-hidden"
        >
          {/* Decoración de fondo */}
          <div className="absolute top-0 right-0 text-9xl opacity-10">✏️</div>
          <div className="absolute bottom-0 left-0 text-7xl opacity-10">🎯</div>
          
          <div className="relative grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <span className="inline-block px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-bold mb-4">
                {actividad.tipo_actividad === 'seleccion_multiple' && '✅ Selección Múltiple'}
                {actividad.tipo_actividad === 'pregunta_respuesta' && '✍️ Pregunta Abierta'}
                {actividad.tipo_actividad === 'completar_espacios' && '📝 Completar Espacios'}
              </span>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                {actividad.pregunta || 'Actividad Educativa'}
              </h1>
              <p className="text-purple-100 text-lg leading-relaxed">
                {actividad.tipo_actividad === 'seleccion_multiple' 
                  ? 'Selecciona la respuesta correcta entre las opciones presentadas.'
                  : 'Lee cuidadosamente y responde la pregunta con tus propias palabras.'}
              </p>
            </div>

            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 text-center self-start">
              <div className="text-6xl mb-2">🏆</div>
              <p className="text-sm text-purple-100 mb-1">Puntos Disponibles</p>
              <p className="text-5xl font-bold">{actividad.puntos || 10}</p>
            </div>
          </div>
        </motion.div>

        {/* Información de ayuda */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 mb-8"
        >
          <div className="flex items-start gap-4">
            <div className="text-4xl">�</div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-blue-900 mb-2">Consejo</h3>
              <p className="text-blue-800">
                Tómate tu tiempo para pensar antes de responder. Si te equivocas, 
                podrás intentarlo nuevamente. ¡El aprendizaje es un proceso!
              </p>
            </div>
          </div>
        </motion.div>

        {/* Pregunta y Opciones */}
        {!actividad.completado && !resultado && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white rounded-2xl shadow-xl mb-8 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-green-500 to-teal-600 p-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span className="text-3xl">❓</span>
                Pregunta
              </h2>
            </div>
            <div className="p-8">
              {/* Pregunta */}
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  {actividad.pregunta}
                </h3>
              </div>

              {/* Visualización de la Seña (Video o Imagen) */}
              {(actividad.url_video || actividad.url_imagen) && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className="mb-8 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-200"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-2xl">👁️</span>
                    <h4 className="text-lg font-bold text-purple-900">Observa la seña:</h4>
                  </div>
                  
                  <div className="aspect-video bg-gray-900 rounded-xl overflow-hidden shadow-lg relative">
                    {actividad.url_video ? (
                      // Si es video de YouTube, usar iframe con parámetros para ocultar sugerencias
                      actividad.url_video.includes('youtube.com') || actividad.url_video.includes('youtu.be') ? (
                        <>
                          <iframe
                            src={`${actividad.url_video}?rel=0&modestbranding=1&controls=1&showinfo=0&fs=1&iv_load_policy=3&disablekb=0&loop=1`}
                            title="Video de la seña"
                            className="w-full h-full"
                            style={{ marginTop: '-60px', height: 'calc(100% + 60px)' }}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          ></iframe>
                          {/* Capa para ocultar la barra superior del video */}
                          <div className="absolute top-0 left-0 right-0 h-[60px] bg-gray-900 pointer-events-none z-10"></div>
                        </>
                      ) : (
                        // Para videos locales usar <video>
                        <video
                          controls
                          autoPlay
                          loop
                          className="w-full h-full object-cover"
                          src={actividad.url_video}
                        >
                          Tu navegador no soporta el elemento de video.
                        </video>
                      )
                    ) : actividad.url_imagen ? (
                      <img
                        src={actividad.url_imagen}
                        alt="Seña"
                        className="w-full h-full object-contain bg-white"
                      />
                    ) : null}
                  </div>
                  
                  <p className="text-sm text-purple-700 mt-3 text-center font-medium">
                    {actividad.url_video && (actividad.url_video.includes('youtube.com') || actividad.url_video.includes('youtu.be')) ? (
                      <>▶️ Video de YouTube - Usa los controles para pausar y reproducir</>
                    ) : (
                      <>⏸️ Puedes pausar y reproducir el video las veces que necesites</>
                    )}
                  </p>
                </motion.div>
              )}

              <form onSubmit={handleEnviarRespuesta}>
                {/* Opciones de Selección Múltiple */}
                {actividad.tipo_actividad === 'seleccion_multiple' && actividad.opciones && (
                  <div className="space-y-3 mb-8">
                    {actividad.opciones.map((opcion, index) => {
                      const letra = String.fromCharCode(65 + index); // A, B, C, D...
                      return (
                        <motion.button
                          key={index}
                          type="button"
                          onClick={() => setOpcionSeleccionada(opcion)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`w-full p-6 rounded-2xl border-2 text-left transition-all font-medium text-lg ${
                            opcionSeleccionada === opcion
                              ? 'border-purple-600 bg-purple-50 shadow-lg'
                              : 'border-gray-200 bg-white hover:border-purple-300 hover:bg-purple-25 shadow-md'
                          }`}
                          disabled={enviando}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all font-bold text-lg ${
                              opcionSeleccionada === opcion
                                ? 'border-purple-600 bg-purple-600 text-white'
                                : 'border-gray-400 bg-gray-50 text-gray-600'
                            }`}>
                              {opcionSeleccionada === opcion ? (
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                                </svg>
                              ) : (
                                letra
                              )}
                            </div>
                            <span className={`flex-1 ${
                              opcionSeleccionada === opcion ? 'text-purple-900 font-semibold' : 'text-gray-700'
                            }`}>
                              {opcion}
                            </span>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                )}

                {/* Respuesta Abierta */}
                {(actividad.tipo_actividad === 'pregunta_respuesta' || actividad.tipo_actividad === 'completar_espacios') && (
                  <div className="mb-8">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Escribe tu respuesta:
                    </label>
                    <textarea
                      value={respuesta}
                      onChange={(e) => setRespuesta(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all min-h-[150px] resize-none text-lg"
                      placeholder="Escribe aquí tu respuesta..."
                      disabled={enviando}
                    />
                  </div>
                )}

                {/* Botones */}
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={enviando || (!opcionSeleccionada && !respuesta.trim())}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                  >
                    {enviando ? (
                      <>
                        <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-white"></div>
                        <span>Enviando...</span>
                      </>
                    ) : (
                      <>
                        <span>📤</span>
                        <span>Enviar Respuesta</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/app/cursos/${cursoId}/modulos/${moduloId}/lecciones/${leccionId}`)}
                    className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                  >
                    ✕ Cancelar
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}

        {/* Resultado */}
        {resultado && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className={`rounded-2xl shadow-2xl overflow-hidden ${
              resultado.correcto
                ? 'bg-gradient-to-br from-green-50 to-teal-50 border-4 border-green-400'
                : 'bg-gradient-to-br from-red-50 to-pink-50 border-4 border-red-400'
            }`}
          >
            <div className="p-12 text-center">
              <div className="text-8xl mb-6">
                {resultado.correcto ? '🎉' : '😔'}
              </div>
              <h2 className={`text-4xl font-bold mb-4 ${resultado.correcto ? 'text-green-600' : 'text-red-600'}`}>
                {resultado.correcto ? '¡Respuesta Correcta!' : 'Respuesta Incorrecta'}
              </h2>
              
              {resultado.correcto && (
                <div className="mb-6">
                  <span className="inline-block px-8 py-3 bg-yellow-400 text-yellow-900 rounded-full text-xl font-bold shadow-lg">
                    +{resultado.puntos_ganados} puntos ganados �
                  </span>
                </div>
              )}

              {resultado.feedback && (
                <div className="bg-white rounded-xl p-6 mb-6 shadow-lg max-w-2xl mx-auto">
                  <p className="text-gray-800 text-lg">{resultado.feedback}</p>
                </div>
              )}

              {resultado.respuesta_correcta && !resultado.correcto && (
                <div className="bg-white rounded-xl p-6 mb-6 shadow-lg max-w-2xl mx-auto">
                  <p className="text-sm text-gray-500 mb-2 font-medium">Respuesta correcta:</p>
                  <p className="text-gray-900 text-lg font-semibold">{resultado.respuesta_correcta}</p>
                </div>
              )}

              <div className="flex gap-4 justify-center mt-8">
                {resultado.correcto ? (
                  <button
                    onClick={handleSiguienteActividad}
                    className="bg-gradient-to-r from-green-600 to-teal-600 text-white px-10 py-4 rounded-xl font-bold text-lg hover:shadow-lg transform hover:scale-105 transition-all"
                  >
                    Continuar →
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setResultado(null);
                        setRespuesta('');
                        setOpcionSeleccionada(null);
                      }}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl font-bold hover:shadow-lg transform hover:scale-105 transition-all"
                    >
                      🔄 Intentar de Nuevo
                    </button>
                    <button
                      onClick={handleSiguienteActividad}
                      className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                    >
                      ⏭️ Saltar
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Actividad ya completada */}
        {actividad.completado && !resultado && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-gradient-to-br from-green-50 to-teal-50 border-4 border-green-400 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="p-12 text-center">
              <div className="text-8xl mb-6">✅</div>
              <h2 className="text-4xl font-bold text-green-600 mb-4">
                ¡Ya completaste esta actividad!
              </h2>
              <p className="text-gray-700 text-lg mb-8">
                Puedes revisarla o continuar con las siguientes actividades
              </p>
              <button
                onClick={() => navigate(`/app/cursos/${cursoId}/modulos/${moduloId}/lecciones/${leccionId}`)}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-10 py-4 rounded-xl font-bold text-lg hover:shadow-lg transform hover:scale-105 transition-all"
              >
                ← Volver a la Lección
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ActividadInteractiva;
