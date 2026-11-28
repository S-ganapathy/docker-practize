
# 04 - Docker Compose

## 1. Understand Docker Compose

Use Docker Compose to define, configure, and manage multiple containers through a single YAML file.

Use Docker Compose to:
- Define application services.
- Configure container images and builds.
- Create and manage Docker networks.
- Configure persistent volumes.
- Set environment variables.
- Start and stop multiple containers together.
- Manage application deployments.

Run multiple services without managing each container individually.

## 2. Understand docker-compose.yml

Create a `docker-compose.yml` file in your project directory.

Use this file to define all services required by your application.

Example:

```yaml
services:
  web:
    build:
      context: .
    container_name: fine-dine-web
    ports:
      - "8000:8000"
    env_file:
      - .env
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    container_name: fine-dine-redis
    restart: unless-stopped
```

Understand each configuration:

| Configuration | Purpose |
|---|---|
| services | Define application services |
| web | Define the Django application |
| build | Build an image using a Dockerfile |
| context | Specify the build directory |
| container_name | Assign a container name |
| ports | Publish container ports |
| env_file | Load environment variables |
| image | Specify an existing Docker image |
| restart | Configure the container restart policy |

## 3. Define Multiple Services

Separate application components into independent services.

For example, define:
- Django application service.
- PostgreSQL database service.
- Redis service.
- Celery worker service.
- Celery beat service.

Example:

```yaml
services:
  web:
    build: .
    ports:
      - "8000:8000"
    depends_on:
      - db
      - redis

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: finedine
      POSTGRES_USER: finedine
      POSTGRES_PASSWORD: change_this_password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine

volumes:
  postgres_data:
```

Configure your Django application to connect to:
- PostgreSQL using the hostname `db`.
- Redis using the hostname `redis`.

Do not use `localhost` to connect to another container.

## 4. Understand Docker Compose Networks

Allow Docker Compose to create a default network for the project.

Use service names to communicate between containers.

Example Django database configuration:

```python
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": "finedine",
        "USER": "finedine",
        "PASSWORD": "change_this_password",
        "HOST": "db",
        "PORT": "5432",
    }
}
```

Connect to Redis using:

```text
redis://redis:6379/0
```

Remember:
- Use `localhost` to access services inside the same container.
- Use service names to access other containers on the same Docker network.
- Use published ports to access containers from outside Docker.

## 5. Understand Docker Volumes

Persist important application data using Docker volumes.

Define a named volume:

```yaml
services:
  db:
    image: postgres:16-alpine
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Use named volumes to:
- Preserve database records.
- Keep data when recreating containers.
- Separate application storage from container lifecycles.

Do not delete database volumes during routine deployments.

## 6. Build and Start Services

Run these commands from your project directory.

Validate the Compose configuration:

```bash
docker compose config
```

Build images and start services:

```bash
docker compose up -d --build
```

Start services without rebuilding:

```bash
docker compose up -d
```

Build images without starting containers:

```bash
docker compose build
```

Pull updated images:

```bash
docker compose pull
```

## 7. Monitor Services

Check the status of services:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs
```

Follow logs continuously:

```bash
docker compose logs -f
```

View logs for a specific service:

```bash
docker compose logs -f web
```

Inspect a service:

```bash
docker compose top
```

## 8. Stop and Restart Services

Stop services without removing containers:

```bash
docker compose stop
```

Start stopped services:

```bash
docker compose start
```

Restart services:

```bash
docker compose restart
```

Stop and remove project containers and networks:

```bash
docker compose down
```

Remove project containers, networks, and named volumes:

```bash
docker compose down -v
```

**Warning:** Avoid `docker compose down -v` unless you intentionally want to delete the project's named volumes and their persistent data.

## 9. Manage Individual Services

Start a specific service:

```bash
docker compose up -d web
```

Stop a specific service:

```bash
docker compose stop web
```

