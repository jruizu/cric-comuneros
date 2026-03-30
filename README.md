# CRIC Comuneros - Sistema de Gestion de Comuneros

Sistema completo (backend + frontend) para el registro y consulta de comuneros del Consejo Regional Indigena del Cauca (CRIC), con enfoque territorial y control de acceso.

## Demo en Produccion

🌐 **https://d18vwgjs0gy921.cloudfront.net**

| Rol      | Email              | Password     |
|----------|--------------------|--------------|
| Admin    | admin@cric.org     | Admin123!    |
| Operador | operador@cric.org  | Operador123! |

## Arquitectura

### Local (Docker Compose)

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Frontend   │────▶│   Backend    │────▶│  PostgreSQL  │
│  React + TS  │     │ Express + TS │     │     16       │
│  Tailwind    │     │   TypeORM    │     │              │
│  Port: 5173  │     │  Port: 3000  │     │  Port: 5432  │
└──────────────┘     └──────────────┘     └──────────────┘
```

### Produccion (AWS + Supabase)

```
                    CloudFront
                   ┌─────┴─────┐
                   │           │
              /*   │    /api/* │
                   │           │
         ┌─────────┐   ┌──────────────┐
         │   S3    │   │ Lambda (Node)│
         │ Frontend│   │  Express API │
         └─────────┘   └──────┬───────┘
                              │
                     ┌────────┴────────┐
                     │    Supabase     │
                     │   PostgreSQL    │
                     └─────────────────┘
```

Infraestructura gestionada con **Terraform** (`infra/`), desplegada automaticamente via **GitHub Actions**.

## Stack Tecnologico

| Capa     | Tecnologia                                        |
|----------|---------------------------------------------------|
| Backend  | Express, TypeScript, TypeORM, Zod, Swagger         |
| Frontend | React, TypeScript, Vite, Tailwind CSS, Lucide      |
| Estado   | TanStack Query + React Context                     |
| BD       | PostgreSQL 16 (Supabase en produccion)             |
| Infra    | Terraform (Lambda, S3, CloudFront)                 |
| CI/CD    | GitHub Actions                                     |
| Tests    | Vitest, Testing Library                            |
| DevOps   | Docker Compose (local), Terraform (produccion)     |

## Requisitos

- Node.js 20+
- npm 9+
- Docker y Docker Compose (desarrollo local)
- Terraform 1.5+ (despliegue)
- AWS CLI configurado (despliegue)
- Cuenta en Supabase (despliegue)

## Levantar el Proyecto (Local)

### Opcion 1: Docker Compose (recomendado)

```bash
git clone <repo-url>
cd cric-comuneros
docker-compose up --build
```

Acceder a:
- Frontend: http://localhost:8080
- API: http://localhost:3000/api
- Swagger: http://localhost:3000/api/docs

### Opcion 2: Desarrollo Local

```bash
createdb cric_comuneros
npm install
npm run seed -w packages/backend
npm run dev:backend
npm run dev:frontend
```

Acceder a:
- Frontend: http://localhost:5173
- API: http://localhost:3000/api
- Swagger: http://localhost:3000/api/docs

## Despliegue a Produccion (AWS + Supabase)

El despliegue se divide en dos partes independientes:
1. **Infraestructura (Terraform)** - Se ejecuta una vez desde local para crear los recursos en AWS
2. **Codigo (GitHub Actions)** - Se ejecuta automaticamente en cada push a `main`

### Paso 1: Crear proyecto en Supabase

1. Ir a [supabase.com](https://supabase.com) y crear un proyecto
2. Copiar el connection string desde Settings > Direct > Transaction Pooler Connection string (URI)

### Paso 2: Crear la infraestructura con Terraform

```bash
cd infra
cp terraform.tfvars.example terraform.tfvars
# Editar terraform.tfvars con los valores reales

terraform init
terraform plan
terraform apply
```

Esto crea los siguientes recursos en AWS:

| Recurso              | Descripcion                                    |
|----------------------|------------------------------------------------|
| Lambda Function      | API Express empaquetada con serverless-http     |
| Lambda Function URL  | Endpoint HTTP publico para la Lambda            |
| S3 Bucket            | Hosting del frontend (SPA)                      |
| CloudFront           | CDN que unifica frontend (/*) y API (/api/*)   |
| IAM Role             | Permisos de ejecucion para Lambda               |

Al finalizar, Terraform muestra los outputs:

```
api_url                   = "https://xxx.lambda-url.us-east-1.on.aws/"
frontend_bucket           = "cric-comuneros-frontend"
cloudfront_url            = "https://dxxx.cloudfront.net"
cloudfront_distribution_id = "EXXX"
```

> El tfstate se guarda en local para esta prueba tecnica.
> En produccion se recomienda usar Terraform Cloud o un backend S3 + DynamoDB para el estado remoto.

### Paso 3: Configurar GitHub para CI/CD

En el repositorio, ir a Settings > Secrets and variables:

**Secrets:**

| Secret                  | Valor                                          |
|-------------------------|------------------------------------------------|
| `AWS_ACCESS_KEY_ID`     | Access key de IAM con permisos Lambda/S3/CF    |
| `AWS_SECRET_ACCESS_KEY` | Secret key correspondiente                     |
| `DATABASE_URL`          | Connection string de Supabase                  |
| `JWT_SECRET`            | Secreto para firmar JWT                        |

**Variables (Settings > Variables):**

| Variable                      | Valor (de los outputs de Terraform)            |
|-------------------------------|------------------------------------------------|
| `AWS_REGION`                  | `us-east-1`                                    |
| `LAMBDA_FUNCTION_NAME`        | `cric-comuneros-api`                           |
| `S3_BUCKET`                   | `cric-comuneros-frontend`                      |
| `CLOUDFRONT_DISTRIBUTION_ID`  | ID del output de Terraform                     |
| `API_URL`                     | URL de la Lambda Function                      |

### Paso 4: Push a main

```bash
git push origin main
```

El pipeline de GitHub Actions:
1. Ejecuta tests (backend + frontend)
2. Construye el backend y actualiza el codigo de la Lambda
3. Construye el frontend y lo sube a S3
4. Invalida la cache de CloudFront
5. Ejecuta el seed en la base de datos

### Estructura de Terraform

```
infra/
├── main.tf          # Provider y backend (S3 state)
├── variables.tf     # Variables (database_url, jwt_secret)
├── lambda.tf        # Lambda function + URL + IAM
├── s3.tf            # S3 bucket + policy
├── cloudfront.tf    # CloudFront distribution
└── outputs.tf       # URLs de salida
```

## Credenciales por Defecto

| Rol      | Email              | Password     |
|----------|--------------------|--------------|
| Admin    | admin@cric.org     | Admin123!    |
| Operador | operador@cric.org  | Operador123! |

## Permisos por Rol

| Accion   | Admin | Operador |
|----------|-------|----------|
| Leer     | Si    | Si       |
| Crear    | Si    | Si       |
| Editar   | Si    | No       |
| Eliminar | Si    | No       |

## API Endpoints

### Auth
- `POST /api/auth/login` - Iniciar sesion
- `GET /api/auth/me` - Usuario actual

### Territorios
- `GET /api/territories` - Listar (paginacion, busqueda)
- `GET /api/territories/:id` - Obtener por ID
- `POST /api/territories` - Crear
- `PUT /api/territories/:id` - Actualizar (admin)
- `DELETE /api/territories/:id` - Eliminar (admin)

### Comuneros
- `GET /api/comuneros` - Listar (paginacion, busqueda, filtros)
- `GET /api/comuneros/stats` - Estadisticas
- `GET /api/comuneros/:id` - Obtener por ID
- `POST /api/comuneros` - Crear
- `PUT /api/comuneros/:id` - Actualizar (admin)
- `DELETE /api/comuneros/:id` - Eliminar (admin)

## Modelo de Datos

### User
- id (UUID), email, password (bcrypt), fullName, role (admin/operator)

### Territory
- id (UUID), name (unique), description

### Comunero
- id (UUID), documentType, documentNumber (unique)
- firstName, secondName, firstLastName, secondLastName
- birthDate (edad calculada), sex, phone, email
- isActive, territoryId (FK -> Territory)

## Validaciones

| Capa                | Validaciones                                                      |
|---------------------|-------------------------------------------------------------------|
| Zod (backend)       | Tipos, min/max, regex, enums, UUID, fecha no futura               |
| Zod (frontend)      | Espejo del backend en formularios                                 |
| HTML attributes     | minLength, maxLength, max (date), type="email"                    |
| Service layer       | Unicidad documento, unicidad nombre territorio, integridad ref.   |
| Sanitizacion XSS    | Middleware que stripea HTML tags de todo request body              |
| TypeORM             | Queries parametrizadas (prevencion SQL Injection)                 |
| Helmet              | Headers de seguridad HTTP                                         |
| Regex               | Nombres: solo letras. Documento: solo digitos. Phone: formato     |

## Seguridad

- JWT para autenticacion (8h expiracion)
- bcrypt para hash de passwords
- Helmet para headers de seguridad
- Sanitizacion XSS en middleware
- TypeORM queries parametrizadas (prevencion SQL Injection)
- Validacion con Zod en todos los endpoints
- CORS configurado
- CloudFront con HTTPS (produccion)

## Tests

```bash
npm run test:backend    # 20 tests
npm run test:frontend   # 5 tests
npm test                # Todos
```

## Estructura del Proyecto

```
cric-comuneros/
├── docker-compose.yml
├── .github/workflows/ci.yml
├── infra/                     # Terraform (Lambda, S3, CloudFront)
├── packages/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── config/        # DB, env, swagger
│   │   │   ├── entities/      # TypeORM entities
│   │   │   ├── middleware/    # Auth, validation, errors, sanitize
│   │   │   ├── routes/        # Express routes + swagger docs
│   │   │   ├── services/      # Business logic
│   │   │   └── validators/    # Zod schemas
│   │   ├── tests/
│   │   └── Dockerfile
│   └── frontend/
│       ├── src/
│       │   ├── components/    # DataTable, Layout, Pagination, ConfirmDialog
│       │   ├── context/       # AuthContext
│       │   ├── hooks/         # TanStack Query hooks
│       │   ├── pages/         # Login, Dashboard, CRUD pages
│       │   ├── services/      # API client (axios)
│       │   └── types/
│       ├── tests/
│       └── Dockerfile
└── README.md
```

## Variables de Entorno

| Variable       | Default                | Descripcion                      |
|---------------|------------------------|----------------------------------|
| PORT          | 3000                   | Puerto del backend               |
| DB_HOST       | localhost              | Host de PostgreSQL (local)       |
| DB_PORT       | 5432                   | Puerto de PostgreSQL             |
| DB_USERNAME   | postgres               | Usuario de BD                    |
| DB_PASSWORD   | postgres               | Password de BD                   |
| DB_NAME       | cric_comuneros         | Nombre de la BD                  |
| DATABASE_URL  | -                      | Connection string (Supabase)     |
| JWT_SECRET    | (cambiar en prod)      | Secreto para JWT                 |
| JWT_EXPIRATION| 8h                     | Tiempo de expiracion             |
| CORS_ORIGIN   | http://localhost:5173  | Origen CORS permitido            |
| VITE_API_URL  | /api                   | URL del API (build frontend)     |
