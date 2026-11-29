# Book Store Docker deployment

This Compose project builds the current `main` branch of the public
[S-ganapathy/Bookstore](https://github.com/S-ganapathy/Bookstore) repository
directly from GitHub over HTTPS. No GitHub key or checkout is needed in the
Docker build.

The stack runs the React frontend, the MongoDB-backed `backend2` API, MongoDB,
and one Cloudflare Quick Tunnel. The tunnel points to Nginx; Nginx serves the
frontend and proxies `/api/*` to the API, so both use one Cloudflare URL.

## First start

### 1. Prepare private settings

From WSL, copy the example settings file:

```bash
cd ~/homelab/docker-practize/book-store
cp .env.example .env
```

`.env` supplies settings to Compose without baking secrets into images. Set
different random values for `MONGO_ROOT_PASSWORD` and `JWT_SECRET`; 32-byte
hex values avoid URI escaping problems. Generate each with
`openssl rand -hex 32`. `.env` is ignored by Git; never commit it.

### 2. Check the Compose plan

```bash
docker compose config --quiet
```

Compose reads the YAML and `.env`, expands variables, and reports configuration
errors before creating containers. `--quiet` avoids printing the expanded
configuration, which contains database credentials.

### 3. Build images and start services

```bash
BOOKSTORE_BUILD_CACHE_BUST="$(date +%s)" docker compose up -d --build
```

`build` turns Dockerfiles into reusable images; `up` creates the network,
volume, and containers; `-d` leaves them running in the background. The Docker
build fetches the GitHub source and builds a small production frontend image
plus a separate API image. The frontend build uses npm's legacy peer-dependency
resolution because an upstream package declares a React 17 peer while the app
uses React 18. The API installs its own Linux `bcrypt` binary rather than
reusing any host-installed native modules.

### 4. Check health and get the public URL

```bash
docker compose ps
docker compose logs -f cloudflared
```

`ps` shows each service and its health. The tunnel log prints a public
`trycloudflare.com` URL; open it to use the bookstore. Quick Tunnel URLs are
temporary and may change when the tunnel container is recreated. This free
quick tunnel has no production uptime guarantee.

## How requests and containers fit together

```text
Browser
  -> Cloudflare Quick Tunnel
  -> Nginx frontend (React files and single-page-app routes)
  -> /api requests to the Node/Express API
  -> MongoDB on the private Compose network
```

The browser uses one origin, so the React app calls `/api/...` rather than
trying to reach container-only hostnames. Nginx removes the `/api` prefix and
forwards those requests to the API service. Compose service names such as
`api` and `mongo` are DNS names available only to containers on this project's
private network.

| File or service | Purpose |
|---|---|
| `Dockerfile` | Fetches source and builds separate frontend and API images. |
| `prepare-source.js` | Makes checked source adaptations for `/api` and environment-based backend settings. |
| `nginx.conf` | Serves React and proxies API requests to Express. |
| `docker-compose.yml` | Starts services, network, health checks, and persistent database storage. |
| `frontend` | Nginx serving the compiled React application. |
| `api` | Express backend from upstream `backend2`. |
| `mongo` | MongoDB database; its data lives in a named volume. |
| `cloudflared` | Creates the single public entrypoint to Nginx. |

Only the frontend is published to the WSL host, on `127.0.0.1:8081` by
default. The API and MongoDB have no host-published ports.

## Updating to the newest `main`

The Dockerfile shallow-clones the configured Git ref. Bump the cache key when
you want to fetch its latest commit and rebuild:

```bash
BOOKSTORE_BUILD_CACHE_BUST="$(date +%s)" docker compose up -d --build
```

To build a different branch or tag, set `BOOKSTORE_GIT_REF` in `.env`.

## Data and shutdown

MongoDB data is stored in the Compose-managed
`book-store_bookstore_mongo_data` named volume and survives container
recreation. Stop the stack without deleting data using:

```bash
docker compose down
```

`down` removes this project's containers and network, but retains the named
database volume. Avoid `docker compose down -v` unless you deliberately want to
delete the database.

The upstream repository currently has no book-catalog seed script or checked-in
catalog data, so a new MongoDB volume starts with no books. Existing user and
cart collections are also created as the app uses them.

The Docker build applies a checked, narrow source adaptation: frontend API
requests use `/api`, the backend reads its MongoDB URI and JWT secret from
environment variables, and the build fails if those expected upstream source
patterns are no longer present.
