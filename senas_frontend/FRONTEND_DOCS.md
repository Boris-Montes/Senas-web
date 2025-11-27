# 📱 Documentación del Frontend - Señas Web

## 🏗️ Estructura del Proyecto

```
senas_frontend/
├── public/                 # Archivos públicos estáticos
├── src/
│   ├── components/        # Componentes reutilizables
│   │   ├── layout/       # Layout y navegación
│   │   │   ├── Navbar.jsx
│   │   │   └── Layout.jsx
│   │   └── ui/           # Componentes UI base
│   │       ├── Button.jsx
│   │       ├── Card.jsx
│   │       ├── Input.jsx
│   │       ├── Badge.jsx
│   │       └── Loading.jsx
│   ├── pages/            # Páginas principales
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Cursos.jsx
│   │   ├── CursoDetalle.jsx
│   │   ├── Perfil.jsx
│   │   └── Comunidad.jsx
│   ├── services/         # Servicios de API
│   │   ├── cursosService.js
│   │   ├── gamificacionService.js
│   │   └── comunidadService.js
│   ├── stores/           # Estado global (Zustand)
│   │   └── authStore.js
│   ├── config/           # Configuración
│   │   └── api.js        # Configuración de Axios
│   ├── App.jsx           # Componente principal
│   ├── main.jsx          # Entry point
│   └── index.css         # Estilos globales
├── .env.example          # Variables de entorno ejemplo
├── package.json          # Dependencias
├── vite.config.js        # Configuración de Vite
└── tailwind.config.js    # Configuración de Tailwind

```

## 🚀 Instalación y Configuración

### 1. Instalar dependencias

```bash
cd senas_frontend
npm install
```

### 2. Dependencias principales instaladas:

- **axios** - Cliente HTTP para API
- **react-router-dom** - Navegación entre páginas
- **zustand** - Estado global ligero
- **@tanstack/react-query** - Cache y sincronización de datos
- **lucide-react** - Iconos modernos
- **react-hook-form** - Manejo de formularios
- **zod** - Validación de esquemas
- **sonner** - Notificaciones toast

### 3. Configurar variables de entorno

```bash
cp .env.example .env
```

Editar `.env`:

```env
VITE_API_URL=http://127.0.0.1:8000/api
VITE_APP_NAME=Señas Web
```

### 4. Ejecutar en desarrollo

```bash
npm run dev
```

La aplicación estará disponible en: http://localhost:5173

## 📋 Características Implementadas

### ✅ Sistema de Autenticación

- **Login/Register** con JWT
- **Refresh automático** de tokens
- **Protección de rutas** privadas
- **Persistencia** de sesión en localStorage
- **Logout** con blacklist de tokens

### ✅ Dashboard

- **Resumen de estadísticas** del usuario
- **Puntos totales** y nivel actual
- **Insignias obtenidas**
- **Racha de días** consecutivos
- **Cursos recomendados**

### ✅ Sistema de Cursos

- **Catálogo completo** de cursos
- **Filtros** por nivel y categoría
- **Búsqueda** por texto
- **Vista detallada** de cada curso
- **Módulos y lecciones** organizados

### ✅ Perfil de Usuario

- **Vista** de información personal
- **Edición** de perfil
- **Estadísticas** de gamificación
- **Galería de insignias**

### ✅ Comunidad

- **Listado de foros**
- **Crear nuevos foros**
- **Ver detalles** de cada foro

## 🎨 Componentes UI Reutilizables

### Button

```jsx
import Button from "./components/ui/Button";

<Button variant="primary" size="md" onClick={handleClick}>
  Hacer clic
</Button>;

// Variants: primary, secondary, success, danger, outline, ghost
// Sizes: sm, md, lg
// Props: fullWidth, disabled, isLoading
```

### Card

```jsx
import Card from "./components/ui/Card";

<Card hover>
  <Card.Header>
    <h2>Título</h2>
  </Card.Header>
  <Card.Body>Contenido</Card.Body>
  <Card.Footer>Pie de página</Card.Footer>
</Card>;
```

### Input

```jsx
import Input from "./components/ui/Input";

<Input
  label="Nombre"
  name="nombre"
  value={value}
  onChange={handleChange}
  error={errors.nombre}
  helperText="Texto de ayuda"
  required
/>;
```

### Badge

```jsx
import Badge from "./components/ui/Badge";

<Badge variant="success" size="md">
  Completado
</Badge>;

// Variants: default, primary, success, warning, danger, info
// Sizes: sm, md, lg
```

### Loading

