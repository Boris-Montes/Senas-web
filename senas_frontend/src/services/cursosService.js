// src/services/cursosService.js
import api from "../config/api";

export const cursosService = {
  // Cursos
  getCursos: (params) => api.get("/cursos/cursos/", { params }),
  getCurso: (id) => api.get(`/cursos/cursos/${id}/`),

  // Módulos
  getModulos: (cursoId) =>
    api.get("/cursos/modulos/", { params: { curso: cursoId } }),
  getModulo: (id) => api.get(`/cursos/modulos/${id}/`),

  // Lecciones
  getLecciones: (moduloId) =>
    api.get("/cursos/lecciones/", { params: { modulo: moduloId } }),
  getLeccion: (id) => api.get(`/cursos/lecciones/${id}/`),
  marcarLeccionCompletada: (id) =>
    api.post(`/cursos/lecciones/${id}/marcar_completada/`),

  // Actividades
  getActividades: (leccionId) =>
    api.get("/cursos/actividades/", { params: { leccion: leccionId } }),
  getActividad: (id) => api.get(`/cursos/actividades/${id}/`),
  enviarActividad: (id, data) =>
    api.post(`/cursos/actividades/${id}/enviar_actividad/`, data),

  // Progreso
  getProgresoCurso: () => api.get("/cursos/progreso-cursos/"),
  getProgresoModulo: () => api.get("/cursos/progreso-modulos/"),
  getProgresoLeccion: () => api.get("/cursos/progreso-lecciones/"),
  getProgresoActividad: () => api.get("/cursos/progreso-actividades/"),

  // Categorías
  getCategorias: () => api.get("/cursos/categorias/"),
};

export default cursosService;
