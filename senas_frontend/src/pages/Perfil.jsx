// src/pages/Perfil.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import useAuthStore from '../stores/authStore';
import gamificacionService from '../services/gamificacionService';

const Perfil = () => {
  const { user, updateProfile, isLoading } = useAuthStore();
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    telefono: '',
    fecha_nacimiento: '',
    biografia: '',
    genero: '',
    pais: '',
    ciudad: '',
    idioma_preferido: 'es-co',
    nivel_educativo: '',
    ocupacion: '',
  });
  const [puntos, setPuntos] = useState(null);
  const [insignias, setInsignias] = useState([]);

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        telefono: user.telefono || '',
        fecha_nacimiento: user.fecha_nacimiento || '',
        biografia: user.biografia || '',
        genero: user.genero || '',
        pais: user.pais || '',
        ciudad: user.ciudad || '',
        idioma_preferido: user.idioma_preferido || 'es-co',
        nivel_educativo: user.nivel_educativo || '',
        ocupacion: user.ocupacion || '',
      });
    }

    fetchGamificacion();
  }, [user]);

  const fetchGamificacion = async () => {
    try {
      const [puntosRes, insigniasRes] = await Promise.all([
        gamificacionService.getPuntosUsuario(),
        gamificacionService.getInsigniasUsuario(),
      ]);

      setPuntos(puntosRes.data.results?.[0] || puntosRes.data);
      setInsignias(insigniasRes.data.results || insigniasRes.data);
    } catch (error) {
      console.error('Error fetching gamificación:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await updateProfile(formData);
    if (result.success) {
      toast.success('Perfil actualizado correctamente');
      setEditMode(false);
    } else {
      toast.error('Error al actualizar el perfil');
    }
  };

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
        <div className="relative max-w-4xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <div className="text-6xl mb-4">👤</div>
            <h1 className="text-5xl font-bold mb-2">
              {user?.first_name} {user?.last_name}
            </h1>
            <p className="text-xl text-blue-100">@{user?.username}</p>
          </motion.div>
        </div>
      </div>

      <div className="relative max-w-4xl mx-auto px-4 pb-16">
        {/* Estadísticas destacadas */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 -mt-16"
        >
          <div className="bg-white rounded-2xl shadow-xl p-6 text-center border-t-4 border-blue-500 transform hover:scale-105 transition-all">
            <div className="text-5xl mb-3">🏆</div>
            <p className="text-gray-600 text-sm font-medium mb-1">Puntos Totales</p>
            <p className="text-4xl font-bold text-blue-600">{puntos?.puntos || 0}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6 text-center border-t-4 border-purple-500 transform hover:scale-105 transition-all">
            <div className="text-5xl mb-3">⭐</div>
            <p className="text-gray-600 text-sm font-medium mb-1">Nivel Actual</p>
            <p className="text-2xl font-bold text-purple-600">
              {puntos?.nivel_actual?.nombre || 'Principiante'}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6 text-center border-t-4 border-green-500 transform hover:scale-105 transition-all">
            <div className="text-5xl mb-3">🎖️</div>
            <p className="text-gray-600 text-sm font-medium mb-1">Insignias Ganadas</p>
            <p className="text-4xl font-bold text-green-600">{insignias?.length || 0}</p>
          </div>
        </motion.div>

        {/* Información Personal */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-xl mb-8 overflow-hidden"
        >
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 flex justify-between items-center">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <span className="text-3xl">📝</span>
              Información Personal
            </h2>
            <button
              onClick={() => setEditMode(!editMode)}
              className="bg-white text-purple-600 px-6 py-2 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
            >
              {editMode ? '✕ Cancelar' : '✏️ Editar'}
            </button>
          </div>

          <div className="p-8">
            {editMode ? (
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Datos Básicos */}
                <div>
                  <h4 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                    <span className="text-2xl">👤</span>
                    Datos Básicos
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre</label>
                      <input
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Apellido</label>
                      <input
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                      <input
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Teléfono</label>
                      <input
                        name="telefono"
                        type="tel"
                        value={formData.telefono}
                        onChange={handleChange}
                        placeholder="+57 300 1234567"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Fecha de Nacimiento</label>
                      <input
                        name="fecha_nacimiento"
                        type="date"
                        value={formData.fecha_nacimiento}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Género</label>
                      <select
                        name="genero"
                        value={formData.genero}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all appearance-none bg-white cursor-pointer"
                      >
                        <option value="">Selecciona...</option>
                        <option value="masculino">Masculino</option>
                        <option value="femenino">Femenino</option>
                        <option value="otro">Otro</option>
                        <option value="no_decir">Prefiero no decir</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Ubicación */}
                <div>
                  <h4 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                    <span className="text-2xl">📍</span>
                    Ubicación
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">País</label>
                      <input
                        name="pais"
                        value={formData.pais}
                        onChange={handleChange}
                        placeholder="Colombia"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Ciudad</label>
                      <input
                        name="ciudad"
                        value={formData.ciudad}
                        onChange={handleChange}
                        placeholder="Bogotá"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Educación */}
                <div>
                  <h4 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                    <span className="text-2xl">🎓</span>
                    Educación y Trabajo
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Nivel Educativo</label>
                      <select
                        name="nivel_educativo"
                        value={formData.nivel_educativo}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all appearance-none bg-white cursor-pointer"
                      >
                        <option value="">Selecciona...</option>
                        <option value="primaria">Primaria</option>
                        <option value="secundaria">Secundaria</option>
                        <option value="tecnico">Técnico</option>
                        <option value="universitario">Universitario</option>
                        <option value="posgrado">Posgrado</option>
                        <option value="otro">Otro</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Ocupación</label>
                      <input
                        name="ocupacion"
                        value={formData.ocupacion}
                        onChange={handleChange}
                        placeholder="Estudiante, Profesor, etc."
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Idioma Preferido</label>
                      <select
                        name="idioma_preferido"
                        value={formData.idioma_preferido}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all appearance-none bg-white cursor-pointer"
                      >
                        <option value="es-co">Español (Colombia)</option>
                        <option value="en">English</option>
                        <option value="es">Español (General)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Biografía */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <span className="text-2xl">📖</span>
                    Biografía
                  </label>
                  <textarea
                    name="biografia"
                    value={formData.biografia}
                    onChange={handleChange}
                    rows={4}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all resize-none"
                    placeholder="Cuéntanos un poco sobre ti..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? '⏳ Guardando...' : '💾 Guardar Cambios'}
                </button>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <p className="text-sm text-gray-500 mb-1 font-medium">Nombre Completo</p>
                    <p className="text-lg font-bold text-gray-800">
                      {user?.first_name} {user?.last_name}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <p className="text-sm text-gray-500 mb-1 font-medium">Usuario</p>
                    <p className="text-lg font-bold text-gray-800">{user?.username}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <p className="text-sm text-gray-500 mb-1 font-medium">Email</p>
                    <p className="text-lg font-bold text-gray-800">{user?.email}</p>
                  </div>
                  {user?.telefono && (
                    <div className="bg-gray-50 p-4 rounded-xl">
                      <p className="text-sm text-gray-500 mb-1 font-medium">Teléfono</p>
                      <p className="text-lg font-bold text-gray-800">{user.telefono}</p>
                    </div>
                  )}
                  {user?.fecha_nacimiento && (
                    <div className="bg-gray-50 p-4 rounded-xl">
                      <p className="text-sm text-gray-500 mb-1 font-medium">Fecha de Nacimiento</p>
                      <p className="text-lg font-bold text-gray-800">
                        {new Date(user.fecha_nacimiento).toLocaleDateString('es-CO')}
                      </p>
                    </div>
                  )}
                  {user?.genero && (
                    <div className="bg-gray-50 p-4 rounded-xl">
                      <p className="text-sm text-gray-500 mb-1 font-medium">Género</p>
                      <p className="text-lg font-bold text-gray-800 capitalize">
                        {user.genero.replace('_', ' ')}
                      </p>
                    </div>
                  )}
                  {(user?.pais || user?.ciudad) && (
                    <div className="bg-gray-50 p-4 rounded-xl">
                      <p className="text-sm text-gray-500 mb-1 font-medium">Ubicación</p>
                      <p className="text-lg font-bold text-gray-800">
                        {user.ciudad && `${user.ciudad}, `}
                        {user.pais}
                      </p>
                    </div>
                  )}
                  {user?.nivel_educativo && (
                    <div className="bg-gray-50 p-4 rounded-xl">
                      <p className="text-sm text-gray-500 mb-1 font-medium">Nivel Educativo</p>
                      <p className="text-lg font-bold text-gray-800 capitalize">{user.nivel_educativo}</p>
                    </div>
                  )}
                  {user?.ocupacion && (
                    <div className="bg-gray-50 p-4 rounded-xl">
                      <p className="text-sm text-gray-500 mb-1 font-medium">Ocupación</p>
                      <p className="text-lg font-bold text-gray-800">{user.ocupacion}</p>
                    </div>
                  )}
                  {user?.idioma_preferido && (
                    <div className="bg-gray-50 p-4 rounded-xl">
                      <p className="text-sm text-gray-500 mb-1 font-medium">Idioma Preferido</p>
                      <p className="text-lg font-bold text-gray-800">{user.idioma_preferido}</p>
                    </div>
                  )}
                </div>
                {user?.biografia && (
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl border-l-4 border-purple-500">
                    <p className="text-sm text-gray-500 mb-2 font-medium">Biografía</p>
                    <p className="text-lg text-gray-800 leading-relaxed">{user.biografia}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>

        {/* Insignias */}
        {insignias.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white rounded-2xl shadow-xl overflow-hidden"
          >
            <div className="bg-gradient-to-r from-yellow-500 to-orange-600 p-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span className="text-3xl">🏅</span>
                Mis Insignias
              </h2>
            </div>
            <div className="p-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {insignias.map((insigniaUsuario, index) => {
                  // Manejar ambas estructuras de datos
                  const insignia = insigniaUsuario.insignia || insigniaUsuario;
                  const fechaObtenida = insigniaUsuario.fecha_obtenida || insigniaUsuario.fecha_obtencion;
                  
                  return (
                    <motion.div
                      key={insigniaUsuario.id || index}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: 0.4 + index * 0.1 }}
                      className="text-center p-6 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl border-2 border-yellow-200 hover:shadow-xl hover:scale-105 transition-all"
                    >
                      {insignia.imagen ? (
                        <img
                          src={insignia.imagen}
                          alt={insignia.nombre}
                          className="w-20 h-20 mx-auto mb-3"
                        />
                      ) : (
                        <div className="text-6xl mb-3">🏅</div>
                      )}
                      <p className="font-bold text-sm text-gray-800 mb-1">
                        {insignia.nombre}
                      </p>
                      <p className="text-xs text-gray-500">
                        {fechaObtenida ? new Date(fechaObtenida).toLocaleDateString('es-CO') : 'Fecha desconocida'}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Perfil;
