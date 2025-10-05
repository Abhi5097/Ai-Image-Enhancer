# AI Image Enhancer

## Overview

This is a full-stack web application that provides AI-powered image enhancement capabilities with 2x upscaling and intelligent filtering. The application is built with a React frontend and Express backend, emphasizing client-side processing for privacy and performance.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Radix UI primitives with custom styling

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Development**: tsx for TypeScript execution in development
- **Build**: esbuild for production bundling
- **Session Management**: connect-pg-simple for PostgreSQL session storage
- **API**: RESTful endpoints with /api prefix

### Database Layer
- **ORM**: Drizzle ORM with TypeScript-first approach
- **Database**: PostgreSQL (configured for Neon serverless)
- **Migrations**: Drizzle Kit for schema management
- **Schema**: Located in shared/schema.ts for type safety across frontend/backend

## Key Components

### Image Enhancement Engine
- **Location**: `client/src/lib/image-enhancer.ts` + `server/deepseek-api.ts`
- **Purpose**: Real AI image enhancement using DeepSeek API
- **Features**: 
  - File validation and size limits
  - Progress tracking with callbacks
  - DeepSeek API integration for professional enhancement
  - Real AI processing pipeline:
    - 2x upscaling using deep learning models
    - Intelligent noise reduction
    - Color enhancement with AI algorithms
    - Advanced sharpening and detail enhancement
    - Professional-grade results with actual AI processing

### UI Components
- **Component Library**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Key Components**:
  - LoadingOverlay for processing feedback
  - ErrorBoundary for error handling
  - Progress component for enhancement tracking
  - Toast notifications for user feedback

### Storage Interface
- **Location**: `server/storage.ts`
- **Pattern**: Interface-based design for storage abstraction
- **Current Implementation**: In-memory storage (MemStorage)
- **Future**: Designed to be easily swapped with database implementation

## Data Flow

1. **Image Upload**: User selects image file through drag-and-drop or file picker
2. **Client-side Validation**: File type, size, and format validation
3. **Processing**: Client-side enhancement using Canvas API
4. **Progress Tracking**: Real-time progress updates during enhancement
5. **Result Display**: Before/after comparison with download options
6. **Error Handling**: Comprehensive error boundaries and user feedback

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection
- **@tanstack/react-query**: Server state management
- **drizzle-orm**: Database ORM and query builder
- **express**: Web server framework
- **react**: UI framework
- **tailwindcss**: CSS framework

### UI Dependencies
- **@radix-ui/***: Accessible UI primitives
- **lucide-react**: Icon library
- **class-variance-authority**: Component variant management
- **cmdk**: Command menu component

### Development Dependencies
- **tsx**: TypeScript execution
- **esbuild**: Build tool
- **vite**: Development server and build tool
- **@replit/vite-plugin-***: Replit-specific development tools

## Deployment Strategy

### Development
- **Command**: `npm run dev`
- **Server**: tsx for TypeScript execution
- **Hot Reload**: Vite HMR for frontend, nodemon-like restart for backend
- **Environment**: NODE_ENV=development

### Production Build
- **Frontend**: Vite build to `dist/public`
- **Backend**: esbuild bundle to `dist/index.js`
- **Command**: `npm run build`

### Production Deployment
- **Command**: `npm start`
- **Server**: Node.js running bundled backend
- **Static Files**: Express serves built frontend from `dist/public`
- **Environment**: NODE_ENV=production

### Database
- **Development**: Drizzle push for schema sync
- **Production**: Migration-based deployment recommended
- **Connection**: Environment variable DATABASE_URL required

### Key Design Decisions

1. **Client-side Processing**: Image enhancement runs in browser for privacy and reduced server load
2. **Shared Schema**: TypeScript schema shared between frontend/backend for type safety
3. **Interface-based Storage**: Abstracted storage layer for easy database swapping
4. **Component Library**: shadcn/ui for consistent, accessible UI components
5. **ESM Modules**: Full ES module support throughout the application
6. **TypeScript-first**: Strong typing across all layers of the application