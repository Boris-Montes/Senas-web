// src/pages/LeccionDetalle.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import cursosService from '../services/cursosService';

const LeccionDetalle = () => {
  const { cursoId, moduloId, leccionId } = useParams();
  const navigate = useNavigate();
  const [leccion, setLeccion] = useState(null);
  const [actividades, setActividades] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchLeccionDetalle();
  }, [leccionId]);

  const fetchLeccionDetalle = async () => {
    try {
      setIsLoading(true);
      const [leccionRes, actividadesRes] = await Promise.all([
        cursosService.getLeccion(leccionId),
        cursosService.getActividades(leccionId),
      ]);

      setLeccion(leccionRes.data);
      setActividades(actividadesRes.data.results || actividadesRes.data);
    } catch (error) {
      console.error('Error fetching lección:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTipoActividadIcon = (tipo) => {
    const icons = {
      video: '🎥',
      quiz: '❓',
      practica: '✍️',
      lectura: '📖',
      ejercicio: '💪',
    };
    return icons[tipo?.toLowerCase()] || '📝';
  };

  const getTipoActividadColor = (tipo) => {
    const colors = {
      video: 'bg-red-100 text-red-600',
      quiz: 'bg-yellow-100 text-yellow-600',
      practica: 'bg-green-100 text-green-600',
      lectura: 'bg-blue-100 text-blue-600',
      ejercicio: 'bg-purple-100 text-purple-600',
    };
    return colors[tipo?.toLowerCase()] || 'bg-gray-100 text-gray-600';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg font-medium">Cargando lección... 📚✨</p>
        </div>
      </div>
    );
  }

  if (!leccion) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="text-8xl mb-6">😕</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Lección no encontrada</h2>
          <p className="text-gray-600 mb-6">No pudimos encontrar la lección que buscas</p>
          <button
            onClick={() => navigate(`/app/cursos/${cursoId}/modulos/${moduloId}`)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
          >
            ← Volver al Módulo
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

      <div className="relative max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center gap-3 text-sm mb-6 bg-white px-6 py-3 rounded-xl shadow-md flex-wrap"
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
          <span className="text-gray-800 font-bold">{leccion.nombre}</span>
        </motion.div>

        {/* Header de la Lección con gradiente */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-green-600 via-teal-600 to-cyan-600 rounded-3xl p-8 md:p-12 text-white mb-8 shadow-2xl relative overflow-hidden"
        >
          {/* Decoración de fondo */}
          <div className="absolute top-0 right-0 text-9xl opacity-10">📖</div>
          <div className="absolute bottom-0 left-0 text-7xl opacity-10">✨</div>
          
          <div className="relative grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <div className="text-5xl mb-4">📚</div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">{leccion.nombre}</h1>
              <p className="text-green-100 text-lg mb-6 leading-relaxed">
                {leccion.descripcion}
              </p>
              
              <div className="flex flex-wrap gap-3">
                <span className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold">
                  ✏️ {actividades.length} {actividades.length === 1 ? 'Actividad' : 'Actividades'}
                </span>
                {leccion.duracion_estimada && (
                  <span className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold">
                    ⏱️ {leccion.duracion_estimada} min
                  </span>
                )}
              </div>
            </div>

            {leccion.completado && (
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 text-center self-start">
                <div className="text-6xl mb-2">✅</div>
                <p className="text-sm text-green-100 mb-1">Estado</p>
                <p className="text-xl font-bold">Completado</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Contenido de la Lección */}
        {leccion.contenido && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white rounded-2xl shadow-xl mb-8 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span className="text-3xl">📖</span>
                Contenido de la Lección
              </h2>
            </div>
            <div className="p-8">
              <div className="prose max-w-none text-gray-700 text-lg leading-relaxed whitespace-pre-wrap">
                {leccion.contenido}
              </div>
            </div>
          </motion.div>
        )}

        {/* Actividades */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <span className="text-4xl">✏️</span>
            Actividades de la Lección
          </h2>

          {actividades.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
              <div className="text-8xl mb-4">🚧</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                Actividades en construcción
              </h3>
              <p className="text-gray-600">
                Esta lección aún no tiene actividades disponibles. ¡Vuelve pronto!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {actividades.map((actividad, index) => (
                <motion.div
                  key={actividad.id_actividad}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all overflow-hidden group"
                >
                  <div className="p-6">
                    {/* Header de la actividad */}
                    <div className="flex items-start gap-4 mb-4">
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg ${getTipoActividadColor(actividad.tipo_actividad)} group-hover:scale-110 transition-transform`}>
                        {getTipoActividadIcon(actividad.tipo_actividad)}
                      </div>
                      <div className="flex-1">
                        <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold mb-2">
                          {actividad.tipo_actividad}
                        </span>
                        <h3 className="text-xl font-bold text-gray-800 group-hover:text-purple-600 transition-colors">
                          Actividad {index + 1}
                        </h3>
                        <p className="text-lg font-semibold text-gray-700 mt-1">
                          {actividad.nombre}
                        </p>
                      </div>
                    </div>

                    {/* Descripción */}
                    <p className="text-gray-600 mb-4 line-clamp-3 leading-relaxed">
                      {actividad.descripcion}
                    </p>

                    {/* Metadata y Botón */}
                    <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                      <div className="flex gap-2">
                        {actividad.puntos_otorgados > 0 && (
                          <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-lg text-sm font-bold">
                            🏆 {actividad.puntos_otorgados} pts
                          </span>
                        )}
                        {actividad.completado && (
                          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm font-bold">
                            ✓ Hecho
                          </span>
                        )}
                      </div>
                      
                      <button
                        onClick={() => navigate(`/app/cursos/${cursoId}/modulos/${moduloId}/lecciones/${leccionId}/actividades/${actividad.id_actividad}`)}
                        className={`${
                          actividad.completado
                            ? 'bg-gradient-to-r from-green-600 to-teal-600'
                            : 'bg-gradient-to-r from-blue-600 to-purple-600'
                        } text-white px-6 py-2 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all text-sm whitespace-nowrap`}
                      >
                        {actividad.completado ? '↻ Revisar' : '▶️ Comenzar'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default LeccionDetalle;
