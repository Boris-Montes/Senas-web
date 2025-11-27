// src/pages/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useAuthStore from '../stores/authStore';
import cursosService from '../services/cursosService';
import gamificacionService from '../services/gamificacionService';

const Dashboard = () => {
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [cursos, setCursos] = useState([]);
  const [puntos, setPuntos] = useState(null);
  const [insignias, setInsignias] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [cursosRes, puntosRes, insigniasRes] = await Promise.all([
          cursosService.getCursos({ page_size: 6 }),
          gamificacionService.getPuntosUsuario(),
          gamificacionService.getInsigniasUsuario(),
        ]);

        setCursos(cursosRes.data.results || cursosRes.data);
        setPuntos(puntosRes.data.results?.[0] || puntosRes.data);
        setInsignias(insigniasRes.data.results || insigniasRes.data);
      } catch (error) {
        console.error('Error cargando datos del dashboard:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-700 font-semibold">Cargando tu dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header con gradiente mejorado */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white py-12 px-4 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-5 left-10 text-9xl">👋</div>
          <div className="absolute bottom-5 right-10 text-9xl">🎓</div>
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-3">
              ¡Hola, {user?.first_name || user?.username}! 👋
            </h1>
            <p className="text-xl text-blue-100">
              Continúa tu camino hacia el dominio de la Lengua de Señas Colombiana
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Grid - Mejorado */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 -mt-16 relative z-20">
          {/* Puntos */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition transform hover:-translate-y-2 border-t-4 border-blue-500"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="text-5xl">🏆</div>
              <div className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm font-bold">
                Total
              </div>
            </div>
            <p className="text-gray-600 text-sm font-semibold mb-2">Puntos</p>
            <p className="text-4xl font-bold text-blue-600 mb-2">
              {puntos?.puntos?.toLocaleString() || 0}
            </p>
            {puntos?.nivel_nombre && (
              <div className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                <span>⭐</span>
                <span>{puntos.nivel_nombre}</span>
              </div>
            )}
          </motion.div>

          {/* Insignias */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition transform hover:-translate-y-2 border-t-4 border-purple-500"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="text-5xl">🎖️</div>
              <div className="bg-purple-100 text-purple-600 px-3 py-1 rounded-full text-sm font-bold">
                Logros
              </div>
            </div>
            <p className="text-gray-600 text-sm font-semibold mb-2">Insignias</p>
            <p className="text-4xl font-bold text-purple-600">
              {insignias?.length || 0}
            </p>
            <p className="text-sm text-gray-500 mt-2">¡Sigue coleccionando!</p>
          </motion.div>

          {/* Racha */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition transform hover:-translate-y-2 border-t-4 border-orange-500"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="text-5xl">🔥</div>
              <div className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-sm font-bold">
                Racha
              </div>
            </div>
            <p className="text-gray-600 text-sm font-semibold mb-2">Días Consecutivos</p>
            <p className="text-4xl font-bold text-orange-600">
              {puntos?.login_streak || 0}
            </p>
            <p className="text-sm text-gray-500 mt-2">¡No pierdas la racha!</p>
          </motion.div>

          {/* Cursos Activos */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition transform hover:-translate-y-2 border-t-4 border-green-500"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="text-5xl">📚</div>
              <div className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm font-bold">
                Activos
              </div>
            </div>
            <p className="text-gray-600 text-sm font-semibold mb-2">Cursos</p>
            <p className="text-4xl font-bold text-green-600">
              {cursos?.length || 0}
            </p>
            <p className="text-sm text-gray-500 mt-2">Disponibles para ti</p>
          </motion.div>
        </div>

        {/* Insignias Section */}
        {insignias.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl p-8 shadow-xl mb-8"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <span className="text-3xl">🏆</span>
                Tus Insignias
              </h2>
              <span className="bg-purple-100 text-purple-600 px-4 py-2 rounded-full text-sm font-bold">
                {insignias.length} desbloqueadas
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {insignias.slice(0, 6).map((insignia, index) => (
                <motion.div
                  key={insignia.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 text-center hover:shadow-lg transition border-2 border-yellow-200"
                >
                  {insignia.insignia_imagen ? (
                    <img
                      src={insignia.insignia_imagen}
                      alt={insignia.insignia_nombre}
                      className="w-16 h-16 mx-auto mb-2"
                    />
                  ) : (
                    <div className="text-5xl mb-2">🏅</div>
                  )}
                  <p className="text-xs font-bold text-gray-800">
                    {insignia.insignia_nombre}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(insignia.fecha_obtencion).toLocaleDateString()}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Cursos Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-2xl p-8 shadow-xl"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <span className="text-3xl">📚</span>
              Cursos Disponibles
            </h2>
            <button
              onClick={() => navigate('/app/cursos')}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition font-semibold"
            >
              Ver Todos →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cursos.map((curso, index) => (
              <motion.div
                key={curso.id_curso}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => navigate(`/app/cursos/${curso.id_curso}`)}
                className="group bg-gradient-to-br from-gray-50 to-white rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition cursor-pointer border border-gray-200"
              >
                {curso.imagen_url && (
                  <div className="relative overflow-hidden h-48">
                    <img
                      src={curso.imagen_url}
                      alt={curso.nombre}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                    />
                    <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full text-sm font-bold text-blue-600 shadow-lg">
                      {curso.nivel}
                    </div>
                  </div>
                )}
                <div className="p-6">
                  <h3 className="font-bold text-lg text-gray-800 mb-2 group-hover:text-blue-600 transition">
                    {curso.nombre}
                  </h3>
                  <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                    {curso.descripcion}
                  </p>
                  <button className="w-full py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-semibold hover:from-blue-600 hover:to-purple-600 transition">
                    Comenzar Curso →
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
