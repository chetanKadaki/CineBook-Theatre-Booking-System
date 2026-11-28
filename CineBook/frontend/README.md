# CineBook Frontend (React + Vite) - open this folder in VS Code

1. Start the Spring Boot backend first (STS) on http://localhost:8080
2. In the VS Code terminal:
   npm install
   npm run dev
3. Open http://localhost:5173

Vite proxies `/api` to http://localhost:8080 (see vite.config.js), so no CORS setup is needed.
Requires Node.js 18+.
