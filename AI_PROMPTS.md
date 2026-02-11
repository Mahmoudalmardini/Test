# AI-Assisted Development Prompts

This document outlines the key prompts and workflow used to build this NestJS Leads Management API with AI assistance.

## Initial Architecture Planning Prompt

```
You are a senior backend architect specialized in NestJS, Domain-Driven Design, and Modular Monolith architecture.

Generate a production-ready NestJS REST API using:
- NestJS (TypeScript)
- PostgreSQL
- Prisma ORM
- Docker & Docker Compose
- Modular Monolith architecture
- Clean Architecture principles inside each module

PROJECT REQUIREMENTS:

1) Authentication Module
   - POST /api/auth/login
   - Email and password validation
   - JWT token generation
   - Rate limiting
   - bcrypt password hashing

2) Leads Module
   - GET /api/leads (pagination, filtering, sorting)
   - GET /api/leads/export (CSV export)
   - Protected with JWT
   - PostgreSQL table with: id, name, email, phone, status (enum), value (decimal), created_at
   - Dynamic filtering by any column
   - SQL injection prevention

Architecture Requirements:
- Each module must have: domain/, application/, infrastructure/, presentation/ layers
- Repository pattern with dependency inversion
- Global validation, error handling, and security
- Swagger documentation
- Docker multi-stage build
```

## Complete Implementation Plan

The following is the detailed implementation plan that was generated and executed:

### Architecture Overview

This is a **Modular Monolith** with clean architecture principles, organized as follows:

```mermaid
graph TB
    subgraph presentation [Presentation Layer]
        AuthController[Auth Controller]
        LeadsController[Leads Controller]
    end
    
    subgraph application [Application Layer]
        AuthService[Auth Service]
        LeadsService[Leads Service]
        LeadsExportService[Export Service]
    end
    
    subgraph domain [Domain Layer]
        UserEntity[User Entity]
        LeadEntity[Lead Entity]
        IUserRepo[IUserRepository]
        ILeadRepo[ILeadRepository]
    end
    
    subgraph infrastructure [Infrastructure Layer]
        PrismaUserRepo[Prisma User Repo]
        PrismaLeadRepo[Prisma Lead Repo]
        PrismaService[Prisma Service]
    end
    
    AuthController --> AuthService
    LeadsController --> LeadsService
    LeadsController --> LeadsExportService
    AuthService --> IUserRepo
    LeadsService --> ILeadRepo
    LeadsExportService --> ILeadRepo
    IUserRepo -.implements.-> PrismaUserRepo
    ILeadRepo -.implements.-> PrismaLeadRepo
    PrismaUserRepo --> PrismaService
    PrismaLeadRepo --> PrismaService
```

### Project Structure

```
src/
├── modules/
│   ├── auth/
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   └── user.entity.ts
│   │   │   └── repositories/
│   │   │       └── user.repository.interface.ts
│   │   ├── application/
│   │   │   ├── services/
│   │   │   │   └── auth.service.ts
│   │   │   └── dto/
│   │   │       ├── login.dto.ts
│   │   │       └── auth-response.dto.ts
│   │   ├── infrastructure/
│   │   │   ├── repositories/
│   │   │   │   └── prisma-user.repository.ts
│   │   │   └── mappers/
│   │   │       └── user.mapper.ts
│   │   ├── presentation/
│   │   │   └── controllers/
│   │   │       └── auth.controller.ts
│   │   ├── guards/
│   │   │   └── jwt-auth.guard.ts
│   │   ├── strategies/
│   │   │   └── jwt.strategy.ts
│   │   └── auth.module.ts
│   │
│   └── leads/
│       ├── domain/
│       │   ├── entities/
│       │   │   └── lead.entity.ts
│       │   ├── enums/
│       │   │   └── lead-status.enum.ts
│       │   └── repositories/
│       │       └── lead.repository.interface.ts
│       ├── application/
│       │   ├── services/
│       │   │   ├── leads.service.ts
│       │   │   └── leads-export.service.ts
│       │   └── dto/
│       │       ├── query-leads.dto.ts
│       │       └── lead-response.dto.ts
│       ├── infrastructure/
│       │   ├── repositories/
│       │   │   └── prisma-lead.repository.ts
│       │   └── mappers/
│       │       └── lead.mapper.ts
│       ├── presentation/
│       │   └── controllers/
│       │       └── leads.controller.ts
│       └── leads.module.ts
│
├── common/
│   ├── filters/
│   │   └── http-exception.filter.ts
│   ├── interceptors/
│   │   └── transform.interceptor.ts
│   ├── decorators/
│   │   └── api-paginated-response.decorator.ts
│   └── interfaces/
│       └── paginated-response.interface.ts
│
├── config/
│   ├── configuration.ts
│   └── validation.schema.ts
│
├── database/
│   └── prisma.service.ts
│
├── app.module.ts
└── main.ts
```

