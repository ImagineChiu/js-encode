# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Core Development
- `npm run dev` - Start development server
- `npm run build` - Build the application
- `npm run build:prod` - Build for production (includes API generation)
- `npm run test` - Run tests with Karma
- `npm run lint` - Run ESLint on src directory
- `npm run lint:fix` - Run ESLint with auto-fix

### API Generation
- `npm run generate:api` - Generate both WebAPI and SSE API clients
- `npm run generate:api:webapi` - Generate WebAPI client from openapi-webapi.json
- `npm run generate:api:sse` - Generate SSE API client from openapi-sse.json

### Full Development Setup
```bash
npm install
npm run start  # Generates APIs + starts dev server
```

### Releases
- `npm run release:patch/minor/major` - Create versioned releases
- `npm run release:beta` - Create beta releases

## Project Architecture

### Framework Stack
- **Angular 15.2** - Main framework with standalone components architecture
- **TypeScript** - Primary language
- **Tailwind CSS** - Styling framework
- **RxJS** - Reactive programming
- **Dayjs** - Date manipulation (configured for America/Caracas timezone)

### Directory Structure

#### Source Organization
- `src/app/` - Main application components
- `src/components/` - Reusable UI components organized by atomic design:
  - `atoms/` - Basic elements (buttons, icons, images)
  - `molecules/` - Component combinations (dropdowns, game cards)
  - `organize/` - Layout components (navbar)
- `src/library/` - Shared libraries and utilities
  - `openapi/` - Auto-generated API clients (DO NOT EDIT manually)
  - `fetcher/` - API state management system with loading states
- `src/services/` - Application services
- `src/config/` - Configuration files (routing, i18n, API endpoints)
- `src/interceptors/` - HTTP interceptors

#### Key API Architecture
The project uses a sophisticated API system with automatic endpoint selection:

1. **API Speed Testing** - Automatically tests multiple API endpoints at startup and selects the fastest one
2. **Dual API Setup** - Separate WebAPI and SSE API configurations with independent endpoint lists
3. **Auto-generated Clients** - Uses ng-openapi-gen to generate TypeScript clients from OpenAPI specs

### Component Architecture

#### Atomic Design Pattern
Components follow atomic design principles:
- **Atoms**: Base elements like `base-button`, `icon`, `img`
- **Molecules**: Combined functionality like `game-card`, `dropdown-menu`
- **Organize**: Layout and structural components like `navbar`

#### Standalone Components
All components use Angular's standalone architecture - no NgModules required.

### State Management

#### Fetcher Library
Custom reactive state management for API calls located at `src/library/fetcher/`:
- Automatic loading/error/success state handling
- Memory leak prevention with proper cleanup
- Type-safe API call wrappers
- Reusable across components

### API Configuration

#### Dynamic Endpoint Selection
- API endpoints configured in `src/config/api-endpoints.config.ts`
- Automatic speed testing via `ApiSpeedTestService` 
- Fallback mechanisms for failed endpoints
- Supports both localhost and production endpoint lists

#### OpenAPI Integration
- WebAPI spec: `openapi-webapi.json`
- SSE API spec: `openapi-sse.json`
- Generated clients in `src/library/openapi/` (auto-regenerated, don't edit)

### Internationalization
- Uses ngx-translate with JSON files in `src/assets/i18n/`
- Supports English and Traditional Chinese (zh-TW)
- Locale switcher component available

### Styling
- Tailwind CSS for utility-first styling
- SCSS for component-specific styles
- SVG icon system with acrool-react-icon

## Important Notes

### Git Configuration
The project requires case-sensitive file handling:
```bash
git config core.ignorecase false
```

### Node Version
Requires Node.js 22.x for compatibility.

### Development Workflow
1. Always run `npm run generate:api` after updating OpenAPI specs
2. Use `npm run lint:fix` before committing
3. The application initializes API endpoints automatically on startup
4. Test files follow `*.spec.ts` naming convention

### API Integration Pattern
When adding new API calls:
```typescript
import { WebApiService } from '@/library/openapi/webapi';

// Use the fetcher system for state management
constructor(private apiService: WebApiService) {
  this.dataState$ = this.apiUtils.createApiCall(
    'unique-key',
    () => this.apiService.yourApiMethod()
  );
}
```