# 🤟 Señas Web - Plataforma de Aprendizaje de LSC

<div align="center">

![Estado](https://img.shields.io/badge/Estado-Activo-success)
![Versión](https://img.shields.io/badge/Versión-1.0.0-blue)
![Django](https://img.shields.io/badge/Django-5.2.1-green)
![React](https://img.shields.io/badge/React-19.1.0-blue)
![License](https://img.shields.io/badge/Licencia-MIT-yellow)

**Plataforma interactiva de aprendizaje de Lengua de Señas Colombiana (LSC) con gamificación integrada**

[🚀 Inicio Rápido](#-inicio-rápido) •
[📚 Documentación](#-documentación) •
[🎮 Características](#-características) •
[🛠️ Tecnologías](#️-tecnologías)

</div>

---

## 📖 Descripción

**Señas Web** es una plataforma educativa completa que combina un **backend robusto** (Django REST Framework) con un **frontend moderno** (React + Vite) para ofrecer una experiencia interactiva de aprendizaje de Lengua de Señas Colombiana.

### ✨ Funcionalidades Principales

#### 🎓 Sistema de Cursos

- ✅ Cursos estructurados por niveles (Básico, Intermedio, Avanzado)
- ✅ Módulos organizados con lecciones progresivas
- ✅ Actividades interactivas con validación automática
- ✅ Contenido multimedia (videos, imágenes, textos)
- ✅ Sistema de búsqueda y filtros avanzados

#### 🎮 Gamificación Integrada

- ✅ Sistema de puntos automático
- ✅ Niveles dinámicos con progresión
- ✅ Insignias desbloqueables (bronce, plata, oro)
- ✅ Racha de días consecutivos
- ✅ Tabla de clasificación (leaderboard)
- ✅ Dashboard con estadísticas en tiempo real

#### ✍️ Actividades Interactivas

- ✅ Múltiples tipos: Video, Quiz, Práctica, Lectura, Ejercicio
- ✅ **Envío de respuestas en tiempo real**
- ✅ **Validación automática con feedback inmediato**
- ✅ **Recompensas automáticas (puntos + insignias)**
- ✅ Progreso en cascada (Actividad → Lección → Módulo → Curso)
- ✅ Opción de reintentar actividades incorrectas

#### 👥 Comunidad y Social

- ✅ Foros de discusión por temas
- ✅ Sistema de comentarios anidados
- ✅ Sistema de likes en publicaciones
- ✅ Perfiles de usuario personalizables

#### ♿ Accesibilidad

- ✅ Preferencias personalizables
- ✅ Características de accesibilidad por lección
- ✅ Diseño responsive (mobile, tablet, desktop)
- ✅ Navegación intuitiva con breadcrumbs

---

## 🚀 Inicio Rápido

### Opción 1: Inicio Ultra-Rápido (5 minutos)

```bash
# Ver guía simplificada
cat INICIO_RAPIDO.md
```

### Opción 2: Instalación Completa

#### 📋 Prerrequisitos

- Python 3.10+
- Node.js 18+
- PostgreSQL 13+
- Git

#### 🔧 Configuración del Backend

```bash
# 1. Clonar repositorio
git clone https://github.com/marlonyi/senas_web.git
cd senas_web

# 2. Crear entorno virtual
python -m venv venv
source venv/bin/activate  # Linux/Mac
# o venv\Scripts\activate  # Windows

# 3. Instalar dependencias
pip install -r requirements.txt

# 4. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus configuraciones

# 5. Crear base de datos PostgreSQL
createdb senas_db

# 6. Aplicar migraciones
python manage.py migrate

# 7. Crear superusuario
python manage.py createsuperuser

# 8. Iniciar servidor
python manage.py runserver
```

#### 🎨 Configuración del Frontend

```bash
# 1. Ir a carpeta frontend
cd senas_frontend

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con la URL del backend

# 4. Iniciar servidor de desarrollo
npm run dev
```

#### ✅ Verificación

- **Backend API:** http://127.0.0.1:8000/api/
- **Admin Panel:** http://127.0.0.1:8000/admin/
- **Frontend:** http://localhost:5173/
- **Swagger Docs:** http://127.0.0.1:8000/api/schema/swagger-ui/

---

## 📚 Documentación

### Documentos Principales

| Documento                                                      | Descripción                         |
| -------------------------------------------------------------- | ----------------------------------- |
| [INICIO_RAPIDO.md](INICIO_RAPIDO.md)                           | Guía de 5 minutos para arrancar     |
| [GETTING_STARTED.md](GETTING_STARTED.md)                       | Guía detallada paso a paso          |
| [BACKEND_DOCS.md](BACKEND_DOCS.md)                             | Documentación completa del backend  |
| [FRONTEND_DOCS.md](senas_frontend/FRONTEND_DOCS.md)            | Documentación del frontend          |
| [API_ROUTES.md](API_ROUTES.md)                                 | Mapa completo de rutas API          |
| [IMPLEMENTACION_ACTIVIDADES.md](IMPLEMENTACION_ACTIVIDADES.md) | Sistema de actividades interactivas |
| [GUIA_USO_SISTEMA.md](GUIA_USO_SISTEMA.md)                     | Guía de uso para usuarios           |
| [SISTEMA_COMPLETADO.md](SISTEMA_COMPLETADO.md)                 | Resumen ejecutivo del proyecto      |

### 🔗 Enlaces Rápidos

- **Swagger UI:** Documentación interactiva de la API
- **Redoc:** Documentación alternativa con mejor lectura
- **Admin Django:** Panel de administración completo
- **GitHub Repo:** Código fuente y issues

---

## 🎮 Características Destacadas

### 🏆 Sistema de Gamificación Automático

```
Usuario completa actividad
        ↓
  Signals Django
        ↓
┌──────────────────┐
│ ✅ +50 puntos    │
│ 🎖️ Nivel UP     │
│ 🏅 Insignia      │
│ 🔥 Racha +1      │
│ 📊 Progreso      │
└──────────────────┘
```

### 📈 Progreso en Cascada

```
Actividad completada
        ↓
    (Si todas las actividades están hechas)
        ↓
Lección completada
        ↓
    (Si todas las lecciones están hechas)
        ↓
Módulo completado
        ↓
    (Si todos los módulos están hechos)
        ↓
Curso completado
        ↓
    🎉 ¡Certificado!
```

### 🎯 Flujo de Usuario

1. **Registrarse** → Crear cuenta
2. **Dashboard** → Ver estadísticas (puntos: 0, racha: 1)
3. **Explorar Cursos** → Filtrar por nivel/categoría
4. **Seleccionar Curso** → Ver módulos
5. **Iniciar Módulo** → Ver lecciones
6. **Completar Lección** → Leer contenido
7. **Realizar Actividad** → Ver video/contenido
8. **Enviar Respuesta** → Escribir respuesta
9. **Recibir Feedback** → ✅ Correcto: +puntos | ❌ Incorrecto: Reintentar
10. **Continuar Aprendiendo** → Siguiente actividad
11. **Ver Progreso** → Dashboard actualizado

---

## 🛠️ Tecnologías

### Backend

- **Django 5.2.1** - Framework web
- **Django REST Framework** - API REST
- **PostgreSQL** - Base de datos
- **JWT (Simple JWT)** - Autenticación
- **python-decouple** - Variables de entorno
- **drf-spectacular** - Documentación API
- **Pillow** - Procesamiento de imágenes
- **pytest** - Testing

### Frontend

- **React 19.1.0** - Librería UI
- **Vite** - Build tool
- **React Router** - Enrutamiento
- **Axios** - Cliente HTTP
- **Zustand** - Gestión de estado
- **Tailwind CSS** - Estilos
- **React Hook Form** - Formularios
- **Zod** - Validación de esquemas
- **Sonner** - Notificaciones toast
- **Lucide React** - Iconos

### DevOps

- **Git** - Control de versiones
- **npm** - Gestor de paquetes (frontend)
- **pip** - Gestor de paquetes (backend)

---

## 📁 Estructura del Proyecto

```
senas_web/
├── 📂 Backend (Django)
│   ├── senas_project/          # Configuración principal
│   ├── usuarios/               # App de usuarios
│   ├── cursos/                 # App de cursos
│   ├── gamificacion/           # App de gamificación
│   ├── traducciones/           # App de señas
│   ├── comunidad/              # App de foros
│   ├── accesibilidad/          # App de accesibilidad
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
│
├── 📂 Frontend (React)
│   ├── senas_frontend/
│   │   ├── src/
│   │   │   ├── components/     # Componentes reutilizables
│   │   │   ├── pages/          # Páginas de la app
│   │   │   ├── services/       # Servicios API
│   │   │   ├── stores/         # Estado global (Zustand)
│   │   │   ├── config/         # Configuración
│   │   │   └── App.jsx
│   │   ├── package.json
│   │   └── vite.config.js
│
└── 📂 Documentación
    ├── README.md               # Este archivo
    ├── INICIO_RAPIDO.md        # Inicio rápido
    ├── GETTING_STARTED.md      # Guía completa
    ├── BACKEND_DOCS.md         # Docs del backend
    ├── API_ROUTES.md           # Mapa de rutas
    └── ...
```

---

## 🔐 Seguridad

- ✅ Autenticación JWT con refresh tokens
- ✅ Rate limiting (60 req/min autenticados, 20 req/min anónimos)
- ✅ Variables de entorno para credenciales
- ✅ CORS configurado correctamente
- ✅ Validación de inputs en frontend y backend
- ✅ Protección CSRF
- ✅ Blacklist de tokens al logout

---

## 🧪 Testing

### Backend

```bash
# Ejecutar todos los tests
pytest

# Con cobertura
pytest --cov

# Tests específicos
pytest usuarios/tests.py
```

### Frontend

```bash
# Ejecutar tests (si configurado)
npm test

# Build de producción
npm run build
```

---

## 📊 API Endpoints

### Autenticación

- `POST /api/token/` - Login (obtener tokens)
- `POST /api/token/refresh/` - Refresh token
- `POST /api/token/verify/` - Verificar token

### Usuarios

- `POST /api/usuarios/registro/` - Registrar usuario
- `GET /api/usuarios/perfil/` - Obtener perfil
- `PUT /api/usuarios/perfil/` - Actualizar perfil

### Cursos

- `GET /api/cursos/` - Listar cursos
- `GET /api/cursos/{id}/` - Detalle de curso
- `GET /api/cursos/{id}/modulos/` - Módulos del curso

### Actividades

- `GET /api/cursos/actividades/{id}/` - Detalle de actividad
- `POST /api/cursos/actividades/{id}/enviar/` - **Enviar respuesta**

### Gamificación

- `GET /api/gamificacion/puntos/` - Puntos del usuario
- `GET /api/gamificacion/insignias/` - Insignias obtenidas
- `GET /api/gamificacion/ranking/` - Tabla de clasificación

**Ver documentación completa:** [API_ROUTES.md](API_ROUTES.md)

---

## 🤝 Contribución

¡Las contribuciones son bienvenidas! Por favor:

1. Haz fork del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

### Código de Conducta

- Sé respetuoso y profesional
- Documenta tu código
- Escribe tests cuando sea posible
- Sigue las convenciones de código del proyecto

---

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver archivo `LICENSE` para más detalles.

---

## 👨‍💻 Autor

**Marlonyi**

- GitHub: [@marlonyi](https://github.com/marlonyi)
- Email: marlonyi@example.com

---

## 🙏 Agradecimientos

- Comunidad de LSC en Colombia
- Contribuidores del proyecto
- Django y React communities

---

## 📞 Soporte

¿Necesitas ayuda?

- 📧 Email: marlonyi@example.com
- 🐛 Issues: [GitHub Issues](https://github.com/marlonyi/senas_web/issues)
- 📖 Docs: Revisar carpeta de documentación

---

<div align="center">

**⭐ Si te gusta este proyecto, dale una estrella en GitHub ⭐**

Hecho con ❤️ y 🤟 para la comunidad sorda de Colombia

</div>

---
