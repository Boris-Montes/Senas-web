// src/services/comunidadService.js
import api from "../config/api";

export const comunidadService = {
  // Foros
  getForos: (params) => api.get("/comunidad/foros/", { params }),
  getForo: (id) => api.get(`/comunidad/foros/${id}/`),
  crearForo: (data) => api.post("/comunidad/foros/", data),

  // Comentarios
  getComentarios: (foroId) =>
    api.get("/comunidad/comentarios/", { params: { foro: foroId } }),
  crearComentario: (data) => api.post("/comunidad/comentarios/", data),
  editarComentario: (id, data) =>
    api.patch(`/comunidad/comentarios/${id}/`, data),
  eliminarComentario: (id) => api.delete(`/comunidad/comentarios/${id}/`),

  // Me Gusta
  toggleMeGusta: (comentarioId) =>
    api.post("/comunidad/me-gusta/", { comentario: comentarioId }),
};

export default comunidadService;
