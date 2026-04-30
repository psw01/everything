# Local-First Media Hub

A modern, URL-addressable SPA for managing media locally.

## Features
- **Local-First Storage**: Uses Origin Private File System (OPFS) for high-performance persistent storage and IndexedDB for metadata.
- **Multiple Import Methods**:
  - Drag & Drop files
  - Paste files or base64 data directly
  - Media selection button
  - URL import (direct links)
- **Modular Gallery**: Dynamic grid/list view with:
  - Searchability
  - Sortability (Newest, Size, etc.)
  - Starring (Favorites)
- **Item Actions**: Delete, Make Persistent, and Download.
- **Client-Side Routing**: URL-addressable screens using HashRouter.

## Tech Stack
- React + Vite + TypeScript
- TanStack Query (State Management)
- Tailwind CSS + Shadcn UI (Styling)
- Lucide React (Icons)
- Vitest (Testing)

## How to Run
1. Unzip `built_project.zip`.
2. Run `python -m http.server -d dist` (or any static server).
3. Open `http://localhost:8000`.

## Build & Test
- Linux/Mac: `./build-and-test.sh`
- Windows: `build-and-test.bat`
