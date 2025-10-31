import connect from 'connect';
import http from 'http';
import serveStatic from 'serve-static';
import path from 'path';
import fs from 'fs';
import { getNodeMiddleware } from 'web-fragments/gateway/node';
import { FragmentGateway } from 'web-fragments/gateway';

const app = connect();
const PORT = process.env.PORT || 3006;

// Initialize the FragmentGateway
const gateway = new FragmentGateway({
  piercingStyles: `
      <style id="fragment-piercing-styles" type="text/css">
        web-fragment-host[data-piercing="true"] {
          position: absolute;
          z-index: 1;
          top: 280px;
          left: 100px;

          @media (min-width: 768px) {
            top: 300px;
            left: 230px;
          }
        }
      </style>
    `,
});

// Register fragments
gateway.registerFragment({
  fragmentId: 'party-button',
  piercingClassNames: [],
  // endpoint: 'http://localhost:8787',
  endpoint: "https://party-button.fragments.demos.web-fragments.dev",
  routePatterns: [
    '/__wf/dev.web-fragments.demos.fragments.party-button/:_*',
    '/party/:_*',
  ],
  onSsrFetchError: () => ({
    response: new Response('<p>party-button fragment not found</p>', {
      headers: { 'content-type': 'text/html' },
    }),
  }),
});

app.use(getNodeMiddleware(gateway, { mode: 'development' }));


const distPath = path.resolve(process.cwd(), 'dist');
console.log('Serving static files from:', distPath);
app.use(serveStatic(distPath));

app.use((req, res, next) => {
  if (req.url === '/' || req.url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(fs.readFileSync(path.join(distPath, 'index.html')));
  } else {
    next();
  }
});

// Serve other pages manually
app.use((req, res, next) => {
  if (req.url.startsWith('/party')) {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(fs.readFileSync(path.join(distPath, 'index.html')));
  } else {
    next();
  }
});

// Start server
const server = http.createServer(app);
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
