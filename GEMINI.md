# Drivefy Project Overview

Drivefy is a car rental management system featuring a NestJS-based backend and a React-powered frontend.

## Project Structure

- **`newbackend/`**: A modern NestJS backend providing a REST API via Sequelize ORM.
- **`site/`**: A modern React 19 frontend built with Vite and TypeScript.
- **`backend/`**: (Deprecated) Original Symfony 6.4 PHP application.

---

## Backend (`newbackend/`)

### Technology Stack
- **Framework**: NestJS
- **ORM**: Sequelize (with `sequelize-typescript`)
- **Language**: TypeScript
- **Database**: PostgreSQL (managed via Docker)
- **Authentication**: JWT (Passport.js)
- **Documentation**: Swagger UI at `/api/docs`

### Key Directories
- `src/models`: Sequelize models (Car, Rent, Client, User, etc.).
- `src/modules`: Domain-specific modules (Auth, Cars, Rents, Users).
- `src/dtos`: Data Transfer Objects with `class-validator` for input validation.
- `src/enums`: Shared domain enums (CarStatus, RentStatus).

### Setup & Commands
- **Install Dependencies**: `npm install`
- **Start Development Server**: `npm run start:dev`
- **Build for Production**: `npm run build`
- **Database Migrations**: Managed via Sequelize (Models synchronize automatically in dev).
- **Swagger Documentation**: Accessible at `http://localhost:3000/api/docs`

---

## Frontend (`site/`)

### Technology Stack
- **Framework**: React 19
- **Build Tool**: Vite 8
- **Language**: TypeScript
- **Linting**: ESLint with TypeScript support

### Key Directories
- `src/`: React source code (Components, Hooks, State, etc.).
- `public/`: Static assets.

### Setup & Commands
- **Install Dependencies**: `npm install`
- **Start Development Server**: `npm run dev`
- **Build for Production**: `npm run build`
- **Lint Code**: `npm run lint`

---

## Development Conventions

- **API-First**: The backend provides a REST API documented with Swagger.
- **Type Safety**: Use TypeScript in both the frontend and backend.
- **DTOs & Validation**: Use `class-validator` for all incoming requests to ensure data integrity.
- **State Management**: React 19 features should be utilized where appropriate.
- **Testing**: Backend logic should be covered by Jest tests in the `newbackend/test/` directory.
- **Swagger**: Always update decorators in Controllers and DTOs to keep documentation accurate.
