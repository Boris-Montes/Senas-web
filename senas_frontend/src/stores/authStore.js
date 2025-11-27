// src/stores/authStore.js
import { create } from "zustand";
import { persist } from "zustand/middleware";
import api from "../config/api";

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Login
      login: async (username, password) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post("/token/", { username, password });
          const { access, refresh } = response.data;

          localStorage.setItem("access_token", access);
          localStorage.setItem("refresh_token", refresh);

          // Obtener datos del usuario
          const userResponse = await api.get("/usuarios/mi-perfil/");

          set({
            isAuthenticated: true,
            user: userResponse.data,
            isLoading: false,
          });

          return { success: true };
        } catch (error) {
          set({
            error: error.response?.data?.detail || "Error al iniciar sesión",
            isLoading: false,
          });
          return { success: false, error: error.response?.data };
        }
      },

      // Register
      register: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          await api.post("/usuarios/register/", userData);

          // Autologin después del registro
          return await get().login(userData.username, userData.password);
        } catch (error) {
          set({
            error: error.response?.data || "Error al registrarse",
            isLoading: false,
          });
          return { success: false, error: error.response?.data };
        }
      },

      // Logout
      logout: async () => {
        try {
          const refreshToken = localStorage.getItem("refresh_token");
          await api.post("/usuarios/logout/", { refresh_token: refreshToken });
        } catch (error) {
          console.error("Error during logout:", error);
        } finally {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          set({ user: null, isAuthenticated: false });
        }
      },

      // Fetch User Profile
      fetchProfile: async () => {
        set({ isLoading: true });
        try {
          const response = await api.get("/usuarios/mi-perfil/");
          set({ user: response.data, isAuthenticated: true, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          if (error.response?.status === 401) {
            get().logout();
          }
        }
      },

      // Update Profile
      updateProfile: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.patch("/usuarios/mi-perfil/", data);
          set({ user: response.data, isLoading: false });
          return { success: true };
        } catch (error) {
          set({
            error: error.response?.data || "Error al actualizar perfil",
            isLoading: false,
          });
          return { success: false, error: error.response?.data };
        }
      },

      // Initialize Auth - Check if user is already logged in
      initializeAuth: async () => {
        const token = localStorage.getItem("access_token");
        if (token) {
          set({ isLoading: true });
          try {
            const response = await api.get("/usuarios/mi-perfil/");
            set({
              user: response.data,
              isAuthenticated: true,
              isLoading: false,
            });
          } catch (error) {
            // Token inválido o expirado
            localStorage.removeItem("access_token");
            localStorage.removeItem("refresh_token");
            set({
              user: null,
              isAuthenticated: false,
              isLoading: false,
            });
          }
        } else {
          set({ isLoading: false });
        }
      },

      // Clear Error
      clearError: () => set({ error: null }),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
