# Leads Management API

A production-ready NestJS REST API built with **Modular Monolith** architecture, featuring authentication, leads management with advanced filtering, pagination, sorting, and CSV export capabilities.

## 🏗️ Architecture

This project implements a **Modular Monolith** with **Clean Architecture** principles:

```
src/
├── modules/               # Business modules (Auth, Leads)
│   ├── auth/
│   │   ├── domain/       # Business entities and repository interfaces
│   │   ├── application/  # Use cases and DTOs
│   │   ├── infrastructure/ # Prisma repositories and mappers
│   │   └── presentation/ # Controllers
│   └── leads/
│       └── [same structure]
├── common/               # Shared utilities, filters, interceptors
├── config/              # Configuration and validation
└── database/            # Prisma service
```

### Key Architectural Decisions

1. **Modular Monolith**: Each business domain is isolated with clear boundaries, enabling future extraction to microservices
2. **Clean Architecture Layers**: Dependency inversion - domain defines interfaces, infrastructure implements them
3. **Repository Pattern**: Abstracts data access for flexibility and testability
4. **DTO Validation**: Input validation at API boundaries using class-validator
5. **JWT Stateless Authentication**: Scalable across multiple instances
6. **Type Safety**: End-to-end type safety with Prisma and TypeScript strict mode

## 🚀 Features

### Authentication
- **POST /api/auth/login** - JWT-based authentication
  - Email format validation
  - Password strength requirements (min 8 chars, 1 uppercase, 1 lowercase, 1 number)
  - Rate limiting (10 requests per 15 minutes)
  - Returns JWT token

### Leads Management (Protected)
- **GET /api/leads** - Paginated leads list
  - Pagination: `?page=1&limit=10`
  - Filtering: `?name=John&status=new&email=example.com`
  - Sorting: `?sortBy=createdAt&order=desc`
  - Filters by any column: name, email, phone, status, value
  
- **GET /api/leads/export** - Export filtered leads as CSV
  - Respects all filters and sorting
  - Streams CSV response

## 📋 Prerequisites

- **Node.js** 20+
- **Docker** & **Docker Compose**
- **npm** or **yarn**

## 🔧 Installation & Setup

### Option 1: Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nestjs-leads-api
   ```

2. **Create environment file**
   ```bash
   cp env.example .env
   ```
   Edit `.env` and update `JWT_SECRET` with a secure 32+ character string.

3. **Start with Docker Compose**
   ```bash
   docker-compose up --build
   ```

   This will:
   - Build the application
   - Start PostgreSQL database
   - Run Prisma migrations
   - Seed the database with test data
   - Start the API server

4. **Access the application**
   - API: http://localhost:3000
   - Swagger Docs: http://localhost:3000/api/docs

### Option 2: Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Setup PostgreSQL**
   - Install PostgreSQL locally or use Docker:
     ```bash
     docker run --name postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=leads_db -p 5432:5432 -d postgres:16-alpine
     ```

3. **Configure environment**
   ```bash
   cp env.example .env
   ```
   Update `DATABASE_URL` and `JWT_SECRET` in `.env`

4. **Run migrations and seed**
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

5. **Start development server**
   ```bash
   npm run start:dev
   ```

## 🧪 Testing the API

### Test Credentials
```
Email: test@example.com
Password: Test@1234
```

### Using cURL

**1. Login**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test@1234"}'
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**2. Get Leads (with pagination, filtering, sorting)**
```bash
curl -X GET "http://localhost:3000/api/leads?page=1&limit=10&status=new&sortBy=createdAt&order=desc" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**3. Export Leads as CSV**
```bash
curl -X GET "http://localhost:3000/api/leads/export?status=qualified" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -o leads.csv
```

### Using Swagger UI

Visit http://localhost:3000/api/docs

1. Click **Authorize** button
2. Enter your JWT token: `Bearer YOUR_TOKEN`
3. Try out the endpoints interactively

