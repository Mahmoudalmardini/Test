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
```

### 3. Clean Architecture Layers
```
Implement the Auth module following Clean Architecture:
- Domain layer: User entity, IUserRepository interface
- Infrastructure: PrismaUserRepository implementation, UserMapper
- Application: AuthService with validateUser() and login(), DTOs with class-validator
- Presentation: AuthController with Swagger decorators
- Include JwtStrategy and JwtAuthGuard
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

### Phase 1: Planning & Design (5 minutes)
1. Provided complete requirements to AI
2. AI generated architecture plan with file structure
3. Reviewed and approved Modular Monolith approach with Clean Architecture layers

### Phase 2: Foundation (10 minutes)
1. Generated project configuration files (package.json, tsconfig, etc.)
2. Created Prisma schema and seed script
3. Implemented configuration module with Joi validation
4. Set up global filters, interceptors, and decorators

### Phase 3: Authentication Module (15 minutes)
1. Implemented domain layer (User entity, IUserRepository)
2. Built infrastructure (PrismaUserRepository, UserMapper)
3. Created application layer (AuthService, DTOs with validators)
4. Added presentation layer (AuthController with Swagger)
5. Configured JWT strategy and guards
6. Added rate limiting

### Phase 4: Leads Module (20 minutes)
1. Implemented domain layer (Lead entity, LeadStatus enum, ILeadRepository)
2. Built infrastructure (PrismaLeadRepository with dynamic query building)
3. Created application layer (LeadsService, LeadsExportService)
4. Implemented QueryLeadsDto with all validation rules
5. Added presentation layer (LeadsController with both endpoints)
6. Implemented CSV export with streaming

### Phase 5: Integration & Documentation (10 minutes)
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
- "Password regex: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/"
- "CSV headers: id,name,email,phone,status,value,createdAt"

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

## Key Learnings

1. **Clear architecture upfront** saves time - AI generates better code when structure is defined
2. **Modular prompts** work better than monolithic ones
3. **Validation rules** should be explicit (not "strong password" but "min 8, 1 upper, 1 lower, 1 number")
4. **Repository pattern** helps AI understand separation of concerns
5. **DTOs with decorators** are AI-friendly and generate clean validation code

## Time Breakdown

| Phase | Duration | Tasks |
|-------|----------|-------|
| Planning | 5 min | Architecture design, requirements analysis |
| Foundation | 10 min | Config, Prisma, common utilities |
| Auth Module | 15 min | Full auth implementation with JWT |
| Leads Module | 20 min | CRUD, filtering, pagination, sorting |
| CSV Export | 5 min | Export service and streaming |
| Docker | 5 min | Dockerfile, docker-compose |
| Documentation | 10 min | README, API docs, this file |
| **Total** | **~70 min** | Complete production-ready API |

## Conclusion

AI-assisted development significantly accelerated the implementation of this production-ready API. By providing clear, structured prompts and following clean architecture principles, we achieved:

- ✅ Type-safe, maintainable code
- ✅ Complete separation of concerns
- ✅ Comprehensive validation and error handling
- ✅ Production-ready Docker setup
- ✅ Full API documentation
- ✅ Security best practices

The key is treating AI as a senior pair programmer: give it context, be specific, review its work, and iterate.