### Implementation Steps

#### 1. Project Initialization & Dependencies

**Install dependencies:**
- `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`
- `@nestjs/config`, `@nestjs/jwt`, `@nestjs/passport`, `@nestjs/swagger`, `@nestjs/throttler`
- `@prisma/client`, `prisma` (dev)
- `passport`, `passport-jwt`, `bcrypt`, `@types/bcrypt`
- `class-validator`, `class-transformer`
- `helmet`, `@types/passport-jwt`
- `joi` (environment validation)

**Configuration files:**
- `package.json` with scripts for dev, build, start, migrate, seed
- `tsconfig.json` with strict mode
- `.env.example` template
- `.gitignore`
- `.dockerignore`

#### 2. Database Setup (Prisma + PostgreSQL)

**Prisma Schema** (`prisma/schema.prisma`):
```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("users")
}

model Lead {
  id        String      @id @default(uuid())
  name      String
  email     String
  phone     String
  status    LeadStatus
  value     Decimal     @db.Decimal(10, 2)
  createdAt DateTime    @default(now()) @map("created_at")

  @@map("leads")
}

enum LeadStatus {
  new
  contacted
  qualified
  lost
}
```

**Seed Script** (`prisma/seed.ts`):
- Create test user: `test@example.com` / `Test@1234` (bcrypt hashed)
- Create 50 sample leads with realistic data
- Various statuses, values, dates

#### 3. Environment Configuration