```jsx
import Loading from "./components/ui/Loading";

<Loading fullScreen text="Cargando..." />;
```

## 🔐 Gestión de Estado (Zustand)

### Auth Store

```javascript
import useAuthStore from "./stores/authStore";

const Component = () => {
  const {
    user, // Usuario actual
    isAuthenticated, // Estado de autenticación
    isLoading, // Estado de carga
    error, // Errores
    login, // Función de login
    logout, // Función de logout
    register, // Función de registro
    updateProfile, // Actualizar perfil
  } = useAuthStore();

  // Usar funciones
  const handleLogin = async () => {
    const result = await login("username", "password");
    if (result.success) {
      // Login exitoso
    }
  };
};
```

## 🌐 Servicios de API

### Cursos Service

```javascript
import cursosService from "./services/cursosService";

// Obtener cursos
const cursos = await cursosService.getCursos({ nivel: "Básico" });

// Obtener módulos de un curso
const modulos = await cursosService.getModulos(cursoId);

// Enviar respuesta de actividad
const resultado = await cursosService.enviarActividad(actividadId, respuesta);
```

### Gamificación Service

```javascript
import gamificacionService from "./services/gamificacionService";

// Obtener puntos del usuario
const puntos = await gamificacionService.getPuntosUsuario();

// Obtener insignias del usuario
const insignias = await gamificacionService.getInsigniasUsuario();
```

## 🎯 Rutas de la Aplicación

| Ruta          | Componente    | Protegida | Descripción                    |
| ------------- | ------------- | --------- | ------------------------------ |
| `/`           | Home/Redirect | No        | Redirige a /dashboard o /login |
| `/login`      | Login         | No        | Página de inicio de sesión     |
| `/register`   | Register      | No        | Página de registro             |
| `/dashboard`  | Dashboard     | Sí        | Panel principal del usuario    |
| `/cursos`     | Cursos        | Sí        | Catálogo de cursos             |
| `/cursos/:id` | CursoDetalle  | Sí        | Detalle de un curso            |
| `/perfil`     | Perfil        | Sí        | Perfil del usuario             |
| `/comunidad`  | Comunidad     | Sí        | Foros de la comunidad          |

## 🎨 Tailwind CSS

El proyecto usa Tailwind CSS para estilos. Clases comunes:

```css
/* Colores */
text-blue-600, bg-blue-500, border-blue-300

/* Espaciado */
p-4, px-6, py-2, m-4, mx-auto

/* Layout */
flex, grid, grid-cols-3, gap-4

/* Responsive */
md:flex, lg:grid-cols-4, sm:text-sm

/* Estados */
hover:bg-blue-700, focus:ring-2, disabled:opacity-50
```

## 🔄 Interceptores de Axios

El archivo `config/api.js` incluye:

### Request Interceptor

- Agrega automáticamente el token JWT a todas las peticiones
- Headers: `Authorization: Bearer {token}`

### Response Interceptor

- Detecta tokens expirados (401)
- Refresca automáticamente el token
- Reinicia la petición original
- Redirige al login si falla el refresh

## 📱 Responsive Design

Todos los componentes están optimizados para:

- **Mobile** (< 768px)
- **Tablet** (768px - 1024px)
- **Desktop** (> 1024px)

Breakpoints de Tailwind:

- `sm:` 640px
- `md:` 768px
- `lg:` 1024px
- `xl:` 1280px

## 🚀 Build para Producción

```bash
# Build
npm run build

# Preview del build
npm run preview
```

Los archivos compilados estarán en `dist/`

## 🐛 Debugging

### React DevTools

Instalar extensión de React DevTools en Chrome/Firefox

### Zustand DevTools

```javascript
import { devtools } from "zustand/middleware";

// Ya está configurado en authStore.js
```

### Network Inspector

Usar las herramientas del navegador para ver peticiones HTTP

## 📝 Próximos Pasos

### Features pendientes:

- [ ] Página de lecciones y actividades
- [ ] Sistema de notificaciones en tiempo real
- [ ] Chat en vivo en foros
- [ ] Reconocimiento de señas por cámara
- [ ] Modo oscuro
- [ ] Internacionalización (i18n)
- [ ] PWA (Progressive Web App)
- [ ] Accesibilidad mejorada (ARIA)

## 🤝 Contribución

1. Crear una rama feature
2. Hacer cambios
3. Ejecutar `npm run lint`
4. Commit con mensaje descriptivo
5. Push y crear Pull Request

## 📄 Licencia

Proyecto educativo de código abierto.