Restart a specific service:

```bash
docker compose restart web
```

Execute a command inside a running container:

```bash
docker compose exec web python manage.py migrate
```

Open a shell inside the container:

```bash
docker compose exec web bash
```

Use `sh` if the container does not include Bash:

```bash
docker compose exec web sh
```

## 10. Understand Compose Project Isolation

Assign a unique project name to every application.

Example directory structure:

```text
docker-practize/
├── fine-dine/
│   └── docker-compose.yml
├── book-store/
│   └── docker-compose.yml
└── portfolio/
    └── docker-compose.yml
```

Start Fine Dine:

```bash
cd ~/homelab/docker-practize/fine-dine

docker compose -p fine-dine up -d --build
```

Start Book Store when its project is added:

```bash
cd ~/homelab/docker-practize/book-store

docker compose -p book-store up -d --build
```

Start Portfolio:

```bash
cd ~/homelab/docker-practize/portfolio

docker compose -p portfolio up -d --build
```

Keep each application in its own Compose project.

Avoid sharing containers or volumes unintentionally.

## 11. Understand Port Conflicts

Assign different host ports to applications running on the same server.

Example:

| Application | Host Port | Container Port |
|---|---:|---:|
| Fine Dine | 8001 | 8000 |
| Book Store | 8002 | 8000 |
| Portfolio | 8003 | 8000 |

Configure Fine Dine:

```yaml
ports:
  - "8001:8000"
```

Configure Book Store:

```yaml
ports:
  - "8002:8000"
```

Configure Portfolio:

```yaml
ports:
  - "8003:8000"
```

Avoid assigning the same host port to multiple services.

## 12. Deploy Fine Dine Using Docker Compose

Follow these steps to deploy the Fine Dine application.

Navigate to the project directory:

```bash
cd ~/homelab/docker-practize/fine-dine
```

Validate the configuration:

```bash
docker compose config
```

Build the application image:

```bash
docker compose build
```

Start all services:

```bash
docker compose up -d
```

Run database migrations:

```bash
docker compose exec web python manage.py migrate
```

Collect static files if your Django deployment requires it:

```bash
docker compose exec web python manage.py collectstatic --noinput
```

Check the running services:

```bash
docker compose ps
```

Inspect application logs:

```bash
docker compose logs -f web
```

## 13. Follow Docker Compose Best Practices

- Keep one Compose file per independent application.
- Assign unique project names.
- Use environment variables for configuration.
- Store passwords and secrets outside version control.
- Use named volumes for persistent data.
- Avoid unnecessary container-to-container port publishing.
- Use service names for internal communication.
- Configure appropriate restart policies.
- Validate configuration before deployment.
- Check logs after every deployment.
- Back up databases before major changes.
- Avoid deleting volumes during routine updates.

## 14. Quick Reference

| Task | Command |
|---|---|
| Validate configuration | `docker compose config` |
| Build images | `docker compose build` |
| Start services | `docker compose up -d` |
| Build and start | `docker compose up -d --build` |
| Stop services | `docker compose stop` |
| Restart services | `docker compose restart` |
| Remove containers | `docker compose down` |
| List services | `docker compose ps` |
| View logs | `docker compose logs -f` |
| Execute command | `docker compose exec web <command>` |
| View running processes | `docker compose top` |
| Pull images | `docker compose pull` |

## 15. Complete the Learning Exercise

- Create a Docker Compose file for Fine Dine.
- Define the Django application service.
- Add PostgreSQL as a database service.
- Add Redis as a caching service.
- Configure service-to-service communication.
- Create a persistent PostgreSQL volume.
- Assign a unique Compose project name.
- Build and start all services.
- Run Django database migrations.
- Inspect container logs.
- Stop and restart the application.
- Verify that database records persist after container recreation.

**Move to the next chapter:** Learn how to host multiple independent applications on a single Linux server using separate Docker Compose projects.
