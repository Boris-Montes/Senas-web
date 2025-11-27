// src/pages/ModuloDetalle.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import cursosService from '../services/cursosService';

const ModuloDetalle = () => {
  const { cursoId, moduloId } = useParams();
  const navigate = useNavigate();
  const [modulo, setModulo] = useState(null);
  const [lecciones, setLecciones] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchModuloDetalle();
  }, [moduloId]);

  const fetchModuloDetalle = async () => {
    try {
      setIsLoading(true);
      const [moduloRes, leccionesRes] = await Promise.all([
        cursosService.getModulo(moduloId),
        cursosService.getLecciones(moduloId),
      ]);

      setModulo(moduloRes.data);
      setLecciones(leccionesRes.data.results || leccionesRes.data);
    } catch (error) {
      console.error('Error fetching módulo:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg font-medium">Cargando módulo... 📖✨</p>
        </div>
      </div>
    );
  }

  if (!modulo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="text-8xl mb-6">😕</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Módulo no encontrado</h2>
          <p className="text-gray-600 mb-6">No pudimos encontrar el módulo que buscas</p>
          <button
            onClick={() => navigate(`/app/cursos/${cursoId}`)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
          >
            ← Volver al Curso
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
          className="flex items-center gap-3 text-sm mb-6 bg-white px-6 py-3 rounded-xl shadow-md w-fit"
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
          <span className="text-gray-800 font-bold">{modulo.nombre}</span>
        </motion.div>

        {/* Header del Módulo con gradiente */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 rounded-3xl p-8 md:p-12 text-white mb-8 shadow-2xl relative overflow-hidden"
        >
          {/* Decoración de fondo */}
          <div className="absolute top-0 right-0 text-9xl opacity-10">📚</div>
          <div className="absolute bottom-0 left-0 text-7xl opacity-10">✨</div>
          
          <div className="relative">
            <div className="text-5xl mb-4">📖</div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">{modulo.nombre}</h1>
            <p className="text-purple-100 text-lg mb-6 leading-relaxed max-w-3xl">
              {modulo.descripcion}
            </p>
            <div className="flex flex-wrap gap-3">
              <span className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold">
                📝 {lecciones.length} {lecciones.length === 1 ? 'Lección' : 'Lecciones'}
              </span>
              <span className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold">
                ⏱️ ~{lecciones.length * 20} minutos
              </span>
            </div>
          </div>
        </motion.div>

        {/* Lecciones del Módulo */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <span className="text-4xl">📚</span>
            Lecciones del Módulo
          </h2>

          {lecciones.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
              <div className="text-8xl mb-4">🚧</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                Contenido en construcción
              </h3>
              <p className="text-gray-600">
                Este módulo aún no tiene lecciones disponibles. ¡Vuelve pronto!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {lecciones.map((leccion, index) => (
                <motion.div
                  key={leccion.id_leccion}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all overflow-hidden group"
                >
                  <div className="p-6">
                    <div className="flex items-center gap-6">
                      {/* Número de lección */}
                      <div className="flex-shrink-0 w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg group-hover:scale-110 transition-transform">
                        {index + 1}
                      </div>

                      {/* Contenido */}
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-purple-600 transition-colors">
                          {leccion.titulo}
                        </h3>
                        <p className="text-gray-600 mb-3 leading-relaxed">
                          {leccion.contenido_texto?.substring(0, 150) || 'Contenido educativo sobre Lengua de Señas Colombiana'}
                          {leccion.contenido_texto?.length > 150 && '...'}
                        </p>
                        
                        {/* Metadata */}
                        <div className="flex flex-wrap gap-3">
                          <span className="flex items-center gap-1 text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-lg font-medium">
                            <span className="text-lg">📝</span>
                            {leccion.actividades_count || 0} actividades
                          </span>
                          {leccion.duracion_estimada && (
                            <span className="flex items-center gap-1 text-sm bg-purple-100 text-purple-700 px-3 py-1 rounded-lg font-medium">
                              <span className="text-lg">⏱️</span>
                              {leccion.duracion_estimada} min
                            </span>
                          )}
                          {leccion.completado && (
                            <span className="flex items-center gap-1 text-sm bg-green-100 text-green-700 px-3 py-1 rounded-lg font-bold">
                              <span className="text-lg">✓</span>
                              Completado
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Botón de acción */}
                      <button
                        onClick={() => navigate(`/app/cursos/${cursoId}/modulos/${moduloId}/lecciones/${leccion.id_leccion}`)}
                        className={`${
                          leccion.completado
                            ? 'bg-gradient-to-r from-green-600 to-teal-600'
                            : 'bg-gradient-to-r from-blue-600 to-purple-600'
                        } text-white px-8 py-4 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all whitespace-nowrap`}
                      >
                        {leccion.completado ? '✓ Revisar' : '▶️ Comenzar'}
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

export default ModuloDetalle;
