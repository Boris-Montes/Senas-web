// src/components/layout/Layout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const Layout = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="pb-8">
        <Outlet />
      </main>
      <footer className="bg-gray-800 text-white py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm">
            © 2025 Señas Web - Plataforma de Aprendizaje de LSC
          </p>
          <p className="text-xs text-gray-400 mt-2">
            Hecho con ❤️ para la comunidad sorda colombiana
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
