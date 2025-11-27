// src/pages/Cursos.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import cursosService from '../services/cursosService';

const Cursos = () => {
  const navigate = useNavigate();
  const [cursos, setCursos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    nivel: '',
    categoria: '',
    search: '',
  });

  useEffect(() => {
    fetchCursos();
    fetchCategorias();
  }, []);

  const fetchCursos = async () => {
    try {
      setIsLoading(true);
      console.log('🔍 Fetching cursos con filtros:', filtros);
      const response = await cursosService.getCursos(filtros);
      console.log('✅ Cursos recibidos:', response.data);
      const cursosData = response.data.results || response.data;
      console.log('📚 Cursos a mostrar:', cursosData);
      setCursos(cursosData);
    } catch (error) {
      console.error('❌ Error fetching cursos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategorias = async () => {
    try {
      const response = await cursosService.getCategorias();
      console.log('📁 Categorías recibidas:', response.data);
      const categoriasData = response.data.results || response.data || [];
      console.log('📁 Categorías a usar:', categoriasData);
      setCategorias(Array.isArray(categoriasData) ? categoriasData : []);
    } catch (error) {
      console.error('Error fetching categorías:', error);
      setCategorias([]); // Asegurar que siempre sea un array
    }
  };

  const handleFilterChange = (key, value) => {
    setFiltros({ ...filtros, [key]: value });
  };

  const aplicarFiltros = () => {
    fetchCursos();
  };

  const limpiarFiltros = () => {
    setFiltros({ nivel: '', categoria: '', search: '' });
    setTimeout(fetchCursos, 100);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg font-medium">Cargando cursos mágicos... 📚✨</p>
        </div>
      </div>
    );
  }

  console.log('🎨 Renderizando Cursos component');
  console.log('📊 Estado cursos:', cursos);
  console.log('📏 Cantidad de cursos:', cursos.length);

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
            className="text-center"
          >
            <h1 className="text-5xl font-bold mb-4">
              📚 Catálogo de Cursos
            </h1>
            <p className="text-xl text-blue-100">
              Descubre el mundo de la Lengua de Señas Colombiana
            </p>
          </motion.div>
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 pb-16">
        {/* Filtros modernos */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-xl p-6 mb-8 border border-gray-100"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Búsqueda */}
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-2xl">🔍</span>
              <input
                type="text"
                placeholder="Buscar cursos..."
                value={filtros.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
              />
            </div>
            
            {/* Nivel */}
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-2xl">📊</span>
              <select
                value={filtros.nivel}
                onChange={(e) => handleFilterChange('nivel', e.target.value)}
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all appearance-none bg-white cursor-pointer"
              >
                <option value="">Todos los niveles</option>
                <option value="Básico">Básico</option>
                <option value="Intermedio">Intermedio</option>
                <option value="Avanzado">Avanzado</option>
              </select>
            </div>

            {/* Categoría */}
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-2xl">📁</span>
              <select
                value={filtros.categoria}
                onChange={(e) => handleFilterChange('categoria', e.target.value)}
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all appearance-none bg-white cursor-pointer"
              >
                <option value="">Todas las categorías</option>
                {categorias.map((cat) => (
                  <option key={cat.id_categoria} value={cat.id_categoria}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Botones */}
            <div className="flex gap-2">
              <button
                onClick={aplicarFiltros}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
              >
                Aplicar
              </button>
              <button
                onClick={limpiarFiltros}
                className="px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all"
              >
                ✕
              </button>
            </div>
          </div>
        </motion.div>

        {/* Grid de Cursos */}
        {cursos.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center py-20"
          >
            <div className="text-8xl mb-6">🔍</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              No se encontraron cursos
            </h3>
            <p className="text-gray-600 text-lg mb-6">
              Intenta ajustar los filtros o buscar con otros términos
            </p>
            <button
              onClick={limpiarFiltros}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
            >
              Limpiar Filtros
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cursos.map((curso, index) => (
              <motion.div
                key={curso.id_curso}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onClick={() => navigate(`/app/cursos/${curso.id_curso}`)}
                className="bg-white rounded-2xl shadow-xl overflow-hidden cursor-pointer transform hover:scale-105 hover:shadow-2xl transition-all group"
              >
                {/* Imagen del curso */}
                {curso.imagen_url ? (
                  <div className="relative h-48 overflow-hidden bg-gradient-to-br from-blue-400 to-purple-500">
                    <img
                      src={curso.imagen_url}
                      alt={curso.nombre}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  </div>
                ) : (
                  <div className="h-48 bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 flex items-center justify-center">
                    <span className="text-8xl">📚</span>
                  </div>
                )}

                {/* Contenido */}
                <div className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-bold text-xl text-gray-800 line-clamp-2 flex-1">
                      {curso.nombre}
                    </h3>
                    <span className={`ml-2 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                      curso.nivel === 'Básico' 
                        ? 'bg-green-100 text-green-800' 
                        : curso.nivel === 'Intermedio'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {curso.nivel}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {curso.descripcion}
                  </p>
                  
                  {/* Categorías */}
                  {curso.categorias && curso.categorias.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {curso.categorias.slice(0, 3).map((cat) => (
                        <span
                          key={cat.id}
                          className="px-2 py-1 bg-purple-100 text-purple-700 rounded-lg text-xs font-medium"
                        >
                          {cat.nombre}
                        </span>
                      ))}
                      {curso.categorias.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium">
                          +{curso.categorias.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                  
                  {/* Botón */}
                  <button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all">
                    Ver Detalles →
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Cursos;
