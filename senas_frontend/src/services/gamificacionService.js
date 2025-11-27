// src/services/gamificacionService.js
import api from "../config/api";

export const gamificacionService = {
  // Puntos
  getPuntosUsuario: () => api.get("/gamificacion/puntos-usuario/"),

  // Niveles
  getNiveles: () => api.get("/gamificacion/niveles/"),

  // Insignias
  getInsignias: () => api.get("/gamificacion/insignias/"),
  getInsigniasUsuario: () => api.get("/gamificacion/insignias-usuario/"),
};

export default gamificacionService;
