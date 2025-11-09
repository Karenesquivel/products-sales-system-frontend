# 🛒 Sistema de Gestión de Productos y Ventas - Frontend

Aplicación web moderna construida con Angular 19 y Angular Material para la gestión de productos, ventas y clientes.

## ✨ Características

- 🔐 **Sistema de autenticación** con JWT
- 🎨 **Angular Material** UI moderna y responsive
- 📱 **Diseño responsive** optimizado para móvil, tablet y desktop
- 🛡️ **Rutas protegidas** con guards
- 🔄 **Interceptor HTTP** para manejo automático de tokens
- 💾 **Persistencia de sesión** con localStorage
- 📊 **Dashboard** interactivo con estadísticas
- 🎯 **TypeScript** con tipado estricto

## 🚀 Inicio Rápido

### Prerequisitos

- Node.js 18 o superior
- npm 9 o superior
- Backend corriendo en `https://localhost:7149`

### Instalación

```bash
# Clonar el repositorio
git clone <repository-url>

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm start
```

La aplicación estará disponible en `http://localhost:4200/`

### Credenciales de Prueba

- **Email**: `admin1@example.com`
- **Password**: `Admin123!`

## 📁 Estructura del Proyecto

```
src/
├── app/
│   ├── components/
│   │   ├── login/              # Componente de inicio de sesión
│   │   └── dashboard/          # Panel principal con navegación
│   ├── guards/
│   │   └── auth.guard.ts       # Guard para proteger rutas
│   ├── interceptors/
│   │   └── auth.interceptor.ts # Interceptor para tokens JWT
│   ├── services/
│   │   └── auth.service.ts     # Servicio de autenticación
│   ├── app.config.ts
│   └── app.routes.ts
├── environments/
│   ├── environment.ts          # Variables de entorno (desarrollo)
│   └── environment.prod.ts     # Variables de entorno (producción)
└── styles.scss                 # Estilos globales
```

## 🔧 Configuración

### Variables de Entorno

El archivo `src/environments/environment.ts` contiene la configuración del API:

```typescript
export const environment = {
  production: false,
  apiUrl: '/api'  // Usa proxy para desarrollo
};
```

### Proxy Configuration

El archivo `proxy.conf.json` redirige las peticiones al backend:

```json
{
  "/api": {
    "target": "https://localhost:7149",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```

Para más detalles sobre la configuración, consulta [SETUP.md](./SETUP.md)

## 🏗️ Scripts Disponibles

```bash
# Desarrollo con proxy configurado
npm start

# Build de producción
npm run build

# Ejecutar tests
npm test

# Build en modo watch
npm run watch
```

## 🔐 Autenticación

### Flujo de Autenticación

1. Usuario ingresa credenciales en `/login`
2. POST a `/api/auth/Login`
3. Backend retorna tokens JWT
4. Tokens se guardan en localStorage
5. Redirección a `/dashboard`
6. Guard protege rutas privadas
7. Interceptor agrega token a todas las peticiones

### Endpoints

- **Login**: `POST /api/auth/login`
  - Body: `{ email: string, password: string }`
  - Response: `{ userId, userName, email, role, accessToken, refreshToken, ... }`

- **Logout**: `POST /api/auth/logout`
  - Body: `{ RefreshToken: string }`
  - Limpia la sesión local y el token en el servidor

## 🎨 Tecnologías Utilizadas

- **Angular 19** - Framework principal
- **Angular Material 19** - Componentes UI
- **TypeScript 5.7** - Lenguaje de programación
- **RxJS 7.8** - Programación reactiva
- **SCSS** - Preprocesador CSS

## 📱 Diseño Responsive

La aplicación está optimizada para:
- 📱 **Móviles** (< 600px)
- 📱 **Tablets** (600px - 960px)
- 💻 **Desktop** (> 960px)

## 🛡️ Seguridad

- ✅ Tokens JWT para autenticación
- ✅ Guards para protección de rutas
- ✅ Interceptor HTTP automático
- ✅ Validación de formularios
- ✅ Manejo de errores HTTP
- ✅ Sesiones persistentes

## 📚 Documentación Adicional

- [Configuración Detallada](./SETUP.md)
- [Angular CLI Documentation](https://angular.dev/tools/cli)
- [Angular Material Components](https://material.angular.io/components)

## 📄 Licencia

Este proyecto está bajo la licencia MIT.

---

Desarrollado con ❤️ usando Angular y Material Design
