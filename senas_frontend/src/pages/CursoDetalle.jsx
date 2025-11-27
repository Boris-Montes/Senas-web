// src/pages/CursoDetalle.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import cursosService from '../services/cursosService';

const CursoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [curso, setCurso] = useState(null);
  const [modulos, setModulos] = useState([]);
  const [progreso, setProgreso] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchCursoDetalle();
  }, [id]);

  const fetchCursoDetalle = async () => {
    try {
      setIsLoading(true);
      console.log('🔍 Fetching curso con ID:', id);
      
      const [cursoRes, modulosRes, progresoRes] = await Promise.all([
        cursosService.getCurso(id),
        cursosService.getModulos(id),
        cursosService.getProgresoCurso(),
      ]);

      console.log('✅ Curso recibido:', cursoRes.data);
      console.log('✅ Módulos recibidos:', modulosRes.data);
      
      setCurso(cursoRes.data);
      setModulos(modulosRes.data.results || modulosRes.data);
      
      // Buscar el progreso de este curso específico
      const progresoCurso = (progresoRes.data.results || progresoRes.data).find(
        (p) => p.curso === parseInt(id)
      );
      setProgreso(progresoCurso);
    } catch (error) {
      console.error('❌ Error fetching curso:', error);
      console.error('❌ Error response:', error.response?.data);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg font-medium">Cargando curso... 📖✨</p>
        </div>
      </div>
    );
  }

  if (!curso) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="text-8xl mb-6">😕</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Curso no encontrado</h2>
          <p className="text-gray-600 mb-6">No pudimos encontrar el curso que buscas</p>
          <button
            onClick={() => navigate('/app/cursos')}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
          >
            ← Volver a Cursos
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
        {/* Botón Volver */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => navigate('/app/cursos')}
          className="mb-6 flex items-center gap-2 text-gray-700 hover:text-purple-600 font-semibold transition-colors group"
        >
          <span className="transform group-hover:-translate-x-1 transition-transform">←</span>
          Volver a Cursos
        </motion.button>

        {/* Header del Curso con gradiente y estadísticas */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-3xl p-8 md:p-12 text-white mb-8 shadow-2xl relative overflow-hidden"
        >
          {/* Decoración de fondo */}
          <div className="absolute top-0 right-0 text-9xl opacity-10">📚</div>
          <div className="absolute bottom-0 left-0 text-7xl opacity-10">✨</div>
          
          <div className="relative grid md:grid-cols-3 gap-6">
            {/* Información principal */}
            <div className="md:col-span-2">
              <span className={`inline-block px-4 py-2 rounded-full text-sm font-bold mb-4 ${
                curso.nivel === 'Básico' 
                  ? 'bg-green-400 text-green-900' 
                  : curso.nivel === 'Intermedio'
                  ? 'bg-yellow-400 text-yellow-900'
                  : 'bg-red-400 text-red-900'
              }`}>
                {curso.nivel}
              </span>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">{curso.nombre}</h1>
              <p className="text-blue-100 text-lg leading-relaxed">{curso.descripcion}</p>
              
              {/* Categorías */}
              {curso.categorias && curso.categorias.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {curso.categorias.map((cat) => (
                    <span
                      key={cat.id}
                      className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium"
                    >
                      {cat.nombre}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Card de progreso */}
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 text-center self-start">
              <div className="text-6xl mb-3">
                {progreso?.completado ? '🏆' : '🎯'}
              </div>
              <p className="text-sm text-blue-100 mb-2">Tu Progreso</p>
              <p className="text-5xl font-bold mb-2">
                {progreso?.completado ? '100%' : '0%'}
              </p>
              <p className="text-xs text-blue-100">
                {progreso?.completado ? '¡Curso Completado!' : 'Comienza tu aprendizaje'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Estadísticas rápidas */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          <div className="bg-white rounded-2xl p-6 shadow-lg text-center transform hover:scale-105 transition-all">
            <div className="text-4xl mb-2">📝</div>
            <p className="text-2xl font-bold text-gray-800">{modulos.length}</p>
            <p className="text-sm text-gray-600">Módulos</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-lg text-center transform hover:scale-105 transition-all">
            <div className="text-4xl mb-2">⏱️</div>
            <p className="text-2xl font-bold text-gray-800">~8h</p>
            <p className="text-sm text-gray-600">Duración</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-lg text-center transform hover:scale-105 transition-all">
            <div className="text-4xl mb-2">👥</div>
            <p className="text-2xl font-bold text-gray-800">1K+</p>
            <p className="text-sm text-gray-600">Estudiantes</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-lg text-center transform hover:scale-105 transition-all">
            <div className="text-4xl mb-2">⭐</div>
            <p className="text-2xl font-bold text-gray-800">4.8</p>
            <p className="text-sm text-gray-600">Calificación</p>
          </div>
        </motion.div>

        {/* Módulos del Curso */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <span className="text-4xl">📚</span>
            Módulos del Curso
          </h2>

          {modulos.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
              <div className="text-8xl mb-4">🚧</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                Contenido en construcción
              </h3>
              <p className="text-gray-600">
                Este curso aún no tiene módulos disponibles. ¡Vuelve pronto!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {modulos.map((modulo, index) => (
                <motion.div
                  key={modulo.id_modulo}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all overflow-hidden group"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1">
                        {/* Número del módulo */}
                        <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg flex-shrink-0 group-hover:scale-110 transition-transform">
                          {index + 1}
                        </div>
                        
                        {/* Contenido */}
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-purple-600 transition-colors">
                            {modulo.nombre}
                          </h3>
                          <p className="text-gray-600 leading-relaxed">
                            {modulo.descripcion}
                          </p>
                          
                          {/* Indicadores del módulo */}
                          <div className="flex flex-wrap gap-3 mt-4">
                            <span className="flex items-center gap-1 text-sm text-gray-500">
                              <span className="text-lg">📖</span>
                              {modulo.lecciones?.length || 0} lecciones
                            </span>
                            <span className="flex items-center gap-1 text-sm text-gray-500">
                              <span className="text-lg">⏱️</span>
                              ~45 min
                            </span>
                            {modulo.completado && (
                              <span className="flex items-center gap-1 text-sm text-green-600 font-semibold">
                                <span className="text-lg">✅</span>
                                Completado
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {/* Botón de acción */}
                      <button
                        onClick={() => navigate(`/app/cursos/${id}/modulos/${modulo.id_modulo}`)}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all whitespace-nowrap"
                      >
                        {modulo.completado ? 'Revisar' : 'Comenzar'} →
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

export default CursoDetalle;
