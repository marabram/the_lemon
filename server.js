const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || '';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function getFilePath(urlPath) {
  const cleanPath = urlPath === '/' ? '/index.html' : urlPath;
  return path.join(process.cwd(), cleanPath);
}

function parsePathname(rawUrl) {
  try {
    return new URL(rawUrl || '/', `http://localhost:${PORT}`).pathname;
  } catch (err) {
    return '/';
  }
}

function readBasicAuth(authorizationHeader) {
  if (!authorizationHeader || !authorizationHeader.startsWith('Basic ')) return null;
  const b64 = authorizationHeader.slice('Basic '.length).trim();
  let decoded;
  try {
    decoded = Buffer.from(b64, 'base64').toString('utf8');
  } catch (err) {
    return null;
  }
  const separatorIndex = decoded.indexOf(':');
  if (separatorIndex < 0) return null;
  return {
    user: decoded.slice(0, separatorIndex),
    pass: decoded.slice(separatorIndex + 1)
  };
}

function isTemplateAuthorized(req) {
  if (!ADMIN_PASS) return false;
  const creds = readBasicAuth(req.headers.authorization);
  return Boolean(creds && creds.user === ADMIN_USER && creds.pass === ADMIN_PASS);
}

function respondTemplateAuthRequired(res) {
  res.writeHead(401, {
    'Content-Type': 'text/plain; charset=utf-8',
    'WWW-Authenticate': 'Basic realm="Template Admin", charset="UTF-8"',
    'Cache-Control': 'no-store'
  });
  res.end('Authentication required');
}

const server = http.createServer((req, res) => {
  const pathname = parsePathname(req.url);

  // API for listing blog photos
  if (pathname === '/api/photos') {
    const dir = path.join(process.cwd(), 'assets', 'photo_library');
    fs.readdir(dir, (err, files) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Unable to read photo directory' }));
        return;
      }
      const images = files.filter(f => /\.(png|jpe?g|gif|webp|avif)$/i.test(f));
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(images));
    });
    return;
  }

  if (pathname === '/template.html') {
    if (!ADMIN_PASS) {
      res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Template access disabled. Set ADMIN_PASS (and optionally ADMIN_USER) in server environment.');
      return;
    }

    if (!isTemplateAuthorized(req)) {
      respondTemplateAuthRequired(res);
      return;
    }
  }

  const filePath = getFilePath(pathname);

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 - File not found');
        return;
      }

      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('500 - Server error');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  if (!ADMIN_PASS) {
    console.log('Template admin is disabled because ADMIN_PASS is not set.');
    console.log('Set ADMIN_PASS (and optionally ADMIN_USER) to protect and enable /template.html access.');
  }
});
