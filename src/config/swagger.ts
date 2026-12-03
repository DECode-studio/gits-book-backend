import { env } from './env';

export const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'GITS Book Catalog API',
    version: '1.0.0',
    description:
      'REST API for managing Books, Authors, and Publishers with JWT authentication (with token revocation), soft deletes, pagination, filtering, sorting, and cover image uploads.',
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}`,
      description: 'Local Development Server',
    },
  ],
  tags: [
    { name: 'Health', description: 'Service health check' },
    { name: 'Auth', description: 'JWT authentication & token revocation' },
    { name: 'Stats', description: 'Catalog overview statistics' },
    { name: 'Uploads', description: 'Cover image uploads' },
    { name: 'Authors', description: 'Author management (soft delete supported)' },
    { name: 'Publishers', description: 'Publisher management (soft delete supported)' },
    { name: 'Books', description: 'Book catalog management (soft delete supported)' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Validation failed' },
          errorCode: { type: 'string', example: 'VALIDATION_ERROR' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
      PaginationMeta: {
        type: 'object',
        properties: {
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
          total: { type: 'integer', example: 18 },
          totalPages: { type: 'integer', example: 2 },
          hasNextPage: { type: 'boolean', example: true },
          hasPrevPage: { type: 'boolean', example: false },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string', example: 'Catalog Admin' },
          email: { type: 'string', format: 'email', example: 'admin@gitsbooks.com' },
          role: { type: 'string', enum: ['USER', 'ADMIN'], example: 'USER' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      AuthorInput: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', example: 'Tere Liye' },
          bio: { type: 'string', nullable: true, example: 'Indonesian contemporary novelist.' },
          nationality: { type: 'string', nullable: true, example: 'Indonesian' },
          birthDate: { type: 'string', format: 'date', nullable: true, example: '1979-05-21' },
        },
      },
      PublisherInput: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', example: 'Republika Penerbit' },
          address: { type: 'string', nullable: true, example: 'Jakarta, Indonesia' },
          website: { type: 'string', format: 'uri', nullable: true, example: 'https://republika.co.id' },
          email: { type: 'string', format: 'email', nullable: true, example: 'info@republika.co.id' },
        },
      },
      BookInput: {
        type: 'object',
        required: ['title', 'isbn', 'publishedYear', 'authorId', 'publisherId'],
        properties: {
          title: { type: 'string', example: 'Bumi Manusia' },
          isbn: { type: 'string', example: '978-9799731234' },
          publishedYear: { type: 'integer', example: 1980 },
          pages: { type: 'integer', nullable: true, example: 535 },
          description: { type: 'string', nullable: true, example: 'Classic Indonesian novel.' },
          coverUrl: {
            type: 'string',
            nullable: true,
            description: 'Either an external http(s) URL or a path returned by POST /api/v1/uploads/cover',
            example: '/uploads/covers/sample.jpg',
          },
          authorId: { type: 'string', format: 'uuid' },
          publisherId: { type: 'string', format: 'uuid' },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Check API health status',
        responses: {
          200: { description: 'Service is healthy' },
        },
      },
    },
    '/api/v1/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'Jane Doe' },
                  email: { type: 'string', format: 'email', example: 'jane@example.com' },
                  password: { type: 'string', example: 'Password123!' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'User registered' },
          400: { description: 'Validation error' },
          409: { description: 'Email already exists' },
        },
      },
    },
    '/api/v1/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Authenticate user and issue JWT token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'admin@gitsbooks.com' },
                  password: { type: 'string', example: 'Password123!' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Login successful' },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/api/v1/auth/logout': {
      post: {
        tags: ['Auth'],
        security: [{ bearerAuth: [] }],
        summary: 'Logout and revoke the current JWT token',
        responses: {
          200: { description: 'Logged out and token revoked' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/v1/auth/me': {
      get: {
        tags: ['Auth'],
        security: [{ bearerAuth: [] }],
        summary: 'Get authenticated user profile',
        responses: {
          200: { description: 'User profile' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/v1/stats': {
      get: {
        tags: ['Stats'],
        security: [{ bearerAuth: [] }],
        summary: 'Get active catalog counts and recent books',
        responses: {
          200: { description: 'Catalog statistics' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/v1/uploads/cover': {
      post: {
        tags: ['Uploads'],
        security: [{ bearerAuth: [] }],
        summary: 'Upload a book cover image (JPEG, PNG, WebP, GIF)',
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['file'],
                properties: {
                  file: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Cover uploaded' },
          400: { description: 'Invalid file or missing file' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/v1/authors': {
      get: {
        tags: ['Authors'],
        security: [{ bearerAuth: [] }],
        summary: 'List active authors with pagination, filtering, and sorting',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'nationality', in: 'query', schema: { type: 'string' } },
          { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['name', 'nationality', 'createdAt', 'updatedAt'] } },
          { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] } },
        ],
        responses: { 200: { description: 'Authors list' }, 401: { description: 'Unauthorized' } },
      },
      post: {
        tags: ['Authors'],
        security: [{ bearerAuth: [] }],
        summary: 'Create a new author',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthorInput' } } },
        },
        responses: { 201: { description: 'Author created' }, 400: { description: 'Validation error' } },
      },
    },
    '/api/v1/authors/{id}': {
      get: {
        tags: ['Authors'],
        security: [{ bearerAuth: [] }],
        summary: 'Get author detail and active books',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Author detail' }, 404: { description: 'Not found' } },
      },
      put: {
        tags: ['Authors'],
        security: [{ bearerAuth: [] }],
        summary: 'Update an author',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthorInput' } } },
        },
        responses: { 200: { description: 'Author updated' }, 404: { description: 'Not found' } },
      },
      delete: {
        tags: ['Authors'],
        security: [{ bearerAuth: [] }],
        summary: 'Soft-delete an author (blocked if active books exist)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          200: { description: 'Author soft-deleted' },
          404: { description: 'Not found' },
          409: { description: 'Author still has active books' },
        },
      },
    },
    '/api/v1/authors/{id}/restore': {
      patch: {
        tags: ['Authors'],
        security: [{ bearerAuth: [] }],
        summary: 'Restore a soft-deleted author',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Author restored' }, 404: { description: 'Not found' } },
      },
    },
    '/api/v1/publishers': {
      get: {
        tags: ['Publishers'],
        security: [{ bearerAuth: [] }],
        summary: 'List active publishers with pagination, filtering, and sorting',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['name', 'createdAt', 'updatedAt'] } },
          { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] } },
        ],
        responses: { 200: { description: 'Publishers list' } },
      },
      post: {
        tags: ['Publishers'],
        security: [{ bearerAuth: [] }],
        summary: 'Create a new publisher',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/PublisherInput' } } },
        },
        responses: { 201: { description: 'Publisher created' }, 409: { description: 'Duplicate name' } },
      },
    },
    '/api/v1/publishers/{id}': {
      get: {
        tags: ['Publishers'],
        security: [{ bearerAuth: [] }],
        summary: 'Get publisher detail and active books',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Publisher detail' }, 404: { description: 'Not found' } },
      },
      put: {
        tags: ['Publishers'],
        security: [{ bearerAuth: [] }],
        summary: 'Update a publisher',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/PublisherInput' } } },
        },
        responses: { 200: { description: 'Publisher updated' }, 409: { description: 'Duplicate name' } },
      },
      delete: {
        tags: ['Publishers'],
        security: [{ bearerAuth: [] }],
        summary: 'Soft-delete a publisher (blocked if active books exist)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Publisher soft-deleted' }, 409: { description: 'Publisher still has active books' } },
      },
    },
    '/api/v1/publishers/{id}/restore': {
      patch: {
        tags: ['Publishers'],
        security: [{ bearerAuth: [] }],
        summary: 'Restore a soft-deleted publisher',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Publisher restored' } },
      },
    },
    '/api/v1/books': {
      get: {
        tags: ['Books'],
        security: [{ bearerAuth: [] }],
        summary: 'List active books with pagination, filtering, and sorting',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'authorId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'publisherId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'publishedYear', in: 'query', schema: { type: 'integer' } },
          {
            name: 'sortBy',
            in: 'query',
            schema: { type: 'string', enum: ['title', 'publishedYear', 'isbn', 'createdAt', 'updatedAt'] },
          },
          { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] } },
        ],
        responses: { 200: { description: 'Books list' } },
      },
      post: {
        tags: ['Books'],
        security: [{ bearerAuth: [] }],
        summary: 'Create a new book',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/BookInput' } } },
        },
        responses: { 201: { description: 'Book created' }, 400: { description: 'Validation error' }, 409: { description: 'Duplicate ISBN' } },
      },
    },
    '/api/v1/books/{id}': {
      get: {
        tags: ['Books'],
        security: [{ bearerAuth: [] }],
        summary: 'Get book detail with author and publisher',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Book detail' }, 404: { description: 'Not found' } },
      },
      put: {
        tags: ['Books'],
        security: [{ bearerAuth: [] }],
        summary: 'Update a book',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/BookInput' } } },
        },
        responses: { 200: { description: 'Book updated' }, 404: { description: 'Not found' } },
      },
      delete: {
        tags: ['Books'],
        security: [{ bearerAuth: [] }],
        summary: 'Soft-delete a book',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Book soft-deleted' }, 404: { description: 'Not found' } },
      },
    },
    '/api/v1/books/{id}/restore': {
      patch: {
        tags: ['Books'],
        security: [{ bearerAuth: [] }],
        summary: 'Restore a soft-deleted book',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Book restored' } },
      },
    },
  },
};
