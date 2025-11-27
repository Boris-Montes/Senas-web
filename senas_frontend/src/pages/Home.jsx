// src/pages/Home.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../stores/authStore';
import Logo from '../components/Logo';

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('estudiantes');
  const [selectedLetter, setSelectedLetter] = useState(null);

  // URLs de videos para cada letra del alfabeto LSC
  // Puedes reemplazar estas URLs con tus videos reales
  const alfabetoVideos = {
    'A': '/media/videos/alfabeto/A.mp4',
    'B': '/media/videos/alfabeto/B.mp4',
    'C': '/media/videos/alfabeto/C.mp4',
    'D': '/media/videos/alfabeto/D.mp4',
    'E': '/media/videos/alfabeto/E.mp4',
    'F': '/media/videos/alfabeto/F.mp4',
    'G': '/media/videos/alfabeto/G.mp4',
    'H': '/media/videos/alfabeto/H.mp4',
    'I': '/media/videos/alfabeto/I.mp4',
    'J': '/media/videos/alfabeto/J.mp4',
    'K': '/media/videos/alfabeto/K.mp4',
    'L': '/media/videos/alfabeto/L.mp4',
    'M': '/media/videos/alfabeto/M.mp4',
    'N': '/media/videos/alfabeto/N.mp4',
    'Ñ': '/media/videos/alfabeto/Ñ.mp4',
    'O': '/media/videos/alfabeto/O.mp4',
    'P': '/media/videos/alfabeto/P.mp4',
    'Q': '/media/videos/alfabeto/Q.mp4',
    'R': '/media/videos/alfabeto/R.mp4',
    'S': '/media/videos/alfabeto/S.mp4',
    'T': '/media/videos/alfabeto/T.mp4',
    'U': '/media/videos/alfabeto/U.mp4',
    'V': '/media/videos/alfabeto/V.mp4',
    'W': '/media/videos/alfabeto/W.mp4',
    'X': '/media/videos/alfabeto/X.mp4',
    'Y': '/media/videos/alfabeto/Y.mp4',
    'Z': '/media/videos/alfabeto/Z.mp4'
  };

  const features = [
    {
      icon: '📚',
      title: 'Cursos Estructurados',
      description: 'Programa de aprendizaje diseñado por expertos en LSC con metodología pedagógica comprobada',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: '🎮',
      title: 'Aprendizaje Gamificado',
      description: 'Sistema de puntos, insignias y niveles que hace el aprendizaje divertido y motivador',
      color: 'from-purple-500 to-purple-600'
    },
    {
      icon: '🎯',
      title: 'Actividades Interactivas',
      description: 'Ejercicios prácticos, quizzes y desafíos para reforzar tu aprendizaje',
      color: 'from-pink-500 to-pink-600'
    },
    {
      icon: '�',
      title: 'Videos HD',
      description: 'Demostraciones en alta calidad con diferentes ángulos para mejor comprensión',
      color: 'from-indigo-500 to-indigo-600'
    },
    {
      icon: '👥',
      title: 'Comunidad Activa',
      description: 'Conecta con otros estudiantes, comparte tu progreso y practica juntos',
      color: 'from-green-500 to-green-600'
    },
    {
      icon: '📊',
      title: 'Seguimiento de Progreso',
      description: 'Estadísticas detalladas, reportes de avance y certificados de logros',
      color: 'from-yellow-500 to-yellow-600'
    },
    {
      icon: '🌐',
      title: 'Acceso 24/7',
      description: 'Aprende a tu ritmo, desde cualquier dispositivo, en cualquier momento',
      color: 'from-red-500 to-red-600'
    },
    {
      icon: '♿',
      title: 'Inclusión Total',
      description: 'Plataforma 100% accesible diseñada para romper barreras de comunicación',
      color: 'from-teal-500 to-teal-600'
    },
  ];

  const stats = [
    { number: '1,000+', label: 'Estudiantes Activos', icon: '👨‍🎓' },
    { number: '50+', label: 'Cursos Disponibles', icon: '📖' },
    { number: '500+', label: 'Lecciones Interactivas', icon: '🎯' },
    { number: '95%', label: 'Satisfacción', icon: '⭐' },
  ];

  const testimonials = [
    {
      name: 'María González',
      role: 'Estudiante',
      image: '👩‍💼',
      text: 'Increíble plataforma. En 3 meses ya puedo mantener conversaciones básicas en LSC. Los videos son muy claros.',
      rating: 5
    },
    {
      name: 'Carlos Ramírez',
      role: 'Profesor',
      image: '👨‍🏫',
      text: 'La mejor herramienta para enseñar LSC. Mis estudiantes están más motivados con la gamificación.',
      rating: 5
    },
    {
      name: 'Ana Martínez',
      role: 'Madre de familia',
      image: '👩‍👧',
      text: 'Mi hija tiene discapacidad auditiva y esta plataforma nos ha ayudado a comunicarnos mejor como familia.',
      rating: 5
    },
  ];

  const courseLevels = [
    {
      level: 'Principiante',
      duration: '8 semanas',
      lessons: '40 lecciones',
      description: 'Alfabeto, números, saludos básicos y vocabulario esencial',
      icon: '�',
      popular: false
    },
    {
      level: 'Intermedio',
      duration: '12 semanas',
      lessons: '60 lecciones',
      description: 'Gramática, expresiones cotidianas y conversaciones',
      icon: '🌿',
      popular: true
    },
    {
      level: 'Avanzado',
      duration: '16 semanas',
      lessons: '80 lecciones',
      description: 'Interpretación, traducción y dominio completo del LSC',
      icon: '🌳',
      popular: false
    },
  ];

  const benefits = {
    estudiantes: [
      { icon: '✅', text: 'Aprende a tu propio ritmo' },
      { icon: '✅', text: 'Certificados por nivel completado' },
      { icon: '✅', text: 'Acceso de por vida al contenido' },
      { icon: '✅', text: 'Soporte de instructores expertos' },
      { icon: '✅', text: 'Comunidad de apoyo' },
      { icon: '✅', text: 'Actualizaciones de contenido gratuitas' },
    ],
    profesores: [
      { icon: '✅', text: 'Herramientas de seguimiento de estudiantes' },
      { icon: '✅', text: 'Reportes de progreso detallados' },
      { icon: '✅', text: 'Recursos didácticos incluidos' },
      { icon: '✅', text: 'Panel de administración intuitivo' },
      { icon: '✅', text: 'Soporte técnico prioritario' },
      { icon: '✅', text: 'Capacitación continua' },
    ],
    instituciones: [
      { icon: '✅', text: 'Licencias empresariales' },
      { icon: '✅', text: 'Personalización de contenido' },
      { icon: '✅', text: 'API para integración' },
      { icon: '✅', text: 'Reportes y analytics avanzados' },
      { icon: '✅', text: 'Soporte dedicado' },
      { icon: '✅', text: 'Capacitación para staff' },
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Navbar */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/')}>
              <Logo size="medium" className="max-h-20" />
            </div>
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center space-x-3">
                    <span className="text-gray-700 font-medium">
                      ¡Hola, {user?.nombre || user?.username}! 👋
                    </span>
                    <button
                      onClick={() => navigate('/app/dashboard')}
                      className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 font-medium transition transform hover:scale-105 shadow-md"
                    >
                      Ir al Dashboard
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <button
                    onClick={() => navigate('/login')}
                    className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium transition"
                  >
                    Iniciar Sesión
                  </button>
                  <button
                    onClick={() => navigate('/register')}
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 font-medium transition transform hover:scale-105"
                  >
                    Registrarse
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            {isAuthenticated ? (
              <>
                <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
                  ¡Bienvenido de vuelta,{' '}
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {user?.nombre || user?.username}!
                  </span>
                </h1>
                <p className="text-xl text-gray-600 mb-8">
                  Continúa tu aprendizaje en Lengua de Señas Colombiana. Tu progreso te está esperando.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={() => navigate('/app/dashboard')}
                    className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-lg font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition transform hover:scale-105 shadow-lg"
                  >
                    Ir a Mi Dashboard 🎯
                  </button>
                  <button
                    onClick={() => navigate('/app/cursos')}
                    className="px-8 py-4 bg-white text-blue-600 text-lg font-semibold rounded-xl border-2 border-blue-600 hover:bg-blue-50 transition"
                  >
                    Ver Cursos 📚
                  </button>
                </div>
              </>
            ) : (
              <>
                <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
                  Aprende{' '}
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Lengua de Señas Colombiana
                  </span>
                </h1>
                <p className="text-xl text-gray-600 mb-8">
                  Descubre una forma interactiva y divertida de aprender LSC. Cursos estructurados,
                  gamificación y una comunidad que te apoya en cada paso.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={() => navigate('/register')}
                    className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-lg font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition transform hover:scale-105 shadow-lg"
                  >
                    Comenzar Ahora 🚀
                  </button>
                  <button
                    onClick={() => navigate('/login')}
                    className="px-8 py-4 bg-white text-blue-600 text-lg font-semibold rounded-xl border-2 border-blue-600 hover:bg-blue-50 transition"
                  >
                    Ya tengo cuenta
                  </button>
                </div>
              </>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="bg-gradient-to-br from-blue-400 to-purple-500 rounded-3xl p-8 shadow-2xl transform rotate-3 hover:rotate-0 transition duration-300">
              <div className="bg-white rounded-2xl p-8">
                <div className="text-center">
                  <div className="text-8xl mb-4">👋</div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">
                    ¡Bienvenido a la LSC!
                  </h3>
                  <p className="text-gray-600">
                    Una plataforma diseñada para hacer el aprendizaje accesible y divertido
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Sección INTERACTIVA - Aprende Señas */}
      <section className="py-20 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 left-10 text-9xl">👋</div>
          <div className="absolute bottom-10 right-10 text-9xl">🤟</div>
          <div className="absolute top-1/2 left-1/4 text-7xl">✌️</div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              🤟 Aprende Lengua de Señas Desde el Primer Día
            </h2>
            <p className="text-xl text-purple-100 max-w-3xl mx-auto">
              Descubre cómo nuestra plataforma te enseña de forma visual, práctica e interactiva
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left - Video/Demo Interactivo */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                {/* Video Player Real */}
                <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 aspect-video">
                  <video 
                    controls 
                    className="w-full h-full object-cover"
                    poster="https://via.placeholder.com/1280x720/667eea/ffffff?text=Lecci%C3%B3n+Demo+LSC"
                  >
                    <source src="https://www.youtube.com/watch?v=dQw4w9WgXcQ" type="video/mp4" />
                    {/* Agrega tu URL de video aquí. Formatos soportados: mp4, webm, ogg */}
                    {/* Ejemplo: <source src="/media/videos/lsc_demo.mp4" type="video/mp4" /> */}
                    Tu navegador no soporta el elemento de video.
                  </video>

                  {/* Labels flotantes */}
                  <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-2 z-10">
                    <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                    Demo Interactiva
                  </div>
                </div>

                {/* Video Info */}
                <div className="p-6 bg-white">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    📚 Lección Demo: Saludos Básicos en LSC
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Aprende las señas más importantes: "Hola", "Adiós", "Gracias", "Por favor"
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <span className="text-blue-500">👁️</span> 12,345 vistas
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="text-red-500">❤️</span> 1,234 me gusta
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="text-green-500">✅</span> 95% completado
                    </span>
                  </div>
                </div>
              </div>

              {/* Floating badge */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -top-4 -right-4 bg-yellow-400 text-yellow-900 px-4 py-2 rounded-full font-bold shadow-xl text-sm"
              >
                🎬 ¡Prueba Gratis!
              </motion.div>
            </motion.div>

            {/* Right - Alfabeto LSC Interactivo */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="bg-white rounded-3xl p-8 shadow-2xl">
                <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-3xl">🔤</span>
                  Alfabeto LSC Interactivo
                </h3>
                <p className="text-gray-600 mb-6">
                  Haz clic en cualquier letra para ver su seña en video HD
                </p>

                {/* Grid de letras */}
                <div className="grid grid-cols-7 gap-2 mb-6">
                  {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'Ñ', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'].map((letra, index) => (
                    <motion.button
                      key={letra}
                      onClick={() => setSelectedLetter(letra)}
                      whileHover={{ scale: 1.2, rotate: 5 }}
                      whileTap={{ scale: 0.95 }}
                      className="aspect-square bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-white font-bold cursor-pointer shadow-lg hover:shadow-xl transition"
                    >
                      {letra}
                    </motion.button>
                  ))}
                </div>

                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border-2 border-blue-200">
                  <p className="text-sm text-gray-700 flex items-center gap-2">
                    <span className="text-2xl">👆</span>
                    <span><strong>¡Interactivo!</strong> Haz clic en cualquier letra para ver su seña en video HD</span>
                  </p>
                </div>

                {isAuthenticated ? (
                  <button
                    onClick={() => navigate('/app/cursos')}
                    className="w-full mt-6 px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition shadow-xl"
                  >
                    Ver Mis Cursos →
                  </button>
                ) : (
                  <button
                    onClick={() => navigate('/register')}
                    className="w-full mt-6 px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition shadow-xl"
                  >
                    Empezar a Aprender Ahora →
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Sección - Cómo Funciona */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              ¿Cómo Funciona? 🚀
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              En solo 4 pasos estarás aprendiendo Lengua de Señas Colombiana
            </p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-8 relative">
            {/* Línea conectora (desktop) */}
            <div className="hidden md:block absolute top-24 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 -z-10"></div>

            {[
              {
                step: '1',
                icon: '📝',
                title: 'Regístrate Gratis',
                description: 'Crea tu cuenta en 30 segundos. Sin tarjeta de crédito.',
                color: 'from-blue-500 to-blue-600'
              },
              {
                step: '2',
                icon: '🎯',
                title: 'Elige tu Nivel',
                description: 'Principiante, Intermedio o Avanzado. Empieza donde te sientas cómodo.',
                color: 'from-purple-500 to-purple-600'
              },
              {
                step: '3',
                icon: '🎬',
                title: 'Aprende con Videos',
                description: 'Lecciones en HD con demostraciones claras y ejercicios prácticos.',
                color: 'from-pink-500 to-pink-600'
              },
              {
                step: '4',
                icon: '🏆',
                title: 'Gana Logros',
                description: 'Completa retos, gana insignias y certifícate oficialmente.',
                color: 'from-indigo-500 to-indigo-600'
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="relative"
              >
                {/* Número del paso */}
                <div className={`absolute -top-4 left-1/2 transform -translate-x-1/2 w-12 h-12 bg-gradient-to-r ${item.color} rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg z-10 border-4 border-white`}>
                  {item.step}
                </div>

                <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 pt-12 shadow-lg hover:shadow-xl transition text-center h-full border border-gray-100">
                  <div className="text-6xl mb-4">{item.icon}</div>
                  <h3 className="text-xl font-bold text-gray-800 mb-3">{item.title}</h3>
                  <p className="text-gray-600">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* CTA después de los pasos */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <button
              onClick={() => navigate('/register')}
              className="px-10 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold text-xl hover:from-blue-700 hover:to-purple-700 transition shadow-2xl hover:scale-105 transform"
            >
              Comenzar Mi Aprendizaje Gratis 🎉
            </button>
            <p className="text-gray-500 mt-4 text-sm">
              ✓ No necesitas experiencia previa · ✓ Acceso instantáneo · ✓ 100% en español
            </p>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gradient-to-br from-blue-50 to-purple-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              ¿Por qué elegir Señas Web?
            </h2>
            <p className="text-xl text-gray-600">
              Todo lo que necesitas para dominar la Lengua de Señas Colombiana
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 hover:shadow-xl transition transform hover:-translate-y-2"
              >
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 text-center text-white">
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
            >
              <div className="text-5xl font-bold mb-2">5+</div>
              <div className="text-xl opacity-90">Cursos Disponibles</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
            >
              <div className="text-5xl font-bold mb-2">100+</div>
              <div className="text-xl opacity-90">Lecciones Interactivas</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <div className="text-5xl font-bold mb-2">🏆</div>
              <div className="text-xl opacity-90">Sistema de Logros</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            {isAuthenticated ? (
              <>
                <h2 className="text-4xl font-bold text-gray-900 mb-4">
                  ¡Tu aprendizaje te espera!
                </h2>
                <p className="text-xl text-gray-600 mb-8">
                  Continúa explorando nuestros cursos y alcanza tus metas en la LSC.
                </p>
                <button
                  onClick={() => navigate('/app/dashboard')}
                  className="px-10 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xl font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition transform hover:scale-105 shadow-xl"
                >
                  Continuar Aprendiendo 🚀
                </button>
              </>
            ) : (
              <>
                <h2 className="text-4xl font-bold text-gray-900 mb-4">
                  ¿Listo para comenzar tu viaje en la LSC?
                </h2>
                <p className="text-xl text-gray-600 mb-8">
                  Únete a nuestra comunidad y empieza a aprender hoy mismo. Es gratis y solo toma un minuto.
                </p>
                <button
                  onClick={() => navigate('/register')}
                  className="px-10 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xl font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition transform hover:scale-105 shadow-xl"
                >
                  Registrarse Gratis 🎉
                </button>
              </>
            )}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                
                <Logo size="default" />
              </div>
              <p className="text-gray-400">
                Plataforma de aprendizaje de Lengua de Señas Colombiana
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Enlaces</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <button onClick={() => navigate('/login')} className="hover:text-white transition">
                    Iniciar Sesión
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('/register')} className="hover:text-white transition">
                    Registrarse
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Contacto</h3>
              <p className="text-gray-400">
                ¿Preguntas o sugerencias?<br />
                Contáctanos en: <span className="text-blue-400">info@senasweb.com</span>
              </p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Señas Web. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>

      {/* Modal para Video del Alfabeto */}
      <AnimatePresence>
        {selectedLetter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedLetter(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 p-6 flex items-center justify-between">
                <div>
                  <h3 className="text-3xl font-bold text-white mb-1">
                    Letra "{selectedLetter}"
                  </h3>
                  <p className="text-purple-100">
                    Lengua de Señas Colombiana (LSC)
                  </p>
                </div>
                <button
                  onClick={() => setSelectedLetter(null)}
                  className="w-10 h-10 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full flex items-center justify-center text-white text-2xl transition"
                >
                  ✕
                </button>
              </div>

              {/* Video */}
              <div className="relative bg-gray-900 aspect-video">
                <video 
                  controls 
                  autoPlay
                  className="w-full h-full object-contain"
                  poster={`https://via.placeholder.com/1280x720/667eea/ffffff?text=${selectedLetter}`}
                >
                  <source src={alfabetoVideos[selectedLetter]} type="video/mp4" />
                  {/* Si el video no se encuentra, muestra un mensaje */}
                  Tu navegador no soporta el elemento de video.
                </video>
                
                {/* Si no hay video disponible, mostrar placeholder */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="text-center text-white">
                    <motion.div
                      animate={{ 
                        scale: [1, 1.2, 1],
                        rotate: [0, 10, -10, 0]
                      }}
                      transition={{ 
                        duration: 2, 
                        repeat: Infinity
                      }}
                      className="text-9xl mb-4"
                    >
                      🤟
                    </motion.div>
                    <p className="text-xl font-bold">Letra: {selectedLetter}</p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 bg-gray-50">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">
                      💡 <strong>Tip:</strong> Observa atentamente la posición de las manos
                    </p>
                    <p className="text-xs text-gray-500">
                      Video en calidad HD | Reproducción automática
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  {/* Botones de navegación */}
                  {(() => {
                    const letras = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'Ñ', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
                    const currentIndex = letras.indexOf(selectedLetter);
                    const prevLetter = currentIndex > 0 ? letras[currentIndex - 1] : null;
                    const nextLetter = currentIndex < letras.length - 1 ? letras[currentIndex + 1] : null;

                    return (
                      <>
                        {prevLetter && (
                          <button
                            onClick={() => setSelectedLetter(prevLetter)}
                            className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-bold hover:from-blue-600 hover:to-purple-600 transition shadow-lg"
                          >
                            ← {prevLetter}
                          </button>
                        )}
                        {nextLetter && (
                          <button
                            onClick={() => setSelectedLetter(nextLetter)}
                            className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold hover:from-purple-600 hover:to-pink-600 transition shadow-lg"
                          >
                            {nextLetter} →
                          </button>
                        )}
                      </>
                    );
                  })()}
                </div>

                {isAuthenticated ? (
                  <button
                    onClick={() => navigate('/app/cursos')}
                    className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-bold hover:from-green-600 hover:to-green-700 transition shadow-lg"
                  >
                    🎓 ¡Ver Todos los Cursos!
                  </button>
                ) : (
                  <button
                    onClick={() => navigate('/register')}
                    className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-bold hover:from-green-600 hover:to-green-700 transition shadow-lg"
                  >
                    🎓 ¡Regístrate para Acceso Completo!
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;
