export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'CRIC Comuneros API',
    version: '1.0.0',
    description: 'API para gestion de comuneros del Consejo Regional Indigena del Cauca',
  },
  servers: [{ url: '/api' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'admin@cric.org' },
          password: { type: 'string', minLength: 6, example: 'Admin123!' },
        },
      },
      LoginResponse: {
        type: 'object',
        properties: {
          token: { type: 'string' },
          user: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              email: { type: 'string' },
              fullName: { type: 'string' },
              role: { type: 'string', enum: ['admin', 'operator'] },
            },
          },
        },
      },
      Territory: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          description: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      CreateTerritory: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 100, example: 'RESGUARDO INDIGENA DE JAMBALO' },
          description: { type: 'string', maxLength: 500, example: 'Territorio ancestral del pueblo Nasa' },
        },
      },
      Comunero: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          documentType: { type: 'string', enum: ['CEDULA CIUDADANIA', 'TARJETA IDENTIDAD', 'REGISTRO CIVIL', 'CEDULA EXTRANJERIA', 'PASAPORTE'] },
          documentNumber: { type: 'string' },
          firstName: { type: 'string' },
          secondName: { type: 'string' },
          firstLastName: { type: 'string' },
          secondLastName: { type: 'string' },
          birthDate: { type: 'string', format: 'date' },
          sex: { type: 'string', enum: ['MASCULINO', 'FEMENINO'] },
          phone: { type: 'string' },
          email: { type: 'string' },
          isActive: { type: 'boolean' },
          territoryId: { type: 'string', format: 'uuid' },
          fullName: { type: 'string' },
          age: { type: 'integer' },
          territory: { $ref: '#/components/schemas/Territory' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      CreateComunero: {
        type: 'object',
        required: ['documentType', 'documentNumber', 'firstName', 'firstLastName', 'birthDate', 'sex', 'territoryId'],
        properties: {
          documentType: { type: 'string', enum: ['CEDULA CIUDADANIA', 'TARJETA IDENTIDAD', 'REGISTRO CIVIL', 'CEDULA EXTRANJERIA', 'PASAPORTE'] },
          documentNumber: { type: 'string', example: '1063174402' },
          firstName: { type: 'string', example: 'JOSE' },
          secondName: { type: 'string', example: 'ROBERTO' },
          firstLastName: { type: 'string', example: 'RUIZ' },
          secondLastName: { type: 'string', example: 'URANGO' },
          birthDate: { type: 'string', format: 'date', example: '1995-03-15' },
          sex: { type: 'string', enum: ['MASCULINO', 'FEMENINO'] },
          phone: { type: 'string', example: '3138921958' },
          email: { type: 'string', format: 'email' },
          isActive: { type: 'boolean', default: true },
          territoryId: { type: 'string', format: 'uuid' },
        },
      },
      PaginatedResponse: {
        type: 'object',
        properties: {
          data: { type: 'array', items: {} },
          total: { type: 'integer' },
          page: { type: 'integer' },
          limit: { type: 'integer' },
          totalPages: { type: 'integer' },
        },
      },
      Stats: {
        type: 'object',
        properties: {
          totalComuneros: { type: 'integer' },
          activeComuneros: { type: 'integer' },
          inactiveComuneros: { type: 'integer' },
          byGender: {
            type: 'object',
            properties: {
              MASCULINO: { type: 'integer' },
              FEMENINO: { type: 'integer' },
            },
          },
          byTerritory: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                territoryId: { type: 'string' },
                territoryName: { type: 'string' },
                count: { type: 'integer' },
              },
            },
          },
        },
      },
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          details: { type: 'array', items: { type: 'object', properties: { field: { type: 'string' }, message: { type: 'string' } } } },
        },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Iniciar sesion',
        security: [],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } } },
        responses: {
          200: { description: 'Login exitoso', content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginResponse' } } } },
          401: { description: 'Credenciales invalidas', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Obtener usuario actual',
        responses: {
          200: { description: 'Datos del usuario' },
          401: { description: 'No autenticado' },
        },
      },
    },
    '/territories': {
      get: {
        tags: ['Territorios'],
        summary: 'Listar territorios',
        parameters: [
          { in: 'query', name: 'page', schema: { type: 'integer', default: 1 } },
          { in: 'query', name: 'limit', schema: { type: 'integer', default: 10 } },
          { in: 'query', name: 'search', schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Lista paginada de territorios', content: { 'application/json': { schema: { $ref: '#/components/schemas/PaginatedResponse' } } } },
        },
      },
      post: {
        tags: ['Territorios'],
        summary: 'Crear territorio',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateTerritory' } } } },
        responses: {
          201: { description: 'Territorio creado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Territory' } } } },
          409: { description: 'Nombre duplicado' },
        },
      },
    },
    '/territories/{id}': {
      get: {
        tags: ['Territorios'],
        summary: 'Obtener territorio por ID',
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          200: { description: 'Territorio encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Territory' } } } },
          404: { description: 'No encontrado' },
        },
      },
      put: {
        tags: ['Territorios'],
        summary: 'Actualizar territorio (solo admin)',
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateTerritory' } } } },
        responses: {
          200: { description: 'Territorio actualizado' },
          403: { description: 'Sin permisos' },
          404: { description: 'No encontrado' },
        },
      },
      delete: {
        tags: ['Territorios'],
        summary: 'Eliminar territorio (solo admin)',
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          204: { description: 'Eliminado' },
          403: { description: 'Sin permisos' },
          409: { description: 'Tiene comuneros asociados' },
        },
      },
    },
    '/comuneros': {
      get: {
        tags: ['Comuneros'],
        summary: 'Listar comuneros',
        parameters: [
          { in: 'query', name: 'page', schema: { type: 'integer', default: 1 } },
          { in: 'query', name: 'limit', schema: { type: 'integer', default: 10 } },
          { in: 'query', name: 'search', schema: { type: 'string' }, description: 'Buscar por nombre o documento' },
          { in: 'query', name: 'territoryId', schema: { type: 'string', format: 'uuid' } },
          { in: 'query', name: 'isActive', schema: { type: 'string', enum: ['true', 'false'] } },
          { in: 'query', name: 'sex', schema: { type: 'string', enum: ['MASCULINO', 'FEMENINO'] } },
        ],
        responses: {
          200: { description: 'Lista paginada de comuneros', content: { 'application/json': { schema: { $ref: '#/components/schemas/PaginatedResponse' } } } },
        },
      },
      post: {
        tags: ['Comuneros'],
        summary: 'Crear comunero',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateComunero' } } } },
        responses: {
          201: { description: 'Comunero creado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Comunero' } } } },
          400: { description: 'Datos invalidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          409: { description: 'Documento duplicado' },
        },
      },
    },
    '/comuneros/stats': {
      get: {
        tags: ['Comuneros'],
        summary: 'Estadisticas de comuneros',
        parameters: [{ in: 'query', name: 'territoryId', schema: { type: 'string', format: 'uuid' }, description: 'Filtrar por territorio' }],
        responses: {
          200: { description: 'Estadisticas', content: { 'application/json': { schema: { $ref: '#/components/schemas/Stats' } } } },
        },
      },
    },
    '/comuneros/{id}': {
      get: {
        tags: ['Comuneros'],
        summary: 'Obtener comunero por ID',
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          200: { description: 'Comunero encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Comunero' } } } },
          404: { description: 'No encontrado' },
        },
      },
      put: {
        tags: ['Comuneros'],
        summary: 'Actualizar comunero (solo admin)',
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateComunero' } } } },
        responses: {
          200: { description: 'Comunero actualizado' },
          403: { description: 'Sin permisos' },
          404: { description: 'No encontrado' },
        },
      },
      delete: {
        tags: ['Comuneros'],
        summary: 'Eliminar comunero (solo admin)',
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          204: { description: 'Eliminado' },
          403: { description: 'Sin permisos' },
          404: { description: 'No encontrado' },
        },
      },
    },
  },
};
