// src/pages/Comunidad.jsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import comunidadService from '../services/comunidadService';
import useAuthStore from '../stores/authStore';

const Comunidad = () => {
  const { user } = useAuthStore();
  const [foros, setForos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateForo, setShowCreateForo] = useState(false);
  const [newForo, setNewForo] = useState({ titulo: '', descripcion: '' });

  useEffect(() => {
    fetchForos();
  }, []);

  const fetchForos = async () => {
    try {
      setIsLoading(true);
      const response = await comunidadService.getForos();
      setForos(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching foros:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateForo = async (e) => {
    e.preventDefault();
    try {
      await comunidadService.crearForo(newForo);
      setNewForo({ titulo: '', descripcion: '' });
      setShowCreateForo(false);
      fetchForos();
    } catch (error) {
      console.error('Error creating foro:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg font-medium">Cargando comunidad... 👥✨</p>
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

      {/* Header con gradiente */}
      <div className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white py-16 mb-8">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex justify-between items-center"
          >
            <div>
              <h1 className="text-5xl font-bold mb-2 flex items-center gap-3">
                <span className="text-6xl">👥</span>
                Comunidad
              </h1>
              <p className="text-xl text-blue-100">
                Comparte, aprende y conecta con otros estudiantes de LSC
              </p>
            </div>
            <button
              onClick={() => setShowCreateForo(!showCreateForo)}
              className="bg-white text-purple-600 px-8 py-4 rounded-2xl font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all flex items-center gap-2"
            >
              <span className="text-2xl">{showCreateForo ? '✕' : '➕'}</span>
              {showCreateForo ? 'Cancelar' : 'Crear Foro'}
            </button>
          </motion.div>
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 pb-16">
        {/* Formulario Crear Foro */}
        {showCreateForo && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl shadow-2xl mb-8 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-green-500 to-teal-600 p-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span className="text-3xl">✨</span>
                Crear Nuevo Foro
              </h2>
            </div>
            <div className="p-8">
              <form onSubmit={handleCreateForo} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Título del Foro
                  </label>
                  <input
                    type="text"
                    value={newForo.titulo}
                    onChange={(e) => setNewForo({ ...newForo, titulo: e.target.value })}
                    required
                    placeholder="¿De qué quieres hablar?"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Descripción
                  </label>
                  <textarea
                    value={newForo.descripcion}
                    onChange={(e) => setNewForo({ ...newForo, descripcion: e.target.value })}
                    rows="5"
                    placeholder="Describe de qué trata tu foro..."
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all resize-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transform hover:scale-105 transition-all"
                >
                  🚀 Publicar Foro
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {/* Lista de Foros */}
        {foros.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center py-20"
          >
            <div className="text-9xl mb-6">💬</div>
            <h3 className="text-3xl font-bold text-gray-800 mb-4">
              ¡La comunidad está esperándote!
            </h3>
            <p className="text-gray-600 text-lg mb-8">
              No hay foros disponibles. Sé el primero en crear uno y comienza la conversación
            </p>
            <button
              onClick={() => setShowCreateForo(true)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-10 py-4 rounded-xl font-semibold text-lg hover:shadow-lg transform hover:scale-105 transition-all inline-flex items-center gap-2"
            >
              <span className="text-2xl">➕</span>
              Crear Primer Foro
            </button>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {foros.map((foro, index) => (
              <motion.div
                key={foro.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all overflow-hidden group"
              >
                <div className="p-8">
                  <div className="flex justify-between items-start gap-6">
                    {/* Icono decorativo */}
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg flex-shrink-0 group-hover:scale-110 transition-transform">
                      💬
                    </div>

                    {/* Contenido */}
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-purple-600 transition-colors">
                        {foro.titulo}
                      </h3>
                      <p className="text-gray-600 text-lg leading-relaxed mb-4">
                        {foro.descripcion}
                      </p>
                      
                      {/* Metadatos */}
                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg">
                          <span className="text-2xl">👤</span>
                          <span className="font-medium text-gray-700">
                            {foro.creador?.username || 'Usuario'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg">
                          <span className="text-2xl">📅</span>
                          <span className="text-gray-600">
                            {new Date(foro.fecha_creacion).toLocaleDateString('es-CO', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                        {foro.num_comentarios !== undefined && (
                          <div className="flex items-center gap-2 bg-purple-100 px-4 py-2 rounded-lg">
                            <span className="text-2xl">💭</span>
                            <span className="font-semibold text-purple-700">
                              {foro.num_comentarios} comentario{foro.num_comentarios !== 1 ? 's' : ''}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Botón de acción */}
                    <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all whitespace-nowrap self-center">
                      Ver Foro →
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Comunidad;
