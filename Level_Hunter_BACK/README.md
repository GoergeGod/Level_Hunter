# Level Hunter — Backend

API REST para la aplicación Level Hunter.

## Stack

| Tecnología | Uso |
|---|---|
| [Bun](https://bun.sh/) | Runtime y package manager |
| [Express 5](https://expressjs.com/) | Framework HTTP |
| [TypeScript](https://www.typescriptlang.org/) | Tipado estático |
| [Prisma](https://www.prisma.io/) | ORM |
| [PostgreSQL](https://www.postgresql.org/) | Base de datos |
| [JWT](https://github.com/auth0/node-jsonwebtoken) | Autenticación |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | Hash de contraseñas |
| [Resend](https://resend.com/) | Envío de emails |
| [Zod](https://zod.dev/) | Validación de esquemas |

## Instalación

```bash
bun install
```

## Variables de entorno

```bash
cp .env.example .env
```

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | URL de conexión a PostgreSQL |
| `JWT_SECRET` | Clave secreta para firmar tokens JWT |
| `PORT` | Puerto del servidor (default: `3000`) |
| `RESEND_API_KEY` | API key de [resend.com](https://resend.com) |
| `FRONTEND_URL` | URL del frontend (para links en emails) |

## Base de datos

```bash
# Aplicar migraciones
bunx prisma migrate dev

# Explorar datos
bunx prisma studio
```

## Desarrollo

```bash
bun dev
```

El servidor queda disponible en `http://localhost:3000`.

## Endpoints

### Auth
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `POST` | `/auth/register` | — | Registro |
| `POST` | `/auth/login` | — | Inicio de sesión |
| `POST` | `/auth/forgot-password` | — | Solicitar reset de contraseña |
| `POST` | `/auth/reset-password` | — | Confirmar nueva contraseña |

### Artes marciales
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `GET` | `/martial-arts` | JWT | Listar artes marciales |
| `POST` | `/martial-arts` | JWT | Crear arte marcial |
| `DELETE` | `/martial-arts/:id` | JWT | Eliminar arte marcial |

### Skills
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `GET` | `/martial-arts/:id/skills` | JWT | Listar skills |
| `POST` | `/martial-arts/:id/skills` | JWT | Crear skill |

### Progreso
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `GET` | `/progress/:martialArtId` | JWT | Ver progreso |
| `PATCH` | `/progress/:martialArtId/skills/:skillId` | JWT | Actualizar nivel |
| `POST` | `/progress/:martialArtId/skills/:skillId/subskills/:subSkillId` | JWT | Marcar sub-skill |

### Sesiones
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `GET` | `/sessions` | JWT | Listar sesiones |
| `POST` | `/sessions` | JWT | Crear sesión |
| `DELETE` | `/sessions/:id` | JWT | Eliminar sesión |

## Estructura

```
src/
├── config/
│   ├── env.ts
│   └── prisma.ts
├── middleware/
│   ├── auth.middleware.ts
│   └── error.middleware.ts
└── modules/
    ├── auth/
    ├── martial-arts/
    ├── skills/
    ├── progress/
    └── sessions/
```
