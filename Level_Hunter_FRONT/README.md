# Level Hunter — Frontend

SPA para la aplicación Level Hunter.

## Stack

| Tecnología | Uso |
|---|---|
| [React 19](https://react.dev/) | UI |
| [TypeScript](https://www.typescriptlang.org/) | Tipado estático |
| [Vite](https://vitejs.dev/) | Build tool |
| [React Router 7](https://reactrouter.com/) | Rutas |
| [TanStack Query](https://tanstack.com/query) | Fetching y caché |
| [React Hook Form](https://react-hook-form.com/) | Formularios |
| [Zod](https://zod.dev/) | Validación |
| [Tailwind CSS 4](https://tailwindcss.com/) | Estilos |
| [Axios](https://axios-http.com/) | HTTP client |

## Instalación

```bash
bun install
```

## Desarrollo

```bash
bun dev
```

La app queda disponible en `http://localhost:5173`.

## Build

```bash
bun run build
```

## Páginas

| Ruta | Descripción | Protegida |
|---|---|---|
| `/login` | Inicio de sesión | — |
| `/register` | Registro | — |
| `/forgot-password` | Recuperar contraseña | — |
| `/reset-password` | Nueva contraseña (desde email) | — |
| `/dashboard` | Resumen y calendario de actividad | JWT |
| `/martial-arts` | Gestión de artes marciales | JWT |
| `/progress/:martialArtId` | Progreso de skills y sub-skills | JWT |
| `/sessions` | Historial de sesiones | JWT |

## Estructura

```
src/
├── api/           # Funciones de llamada a la API
├── components/
│   └── layout/    # Layout, ProtectedRoute
├── context/       # AuthContext
├── hooks/         # useAuth, useMartialArts, useProgress, useSessions
├── pages/         # Una carpeta por vista
└── types/         # Tipos compartidos
```
