# Getting Started with Leads Management API

This guide will help you get the application running and understand its architecture.

## 📋 Table of Contents
1. [Quick Start](#quick-start)
2. [Project Structure](#project-structure)
3. [Architecture Overview](#architecture-overview)
4. [API Usage](#api-usage)
5. [Development Workflow](#development-workflow)
6. [Troubleshooting](#troubleshooting)

---

## Quick Start

### Using Docker (Recommended - 2 minutes)

```bash
# 1. Create environment file
cp env.example .env

# 2. Edit .env and set a secure JWT_SECRET (min 32 characters)
# Example: JWT_SECRET="my-super-secret-key-that-is-very-long-and-secure-32-chars"

# 3. Start everything
docker-compose up --build

# Wait for: "🚀 Application is running on: http://localhost:3000"
```

**That's it!** The API is now running at http://localhost:3000

### Verify Installation

```bash
# Make the script executable (Linux/Mac)
chmod +x verify-setup.sh

# Run verification
./verify-setup.sh
```

---

## Project Structure

```
nestjs-leads-api/
│
├── 📁 prisma/                    # Database layer
│   ├── schema.prisma            # Database models
│   ├── migrations/              # Migration files (auto-generated)
│   └── seed.ts                  # Test data generator
│
├── 📁 src/                       # Application source code
│   │
│   ├── 📁 modules/               # Business modules
│   │   │
│   │   ├── 📁 auth/              # Authentication module
│   │   │   ├── 📁 domain/        # Business logic layer
│   │   │   │   ├── entities/    # User entity (pure TypeScript)
│   │   │   │   └── repositories/ # Repository interfaces
│   │   │   │
│   │   │   ├── 📁 application/   # Use cases layer
│   │   │   │   ├── dto/         # Data Transfer Objects
│   │   │   │   └── services/    # Business logic services
│   │   │   │
│   │   │   ├── 📁 infrastructure/ # Technical implementation
│   │   │   │   ├── mappers/     # Domain ↔ Prisma converters
│   │   │   │   └── repositories/ # Prisma repository implementations
│   │   │   │
│   │   │   ├── 📁 presentation/  # API layer
│   │   │   │   └── controllers/ # HTTP controllers
│   │   │   │
│   │   │   ├── guards/          # JWT authentication guard
│   │   │   ├── strategies/      # Passport JWT strategy
│   │   │   └── auth.module.ts   # Module definition
│   │   │
│   │   └── 📁 leads/             # Leads module (same structure)
│   │       ├── domain/          # Lead entity, enums, interfaces
│   │       ├── application/     # LeadsService, ExportService, DTOs
│   │       ├── infrastructure/  # PrismaLeadRepository, mappers
│   │       ├── presentation/    # LeadsController
│   │       └── leads.module.ts
│   │
│   ├── 📁 common/                # Shared utilities
│   │   ├── filters/             # Exception filters
│   │   ├── interceptors/        # Response transformers
│   │   ├── decorators/          # Custom decorators
│   │   └── interfaces/          # Shared interfaces
│   │
│   ├── 📁 config/                # Configuration
│   │   ├── configuration.ts     # App config
│   │   └── validation.schema.ts # Env validation (Joi)
│   │
│   ├── 📁 database/              # Database connection
│   │   └── prisma.service.ts    # Prisma client wrapper
│   │
│   ├── app.module.ts            # Root module
│   └── main.ts                  # Application bootstrap
│
├── 📄 Dockerfile                # Docker image definition
├── 📄 docker-compose.yml        # Multi-container setup
├── 📄 package.json              # Node.js dependencies
├── 📄 tsconfig.json             # TypeScript configuration
├── 📄 .eslintrc.js              # Code linting rules
├── 📄 .prettierrc               # Code formatting rules
├── 📄 env.example               # Environment template
│
└── 📚 Documentation
    ├── README.md                # Full documentation
    ├── QUICK_START.md           # 5-minute guide
    ├── AI_PROMPTS.md            # AI development process
    ├── PROJECT_SUMMARY.md       # What was built
    ├── GETTING_STARTED.md       # This file
    └── postman_collection.json  # API test collection
```

---

## Architecture Overview

### Modular Monolith Pattern

Each business capability is a **module** (Auth, Leads) with clear boundaries:

```
┌─────────────────────────────────────────┐
│          Application Layer              │
│  ┌─────────────┐     ┌─────────────┐   │
│  │  Auth Module│     │ Leads Module│   │
│  └─────────────┘     └─────────────┘   │
└─────────────────────────────────────────┘
           │                    │
           └────────┬───────────┘
                    │
         ┌──────────▼──────────┐
         │   Shared Services   │
         │  (Database, Config) │
         └─────────────────────┘
```

### Clean Architecture Layers (per module)

```
Presentation Layer (Controllers)
         ↓
Application Layer (Services, DTOs)
         ↓
Domain Layer (Entities, Interfaces)
         ↓
Infrastructure Layer (Repositories, Mappers)
         ↓
External Systems (Database, APIs)
```

**Dependency Rule**: Inner layers don't know about outer layers.

---

## API Usage

### 1. Authentication

**Login to get JWT token:**

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test@1234"
  }'
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

Save this token for subsequent requests!

### 2. Get Leads (Paginated)

```bash
curl -X GET "http://localhost:3000/api/leads?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "John Smith",
      "email": "john.smith@example.com",
      "phone": "+1-555-123-4567",
      "status": "new",
      "value": 5000.50,
      "createdAt": "2026-02-11T10:00:00.000Z"
    }
  ],
  "meta": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "totalPages": 5
  }
}
```

### 3. Filter Leads

**By status:**
```bash
curl "http://localhost:3000/api/leads?status=qualified" \
  -H "Authorization: Bearer TOKEN"
```

**By name (partial match):**
```bash
curl "http://localhost:3000/api/leads?name=John" \
  -H "Authorization: Bearer TOKEN"
```

**Multiple filters + sorting:**
```bash
curl "http://localhost:3000/api/leads?status=new&email=example.com&sortBy=value&order=desc" \
  -H "Authorization: Bearer TOKEN"
```

### 4. Export to CSV

```bash
curl "http://localhost:3000/api/leads/export?status=qualified" \
  -H "Authorization: Bearer TOKEN" \
  -o leads.csv
```

### 5. Swagger UI (Interactive)

Open in browser: **http://localhost:3000/api/docs**

1. Click **"Authorize"** button
2. Enter: `Bearer YOUR_TOKEN`
3. Click **"Authorize"**
4. Try endpoints interactively

---

## Development Workflow

### Local Development (without Docker)

```bash
# 1. Install Node.js dependencies
npm install

# 2. Start PostgreSQL (if not using Docker)
docker run --name postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=leads_db \
  -p 5432:5432 \
  -d postgres:16-alpine

# 3. Set up environment
cp env.example .env
# Edit .env with your settings

# 4. Run database migrations
npx prisma migrate dev

# 5. Seed test data
npx prisma db seed

# 6. Start development server (hot-reload)
npm run start:dev
```

### Available Scripts

```bash
# Development
npm run start:dev          # Start with hot-reload
npm run start:debug        # Start in debug mode

# Build
npm run build             # Compile TypeScript

# Production
npm run start:prod        # Run production build

# Database
npx prisma migrate dev    # Create & apply migration
npx prisma migrate deploy # Apply migrations (prod)
npx prisma db seed        # Seed database
npx prisma studio         # Open database GUI
npx prisma generate       # Generate Prisma Client

# Code Quality
npm run lint              # Run ESLint
npm run format            # Format with Prettier
```

### Making Changes

**Adding a new endpoint to Leads:**

1. Add DTO in `src/modules/leads/application/dto/`
2. Add method in `src/modules/leads/application/services/leads.service.ts`
3. Add controller method in `src/modules/leads/presentation/controllers/leads.controller.ts`
4. Add Swagger decorators for documentation

**Adding a new module:**

```bash
# Create structure
mkdir -p src/modules/newmodule/{domain,application,infrastructure,presentation}

# Follow the same layered structure as Auth/Leads
```

---

## Troubleshooting

### Port 3000 already in use

**Solution 1: Stop other services**
```bash
# Find what's using port 3000
lsof -i :3000  # Mac/Linux
netstat -ano | findstr :3000  # Windows

# Kill the process
```

**Solution 2: Change the port**
```yaml
# In docker-compose.yml
services:
  api:
    ports:
      - "3001:3000"  # Change 3001 to any free port
```

### Database connection errors

```bash
# Reset everything
docker-compose down -v  # Remove volumes
docker-compose up --build
```

### JWT_SECRET validation error

```bash
# Make sure JWT_SECRET in .env is at least 32 characters
JWT_SECRET="this-must-be-at-least-32-characters-long-change-me"
```

### Migrations not running

```bash
# Enter the API container
docker-compose exec api sh

# Manually run migrations
npx prisma migrate deploy
npx prisma db seed
```

### Cannot find module errors (TypeScript)

These are expected before running `npm install`. Once packages are installed:

```bash
npm install
npx prisma generate
npm run build
```

### Hot-reload not working (local dev)

```bash
# Restart dev server
npm run start:dev
```

---

## Testing the API

### Using cURL (command line)

See examples in [API Usage](#api-usage) section above.

### Using Postman

1. Import `postman_collection.json`
2. Collection has pre-configured requests
3. Token is automatically saved after login
4. All endpoints ready to test

### Using Swagger UI

1. Visit http://localhost:3000/api/docs
2. Click "Authorize" → Enter token
3. Try endpoints interactively
4. See request/response schemas

---

## Next Steps

✅ **You're ready to build!**

- Read [README.md](README.md) for comprehensive docs
- Check [AI_PROMPTS.md](AI_PROMPTS.md) to see how this was built
- Review [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for architecture details
- Explore the code starting from `src/main.ts`

### Learning Path

1. **Start here:** `src/main.ts` - Application bootstrap
2. **Then:** `src/app.module.ts` - See how modules connect
3. **Auth flow:** `src/modules/auth/` - Understand authentication
4. **Leads flow:** `src/modules/leads/` - See CRUD operations
5. **Repository pattern:** Check infrastructure layer implementations
6. **DTOs:** See validation in application/dto folders

### Extending the API

Want to add a new feature? Example: Add a "Companies" module:

1. Copy the `leads` module structure
2. Create Prisma schema for companies
3. Run migration: `npx prisma migrate dev --name add-companies`
4. Implement domain → application → infrastructure → presentation layers
5. Register module in `app.module.ts`

---

## Support

- **Issues?** Check [Troubleshooting](#troubleshooting) section
- **Questions?** Review [README.md](README.md)
- **Architecture?** See [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)

Happy coding! 🚀

