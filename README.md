# Local Starter Site

## Run

```bash
npm start
```

Then open:

- http://localhost:3000

## Protecting `template.html` (recommended)

`template.html` is now server-protected using HTTP Basic Auth.

Start server with admin credentials:

```bash
ADMIN_USER=admin ADMIN_PASS=your-strong-password npm start
```

Notes:

- If `ADMIN_PASS` is not set, `/template.html` is disabled.
- Accessing `/template.html` without valid credentials returns an auth prompt.
- Blog/review edit links (`template.html?type=...`) are covered by the same protection.

## Docker (single container)

Build image:

```bash
docker build -t local-starter-site:latest .
```

Run container:

```bash
docker run --rm -p 3000:3000 \
  -e ADMIN_USER=admin \
  -e ADMIN_PASS='your-strong-password' \
  local-starter-site:latest
```

## Docker Compose (recommended)

1. Create environment file:

```bash
cp .env.example .env
```

2. Edit `.env` and set a strong `ADMIN_PASS`.

3. Start:

```bash
docker compose up -d --build
```

4. View logs:

```bash
docker compose logs -f
```

5. Stop:

```bash
docker compose down
```

## Deploying to your own server (VPS or home server)

1. Install Docker + Docker Compose plugin.
2. Copy project to the server.
3. Create `.env` with `ADMIN_USER` and `ADMIN_PASS`.
4. Run `docker compose up -d --build`.
5. Put Nginx/Caddy in front for TLS (HTTPS) and domain routing.

Notes:

- Persist your content files (`*.html`, assets) in git or backups.
- Rotate `ADMIN_PASS` periodically.
- Do not expose plain HTTP publicly; use HTTPS via reverse proxy.

## Blog photo rotation

The blog page includes a rotating photo grid. To use it:

1. Add images to the `assets/photo_library/` directory (create if missing).
2. The Node server exposes an API at `/api/photos` which returns the filenames.
3. The front-end fetches that list and cycles six images every 60 seconds.

Supported image formats: `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, and `.avif`.
