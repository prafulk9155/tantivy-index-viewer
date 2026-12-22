# Tantivy Viewer Web

**Live demo:** https://tantivy-index-viewer.vercel.app (1,000 sample documents, searched in your browser; no install)

A local web-based viewer and manager for Tantivy search indexes. This repository includes:

- `backend/` — Rust backend using `axum` and `tantivy` to open, query, modify, and export local Tantivy indexes.
- `frontend/` — React + TypeScript + Vite UI to connect to the backend, inspect schema, run searches, view segments, and edit documents.
- `mock_index/` — sample mock Tantivy index files included for development or quick testing.

## Preview

![Search console: 60 results for laptop AND price:[100 TO 1500]](docs/images/search.png)

![Dashboard with document, segment and size counts](docs/images/dashboard.png)

## Features

- Open a local Tantivy index directory
- Browse index schema, stats, and segments
- Search documents with an interactive query UI
- View, create, update, and delete documents
- Bulk document insert/update/delete operations
- Export search results as JSON or CSV
- Generate a sample mock index with 1,000 documents
- Local settings persistence for recent index paths, query history, saved queries, and theme

## Prerequisites

- Rust toolchain (`cargo`) for the backend
- Node.js and npm for the frontend
- A local Tantivy index directory to inspect, or use the built-in mock index generator

## Backend Setup

1. Open a terminal in `backend/`:
   ```bash
   cd backend
   ```

2. Build and run the backend:
   ```bash
   cargo run
   ```

3. The backend listens on:
   ```text
   http://127.0.0.1:8085
   ```

### Backend dependencies

- `tantivy` — search engine index library
- `axum` — HTTP server framework
- `tokio` — async runtime
- `serde` / `serde_json` — JSON serialization
- `tower-http` — CORS and body limits
- `chrono`, `uuid`, `walkdir`, `csv`, `rand`, `time`

## Frontend Setup

1. Open a terminal in `frontend/`:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open the app in a browser using the local Vite address printed by the command.

## How to Use

1. Start the backend first.
2. Start the frontend.
3. In the frontend UI, open the **Connect** view.
4. Enter a local Tantivy index directory path and click **Connect**.
5. Use the sidebar to explore:
   - Dashboard
   - Schema
   - Documents
   - Search
   - Segments
   - Statistics
   - Settings

### Generate a sample index

If you do not have an existing index, use the **Generate Mock Index** form in the Connect view. Enter a target directory path, then click **Generate Mock Index & Connect**.

## API Endpoints

The backend exposes the following HTTP endpoints under `/api`:

- `POST /api/index/open`
  - Open a local Tantivy index path
  - Request body: `{ "path": "<directory>" }`

- `POST /api/index/close`
  - Close the currently open index

- `POST /api/index/create-mock`
  - Create a new sample index at the specified path
  - Request body: `{ "path": "<directory>" }`

- `GET /api/schema`
  - Return schema field metadata

- `GET /api/segments`
  - Return segment information

- `GET /api/stats`
  - Return index statistics

- `GET /api/documents`
  - Return documents using a default match-all query
  - Query params: `limit`, `offset`, `id_field`

- `POST /api/search`
  - Search documents
  - Request body: `{ "query": "<query>", "limit": <num>, "offset": <num>, "sort_by": "<field>", "sort_order": "asc|desc", "id_field": "<id_field>" }`

- `POST /api/document`
  - Create a new document
  - Request body: JSON object matching index schema

- `GET /api/document/:id`
  - Retrieve a document by ID
  - Query param: `id_field`

- `PUT /api/document/:id`
  - Update a document by ID
  - Query param: `id_field`
  - Request body: JSON object matching index schema

- `DELETE /api/document/:id`
  - Delete a document by ID
  - Query param: `id_field`

- `POST /api/document/delete-by-query`
  - Delete documents matching a query
  - Request body: `{ "query": "<query>" }`

- `POST /api/document/bulk`
  - Bulk insert/update/delete
  - Request body: `{ "action": "insert|update|delete", "id_field": "<field>", "documents": [ ... ] }`

- `POST /api/export`
  - Export search results in JSON or CSV
  - Request body: `{ "query": "<query>", "format": "json|csv", "id_field": "<field>" }`

## Notes

- The backend uses permissive CORS so the frontend can communicate during development.
- The frontend defaults to backend API URL `http://127.0.0.1:8085/api` in development and `/api` in production.
- Use `VITE_API_URL` in `frontend/.env` or Vite config to override the API base URL if needed.
- Document IDs are auto-detected from schema fields named `id` or `_id` if not explicitly provided.

## Hosted demo

`npm run build:demo` (in `frontend/`) builds the UI with an in-memory backend, `src/demo/`, that answers the same `/api` routes from the documents of `mock_index/`. It supports terms, fields, `AND` / `OR` / `NOT`, phrases, ranges and `~`. The root `vercel.json` deploys this build. A normal `npm run build` still talks to the real backend.

## Deploying to Vercel

### Frontend
- Deploy the `frontend/` folder as a Vercel project.
- The existing `frontend/vercel.json` rewrites all routes to `index.html` so the React SPA works correctly.
- On Vercel, set `VITE_API_URL` to your deployed backend URL, for example `https://your-backend.vercel.app/api`.

### Backend
- Deploy the `backend/` folder as a separate Vercel project if you want the Rust API hosted there.
- Create `backend/vercel.json` with the Rust builder so Vercel understands how to build the backend.
- The backend now reads `PORT` from the environment, which Vercel provides automatically.

### Important
- The current backend is a stateful Axum server and expects a long-running process. Vercel functions are serverless by design, so for the best experience this backend is better hosted on a Rust-compatible server or platform that supports persistent processes.
- If you do deploy the backend separately on Vercel, configure the frontend `VITE_API_URL` setting to point to that backend.

## Directory Structure

- `backend/`
  - `Cargo.toml` — Rust backend dependencies
  - `src/main.rs` — Axum router and state setup
  - `src/handlers.rs` — API handlers and Tantivy index operations

- `frontend/`
  - `package.json` — frontend dependencies and scripts
  - `src/` — React app source code
  - `src/store.ts` — app state and backend API integration
  - `src/views/` — UI screens for connect, dashboard, search, documents, segments, schema, settings

- `mock_index/` — static example Tantivy index files included with the repository

## Troubleshooting

- If the frontend cannot connect, confirm the backend is running on `127.0.0.1:8085`.
- If opening an index fails, make sure the path points to a valid Tantivy index directory and is accessible.
- On Windows, use escaped backslashes or forward slashes in paths.

## License

This repository does not specify a license file.
