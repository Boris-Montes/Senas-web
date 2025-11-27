// src/App.jsx
import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import useAuthStore from './stores/authStore';

// Layout
import Layout from './components/layout/Layout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Cursos from './pages/Cursos';
import CursoDetalle from './pages/CursoDetalle';
import ModuloDetalle from './pages/ModuloDetalle';
import LeccionDetalle from './pages/LeccionDetalle';
import ActividadInteractiva from './pages/ActividadInteractiva';
import Perfil from './pages/Perfil';
import Comunidad from './pages/Comunidad';
import TraduccionMejorada from './pages/TraduccionMejorada';
import TraduccionBackend from './pages/TraduccionBackend';
import DemoComparacion from './pages/DemoComparacion';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500 mx-auto mb-4"></div>
          <p className="text-xl text-gray-700">Cargando...</p>
        </div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  const { initializeAuth } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Routes>
        {/* Ruta Pública - Home/Landing Page */}
        <Route path="/" element={<Home />} />
        
        {/* Rutas Públicas - Autenticación */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Redirecciones de rutas antiguas a nuevas */}
        <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
        <Route path="/cursos" element={<Navigate to="/app/cursos" replace />} />
        <Route path="/perfil" element={<Navigate to="/app/perfil" replace />} />
        <Route path="/comunidad" element={<Navigate to="/app/comunidad" replace />} />
        <Route path="/traducciones" element={<Navigate to="/app/traducciones" replace />} />
        
        {/* Ruta pública del demo de comparación */}
        <Route path="/demo" element={<DemoComparacion />} />

        {/* Rutas Protegidas */}
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="cursos" element={<Cursos />} />
          <Route path="cursos/:id" element={<CursoDetalle />} />
          <Route path="cursos/:cursoId/modulos/:moduloId" element={<ModuloDetalle />} />
          <Route path="cursos/:cursoId/modulos/:moduloId/lecciones/:leccionId" element={<LeccionDetalle />} />
          <Route path="cursos/:cursoId/modulos/:moduloId/lecciones/:leccionId/actividades/:actividadId" element={<ActividadInteractiva />} />
          <Route path="perfil" element={<Perfil />} />
          <Route path="comunidad" element={<Comunidad />} />
          <Route path="traducciones" element={<TraduccionBackend />} />
          <Route path="*" element={<Navigate to="/app/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
