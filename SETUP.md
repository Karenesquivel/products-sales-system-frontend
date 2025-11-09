# Configuración del Sistema de Gestión de Productos y Ventas

## 🚀 Integración con Backend

Este proyecto Angular está configurado para conectarse con el backend en `https://localhost:7149`.

### Variables de Entorno

Las variables de entorno se encuentran en:
- **Desarrollo**: `src/environments/environment.ts`
- **Producción**: `src/environments/environment.prod.ts`

```typescript
export const environment = {
  production: false,
  apiUrl: '/api' // Usa proxy para desarrollo
};
```

### Configuración del Proxy

El archivo `proxy.conf.json` redirige las peticiones `/api` al backend en `https://localhost:7149`:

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

## 🔐 Autenticación

### Endpoint de Login
- **URL**: `/api/auth/login`
- **Método**: POST
- **Body**:
```json
{
  "email": "admin1@example.com",
  "password": "Admin123!"
}
```

### Respuesta del Login
```json
{
  "userId": "28720571-cae2-4d14-ac71-2c4fd535bcfd",
  "userName": "admin1",
  "email": "admin1@example.com",
  "role": "Admin",
  "accessToken": "eyJhbGc...",
  "refreshToken": "01K63rR...",
  "accessTokenExpiration": "2025-11-09T00:17:15.1816249Z",
  "refreshTokenExpiration": "2025-12-08T23:17:15.0061823Z"
}
```

### Endpoint de Logout
- **URL**: `/api/auth/logout`
- **Método**: POST
- **Body**:
```json
{
  "RefreshToken": "01K63rRCwBdxM/2mm1kO/lRDj9ZiFTKnncohJLg2KLRwCuwbioiIpPpFr5OOMypD6YXUByuq4qAhMx3sI2Xrbg=="
}
```
- **Nota**: El logout limpia la sesión local incluso si la petición al servidor falla

### Almacenamiento de Tokens

Los tokens se almacenan automáticamente en `localStorage`:
- `accessToken`: Token de acceso JWT
- `refreshToken`: Token de renovación
- `currentUser`: Información del usuario
- `accessTokenExpiration`: Fecha de expiración del token de acceso
- `refreshTokenExpiration`: Fecha de expiración del token de renovación

### Interceptor HTTP

El interceptor `authInterceptor` agrega automáticamente el token de acceso a todas las peticiones HTTP:

```typescript
Authorization: Bearer {accessToken}
```

## 📦 Instalación y Ejecución

### 1. Instalar dependencias
```bash
npm install
```

### 2. Ejecutar servidor de desarrollo
```bash
npm start
```

El servidor se ejecutará en `http://localhost:4200/` con el proxy configurado.

### 3. Verificar que el backend esté corriendo
Asegúrate de que el backend esté corriendo en `https://localhost:7149` antes de iniciar el frontend.

## 🔑 Credenciales de Prueba

- **Email**: `admin1@example.com`
- **Password**: `Admin123!`

## 📱 Características

- ✅ Sistema de autenticación con JWT
- ✅ Rutas protegidas con guards
- ✅ Interceptor HTTP para tokens
- ✅ Persistencia de sesión
- ✅ Angular Material UI
- ✅ Diseño responsive (móvil, tablet, desktop)
- ✅ Manejo de errores
- ✅ Notificaciones con snackbar

## 🛠️ Estructura del Proyecto

```
src/
├── app/
│   ├── components/
│   │   ├── login/           # Componente de inicio de sesión
│   │   └── dashboard/       # Panel principal
│   ├── guards/
│   │   └── auth.guard.ts    # Guard de protección de rutas
│   ├── interceptors/
│   │   └── auth.interceptor.ts  # Interceptor para tokens
│   ├── services/
│   │   └── auth.service.ts  # Servicio de autenticación
│   ├── app.config.ts        # Configuración de la aplicación
│   └── app.routes.ts        # Configuración de rutas
├── environments/
│   ├── environment.ts       # Variables de entorno (desarrollo)
│   └── environment.prod.ts  # Variables de entorno (producción)
└── styles.scss              # Estilos globales
```

## 🔄 Flujo de Autenticación

### Login
1. Usuario ingresa credenciales en `/login`
2. El servicio `AuthService` envía POST a `/api/auth/login`
3. El backend valida y retorna los tokens
4. Los tokens se guardan en `localStorage`
5. El usuario es redirigido a `/dashboard`
6. El `authGuard` protege las rutas privadas
7. El `authInterceptor` agrega el token a cada petición HTTP

### Logout
1. Usuario hace clic en "Cerrar Sesión"
2. El servicio `AuthService` envía POST a `/api/auth/logout` con el `refreshToken`
3. El backend invalida el token en el servidor
4. Se limpia la sesión local (`localStorage`)
5. El usuario es redirigido a `/login`
6. Si la petición al servidor falla, la sesión local se limpia de todas formas

## 🚨 Manejo de Errores

El servicio de autenticación maneja automáticamente:
- Errores de red
- Credenciales inválidas
- Errores del servidor
- Tokens expirados

## 📝 Notas Importantes

- El proxy solo funciona en desarrollo (`npm start`)
- En producción, actualiza `environment.prod.ts` con la URL real del backend
- Los certificados SSL autofirmados están configurados con `secure: false` en el proxy
- El token se envía automáticamente en todas las peticiones HTTP

