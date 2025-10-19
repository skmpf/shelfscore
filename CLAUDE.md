# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ShelfScore is a Next.js 15 application using React 19, TypeScript, and Tailwind CSS 4. The project uses Turbopack for development and build processes.

## Development Commands

**IMPORTANT: This project uses `pnpm` as the package manager. Always use `pnpm` instead of `npm`.**

### Running the Development Server
```bash
pnpm dev
```
Starts the Next.js development server with Turbopack enabled on http://localhost:3000

### Building for Production
```bash
pnpm build
```
Creates an optimized production build using Turbopack

### Starting Production Server
```bash
pnpm start
```
Runs the production build (must run `pnpm build` first)

## Architecture

### Framework and Routing
- **Next.js 15** with App Router architecture
- Pages are defined using the `app/` directory structure
- Route structure follows Next.js App Router conventions (layout.tsx, page.tsx)

### TypeScript Configuration
- Path alias: `@/*` maps to the project root (use `@/` for imports)
- Strict mode enabled
- Target: ES2017

### Styling
- **Tailwind CSS 4** using the new PostCSS plugin architecture
- Global styles in `app/globals.css`
- Font configuration uses `next/font` with Geist Sans and Geist Mono

### Project Structure
```
app/              # Next.js App Router pages and layouts
  layout.tsx      # Root layout with font configuration
  page.tsx        # Home page
  globals.css     # Global styles and Tailwind imports
public/           # Static assets
next.config.ts    # Next.js configuration
tsconfig.json     # TypeScript configuration
```

## Key Technical Details

- All builds and dev commands use `--turbopack` flag for faster compilation
- **Package manager: pnpm** (always use `pnpm` instead of `npm`)
- Font loading is optimized using next/font with CSS variables (--font-geist-sans, --font-geist-mono)
- **For library/dependency installation, configuration, and implementation:** Always use the context7 MCP server to get up-to-date documentation before implementing
