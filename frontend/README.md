# CineBook Frontend - plain HTML + CSS + JavaScript (no React, no npm)

Open this folder in VS Code. Install the "Live Server" extension, right-click `index.html` > "Open with Live Server"
(http://127.0.0.1:5500). Start the Spring Boot backend (STS) first.
Alternative without an extension: `python -m http.server 5500` inside this folder, then open http://localhost:5500.

The backend URL is set in `js/config.js` (default http://localhost:8080).
Do not double-click index.html (file://) - the browser blocks the API calls.
The same UI is also built into the backend (`backend/src/main/resources/static`), so http://localhost:8080 works without this folder.