### Query Parameters for Leads

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `page` | number | Page number (default: 1) | `?page=2` |
| `limit` | number | Items per page (default: 10, max: 100) | `?limit=20` |
| `sortBy` | string | Sort field: id, name, email, phone, status, value, createdAt | `?sortBy=value` |
| `order` | string | Sort order: asc, desc | `?order=asc` |
| `name` | string | Filter by name (partial match) | `?name=John` |
| `email` | string | Filter by email (partial match) | `?email=example.com` |
| `phone` | string | Filter by phone (partial match) | `?phone=555` |
| `status` | enum | Filter by status: new, contacted, qualified, lost | `?status=new` |
| `value` | number | Filter by value (exact match) | `?value=5000` |

## 📁 Project Structure

```
.
├── prisma/
│   ├── schema.prisma        # Database schema
│   ├── migrations/          # Migration files
│   └── seed.ts             # Seed script
├── src/
│   ├── modules/
│   │   ├── auth/           # Authentication module
│   │   │   ├── domain/
│   │   │   ├── application/
│   │   │   ├── infrastructure/
│   │   │   └── presentation/
│   │   └── leads/          # Leads module
│   │       ├── domain/
│   │       ├── application/
│   │       ├── infrastructure/
│   │       └── presentation/
│   ├── common/             # Shared utilities
│   ├── config/             # Configuration
│   ├── database/           # Prisma service
│   ├── app.module.ts
│   └── main.ts
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

## 🗄️ Database Schema

### Users Table
- id (UUID, primary key)
- email (unique)
- password (hashed with bcrypt)
- createdAt, updatedAt

### Leads Table
- id (UUID, primary key)
- name (string)
- email (string)
- phone (string)
- status (enum: new, contacted, qualified, lost)
- value (decimal)
- createdAt (timestamp)

## 🔒 Security Features

- ✅ **Helmet**: Security headers
- ✅ **CORS**: Configurable origins
- ✅ **Rate Limiting**: On authentication endpoint
- ✅ **JWT Guards**: Protected endpoints
- ✅ **Password Hashing**: bcrypt with salt rounds
- ✅ **Input Validation**: class-validator with strict rules
- ✅ **SQL Injection Prevention**: Prisma type-safe queries
- ✅ **Error Sanitization**: No sensitive data in error responses

## 🛠️ Available Scripts

```bash
# Development
npm run start:dev          # Start with hot-reload
npm run start:debug        # Start in debug mode

# Build
npm run build             # Build for production

# Production
npm run start:prod        # Start production build

# Prisma
npm run prisma:generate   # Generate Prisma Client
npm run prisma:migrate    # Run migrations (dev)
npm run prisma:seed       # Seed database
npm run prisma:studio     # Open Prisma Studio

# Code Quality
npm run lint              # Run ESLint
npm run format            # Format code with Prettier
```

## 🐳 Docker Commands

```bash
# Start services
docker-compose up

# Start in detached mode
docker-compose up -d

# Rebuild containers
docker-compose up --build

# Stop services
docker-compose down

# View logs
docker-compose logs -f api

# Execute commands in container
docker-compose exec api npx prisma studio
```

## 📊 API Response Formats

### Success Response (List)
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "John Smith",
      "email": "john@example.com",
      "phone": "+1-555-123-4567",
      "status": "new",
      "value": 5000.50,
      "createdAt": "2026-02-11T10:00:00.000Z"
    }
  ],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  }
}
```

### Error Response
```json
{
  "statusCode": 400,
  "timestamp": "2026-02-11T10:00:00.000Z",
  "path": "/api/auth/login",
  "method": "POST",
  "message": "Validation failed",
  "errors": ["Email is required", "Password must be at least 8 characters long"]
}
```

## 🚦 Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `DATABASE_URL` | PostgreSQL connection string | - | ✅ |
| `JWT_SECRET` | JWT signing secret (min 32 chars) | - | ✅ |
| `JWT_EXPIRES_IN` | Token expiration time | 1h | ❌ |
| `PORT` | Application port | 3000 | ❌ |
| `NODE_ENV` | Environment | development | ❌ |
| `CORS_ORIGINS` | Allowed CORS origins (comma-separated) | http://localhost:3000 | ❌ |

## 🤖 AI-Assisted Development

This project was built using AI-powered development tools. See [AI_PROMPTS.md](AI_PROMPTS.md) for the key prompts and workflow used during development.

## 📝 License

MIT

## 👨‍💻 Author

Backend Developer Technical Assessment

