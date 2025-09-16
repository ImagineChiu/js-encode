# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm run dev` - Start development server with hot reload using nodemon and ts-node (runs on port 8081)
- `npm run build` - Compile TypeScript to JavaScript in `dist/` directory
- `npm run build:watch` - Compile TypeScript with watch mode
- `npm run start` - Run production server from compiled JavaScript
- `npm run clean` - Remove compiled `dist/` directory

## Project Architecture

This is an Express.js API server written in TypeScript that demonstrates different response encoding techniques including JSON, MessagePack, Base64, and custom encryption.

### Core Architecture

**Entry Point**: `src/app.ts` - Sets up Express server with CORS middleware and routes

**Router System**: `src/routes/api.ts` - Dynamically registers routes from controller configuration using `@acrool/js-utils/object` utilities

**Controller Pattern**: `src/controllers/APIController.ts` - Centralized route definitions with method and handler mappings:
- Routes are defined as objects with `method` (get/post) and `func` (handler function)
- All routes are auto-registered through the router system

### Key Features & Endpoints

1. **Standard JSON API** (`/api/startGame`) - Basic JSON response
2. **MessagePack Encoding** (`/api/startGameWithMsgPack`) - Binary serialization using `msgpack-lite`
3. **Base64 Encoding** (`/api/startGameWithBase64`) - JSON data encoded as Base64
4. **Custom Encryption** (`/api/startGameWithPoc`) - Advanced encrypted response with shuffled segments

### Encoding & Encryption System

**Custom Encryption** (`src/encodeUtils/encryptResponse.ts`):
- Uses AES-256-CBC encryption with PBKDF2 key derivation
- Implements segment shuffling for additional obfuscation
- Includes HMAC authentication for integrity verification
- Returns structured payload with version, salt, IV, ciphertext, MAC, and permutation data

**Test Data**: `src/data.ts` - Contains game configuration data with tokens, settings, and metadata

### Dependencies

- **Express** - Web framework
- **msgpack-lite** - Binary serialization
- **@acrool/js-utils** - Object utilities for dynamic route registration
- **ulid** - Unique identifier generation
- **ngrok** - Tunneling (imported but not actively used)

### TypeScript Configuration

Strict TypeScript setup with:
- ES2020 target and CommonJS modules
- Strict type checking enabled
- Declaration files generated
- Source maps for debugging
- Incremental compilation