**Configuration Module** (`src/config/`):
- Use `@nestjs/config` with Joi validation
- Required env vars: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` (default: "1h"), `PORT` (default: 3000), `NODE_ENV`

#### 4. Authentication Module

**Domain Layer:**
- `User` entity with validation
- `IUserRepository` interface with `findByEmail()` method

**Infrastructure Layer:**
- `PrismaUserRepository` implements `IUserRepository`
- `UserMapper` to convert Prisma models to domain entities

**Application Layer:**
- `AuthService`:
  - `validateUser(email, password)`: bcrypt comparison
  - `login(user)`: generate JWT with payload `{ sub: userId, email }`
- DTOs:
  - `LoginDto`: email (IsEmail), password (IsString, MinLength, Matches)
  - `AuthResponseDto`: access_token

**Presentation Layer:**
- `AuthController`: `POST /api/auth/login`
- Uses `@Body()` with ValidationPipe
- Returns JWT token or 401 Unauthorized

**Security:**
- `JwtStrategy` with passport-jwt
- `JwtAuthGuard` using `@nestjs/passport`
- Rate limiting on `/api/auth/login` (10 requests per 15 minutes)

#### 5. Leads Module

**Domain Layer:**
- `Lead` entity with typed properties
- `LeadStatus` enum
- `ILeadRepository` interface: `findAll(filters, pagination, sorting)`, `count(filters)`

**Infrastructure Layer:**
- `PrismaLeadRepository` implements `ILeadRepository`
- Build dynamic Prisma queries from filters
- SQL injection prevention via Prisma's type-safe queries
- `LeadMapper` for entity conversion

**Application Layer:**
- `LeadsService`: `findAll(queryDto)` with pagination, filtering, sorting
- `LeadsExportService`: `exportToCsv(queryDto)` - reuses filtering logic, converts to CSV
- DTOs: `QueryLeadsDto`, `LeadResponseDto`, `PaginatedResponseDto<T>`

**Presentation Layer:**
- `LeadsController`:
  - `@UseGuards(JwtAuthGuard)` on all endpoints
  - `GET /api/leads`: paginated list with filters
  - `GET /api/leads/export`: CSV download
  - Swagger decorators for documentation

#### 6. Global Infrastructure

**Exception Handling:**
- `HttpExceptionFilter`: Catch all HTTP exceptions, return standardized format

**Validation:**
- Global ValidationPipe in `main.ts`:
  - `whitelist: true`
  - `forbidNonWhitelisted: true`
  - `transform: true`
  - `transformOptions: { enableImplicitConversion: true }`

**Security:**
- Helmet middleware
- CORS configuration (configurable origins)
- Throttler module for rate limiting

#### 7. Swagger Documentation

**Setup in `main.ts`:**
- Document all endpoints
- Add JWT Bearer auth
- Tag modules: `@ApiTags('Auth')`, `@ApiTags('Leads')`
- Available at `/api/docs`

#### 8. Docker Setup

**Dockerfile (multi-stage build):**
- Stage 1: Dependencies
- Stage 2: Build
- Stage 3: Production

**docker-compose.yml:**
- PostgreSQL service
- API service with auto-migration

#### 9. Documentation

- README.md with comprehensive setup instructions
- AI_PROMPTS.md (this file)
- Postman collection with all endpoints

#### 10. Testing & Quality

**Validation Coverage:**
- Email format validation (class-validator `@IsEmail()`)
- Password strength validation with strict rules (see [Password Requirements](#password-requirements) section below)
- Empty field validation (class-validator)
- Enum validation for status
- Sort column whitelist validation

**Code Quality:**
- TypeScript strict mode
- ESLint configuration
- Prettier for formatting
- Consistent naming conventions
- Dependency injection throughout

## Password Requirements

The application implements strict password validation rules to ensure security. The password requirements are:

### Password Strength Rules

1. **Minimum Length**: 8 characters
2. **At least 1 lowercase letter** (a-z)
3. **At least 1 uppercase letter** (A-Z)
4. **At least 1 number** (0-9)

### Implementation

The password validation is implemented in `src/modules/auth/application/dto/login.dto.ts` using class-validator decorators:

```typescript
@IsString()
@IsNotEmpty({ message: 'Password is required' })
@MinLength(8, { message: 'Password must be at least 8 characters long' })
@Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
  message: 'Password must contain at least 1 uppercase letter, 1 lowercase letter, and 1 number',
})
password: string;
```

### Validation Regex

The regex pattern used: `/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/`

**Breakdown:**
- `^` - Start of string
- `(?=.*[a-z])` - Positive lookahead: at least one lowercase letter
- `(?=.*[A-Z])` - Positive lookahead: at least one uppercase letter
- `(?=.*\d)` - Positive lookahead: at least one digit
- `.{8,}` - At least 8 characters of any type
- `$` - End of string

### Examples

**Valid Passwords:**
- `Test@1234` ✅
- `Password123` ✅
- `Abcdef1!` ✅
- `MyP@ssw0rd` ✅

**Invalid Passwords:**
- `test1234` ❌ (no uppercase)
- `TEST1234` ❌ (no lowercase)
- `Testtest` ❌ (no number)
- `Te1` ❌ (too short, less than 8 characters)
- `test` ❌ (too short, no uppercase, no number)

### Error Messages

When validation fails, users receive clear error messages:
- `"Password is required"` - if password field is empty
- `"Password must be at least 8 characters long"` - if password is too short
- `"Password must contain at least 1 uppercase letter, 1 lowercase letter, and 1 number"` - if password doesn't meet complexity requirements

### Test Credentials

The seed script creates a test user with a password that meets all requirements:
- **Email**: `test@example.com`
- **Password**: `Test@1234` (meets all requirements: 8+ chars, uppercase, lowercase, number)

## Key Iterative Prompts Used

### 1. Project Structure Setup
```
Create the initial NestJS project structure with:
- package.json with all required dependencies (@nestjs/jwt, @nestjs/passport, @prisma/client, bcrypt, etc.)
- tsconfig.json with strict mode and path aliases
- .eslintrc and .prettierrc
- .gitignore and .dockerignore
```

### 2. Database Schema Design
```
Create Prisma schema for:
- Users table: id (uuid), email (unique), password (hashed), timestamps
- Leads table: id (uuid), name, email, phone, status (enum: new/contacted/qualified/lost), value (decimal), createdAt
- Include seed script with test user (Test@1234) and 50 sample leads with realistic data
note: we change the ID it later to integer based on the requierment of the task
```

### 3. Clean Architecture Layers
```
Implement the Auth module following Clean Architecture:
- Domain layer: User entity, IUserRepository interface
- Infrastructure: PrismaUserRepository implementation, UserMapper
- Application: AuthService with validateUser() and login(), DTOs with class-validator
- Presentation: AuthController with Swagger decorators
- Include JwtStrategy and JwtAuthGuard
- Password validation: min 8 chars, 1 uppercase, 1 lowercase, 1 number (see Password Requirements section)
```

### 4. Advanced Filtering Implementation
```
Implement dynamic filtering in Leads repository:
- Build Prisma where clause from query params
- Support partial string matching (case-insensitive)
- Support exact enum matching
- Allow filtering by any column
- Use Prisma's type safety to prevent SQL injection
```

### 5. CSV Export Feature
```
Create LeadsExportService that:
- Reuses filtering logic from LeadsService
- Converts Lead entities to CSV format
- Handles CSV escaping (commas, quotes, newlines)
- Returns StreamableFile with proper headers
- Ignores pagination for export (exports all filtered results)
```

### 6. Error Handling & Validation
```
Implement global error handling:
- HttpExceptionFilter for consistent error responses
- Global ValidationPipe with whitelist and transform
- Structured error format with statusCode, timestamp, path, message, errors
- Catch-all filter for unexpected errors (log but don't expose)
```

### 7. Docker Setup
```
Create production-ready Docker configuration:
- Multi-stage Dockerfile (deps, builder, runner)
- docker-compose.yml with PostgreSQL and API
- Health checks for both services
- Run migrations and seed on startup
- Use non-root user for security
```

### 8. Documentation
```
Generate comprehensive README.md with:
- Architecture explanation with diagram
- Setup instructions for Docker and local development
- API usage examples with cURL
- Query parameters table
- Database schema
- Security features list
- Environment variables documentation
```

## AI Development Workflow

### Phase 1: Planning & Design
1. Provided complete requirements to AI
2. AI generated architecture plan with file structure
3. Reviewed and approved Modular Monolith approach with Clean Architecture layers

### Phase 2: Foundation 
1. Generated project configuration files (package.json, tsconfig, etc.)
2. Created Prisma schema and seed script
3. Implemented configuration module with Joi validation
4. Set up global filters, interceptors, and decorators

### Phase 3: Authentication Module
1. Implemented domain layer (User entity, IUserRepository)
2. Built infrastructure (PrismaUserRepository, UserMapper)
3. Created application layer (AuthService, DTOs with validators)
4. Added presentation layer (AuthController with Swagger)
5. Configured JWT strategy and guards
6. Added rate limiting

### Phase 4: Leads Module
1. Implemented domain layer (Lead entity, LeadStatus enum, ILeadRepository)
2. Built infrastructure (PrismaLeadRepository with dynamic query building)
3. Created application layer (LeadsService, LeadsExportService)
4. Implemented QueryLeadsDto with all validation rules
5. Added presentation layer (LeadsController with both endpoints)
6. Implemented CSV export with streaming

### Phase 5: Integration & Documentation
1. Created main AppModule and main.ts with Swagger
2. Configured Docker and docker-compose
3. Wrote comprehensive README
4. Created this AI_PROMPTS.md documentation

## Prompt Engineering Techniques Used

### 1. Role-Based Prompting
Started with: "You are a senior backend architect specialized in..."
This set the context for high-quality, production-ready code.

### 2. Structured Requirements
Provided clear, numbered requirements with specific technical details:
- Endpoints with exact paths
- Validation rules (min 8 chars, 1 uppercase, etc.)
- Architecture layers (domain, application, infrastructure, presentation)

### 3. Incremental Building
Rather than requesting entire codebase at once, built module by module:
- Foundation → Auth → Leads → Export → Docker → Docs
This allowed for review and refinement at each stage.

### 4. Specific Technical Constraints
Explicitly mentioned:
- "Use Prisma's type-safe queries to prevent SQL injection"
- "Implement repository pattern with dependency inversion"
- "Multi-stage Docker build with non-root user"
- "Rate limiting: 10 requests per 15 minutes"

### 5. Example-Driven Prompts
Provided exact examples when needed:
- "Status must be one of: new, contacted, qualified, lost"
- "Password requirements: min 8 chars, 1 uppercase, 1 lowercase, 1 number (regex: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/)"
- "CSV headers: id,name,email,phone,status,value,createdAt"

**Note:** See the [Password Requirements](#password-requirements) section below for complete details on password validation rules.

## Tips for AI-Assisted Backend Development

1. **Start with Architecture**: Define the structure before implementation
2. **Layer by Layer**: Build each architectural layer sequentially
3. **Be Specific**: Provide exact requirements, not vague descriptions
4. **Review Each Step**: Check generated code before moving to next module
5. **Ask for Explanations**: Request comments and documentation
6. **Iterate**: Refine prompts based on output quality
7. **Test Cases**: Include validation and error scenarios in prompts

## AI Tools Used

- **Cursor AI** - Primary development environment with Claude integration
- **Claude Sonnet 4.5** - Code generation and architecture planning
- **AI Autocomplete** - Variable naming and boilerplate code
- **Chat GPT** - we use first to make a decision for the best practice of doing the task and generate a prompt that make this practice
## Key Learnings

1. **Clear architecture upfront** saves time - AI generates better code when structure is defined
2. **Modular prompts** work better than monolithic ones
3. **Validation rules** should be explicit (not "strong password" but "min 8, 1 upper, 1 lower, 1 number")
4. **Repository pattern** helps AI understand separation of concerns
5. **DTOs with decorators** are AI-friendly and generate clean validation code


## Conclusion

AI-assisted development significantly accelerated the implementation of this production-ready API. By providing clear, structured prompts and following clean architecture principles, we achieved:

- ✅ Type-safe, maintainable code
- ✅ Complete separation of concerns
- ✅ Comprehensive validation and error handling
- ✅ Production-ready Docker setup
- ✅ Full API documentation
- ✅ Security best practices

The key is treating AI as a senior pair programmer: give it context, be specific, review its work, and iterate.

