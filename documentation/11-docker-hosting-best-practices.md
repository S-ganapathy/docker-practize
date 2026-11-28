
# 11 - Docker Hosting Best Practices

Build a secure, reliable, maintainable, and scalable Docker hosting environment.

Apply these practices when hosting multiple independent applications on a single Linux server.

Use Fine Dine and the planned Book Store application as practical examples throughout this guide.

---

## 1. Maintain a Standard Directory Structure

Organize the Docker workspace consistently.

Create the following directory structure:

```text
docker-practize/
├── fine-dine/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── .env
│   └── .dockerignore
├── book-store/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── .env
├── backups/
│   ├── fine-dine/
│   └── book-store/
├── shared/
│   ├── scripts/
│   └── configurations/
└── documentation/
    ├── README.md
    ├── 01-docker-fundamentals.md
    ├── 02-docker-images-and-dockerfile.md
    ├── 03-docker-containers.md
    ├── 04-docker-compose.md
    ├── 05-multiple-projects-on-a-single-server.md
    ├── 06-docker-networking.md
    ├── 07-docker-volumes-and-persistence.md
    ├── 08-build-and-deployment-workflow.md
    ├── 09-docker-commands-cheatsheet.md
    ├── 10-monitoring-and-troubleshooting.md
    └── 11-docker-hosting-best-practices.md
```

Create the directories.

```bash
mkdir -p ~/homelab/docker-practize/fine-dine
mkdir -p ~/homelab/docker-practize/book-store
mkdir -p ~/homelab/docker-practize/backups
mkdir -p ~/homelab/docker-practize/shared/scripts
mkdir -p ~/homelab/docker-practize/shared/configurations
mkdir -p ~/homelab/docker-practize/documentation
```

Keep each application independent.

Avoid mixing application source code, configuration files, backups, and shared infrastructure.

---

## 2. Isolate Every Application

Deploy each application as an independent Docker Compose project.

For example:

```bash
cd ~/homelab/docker-practize/fine-dine
docker compose up -d --build
```

Deploy another application independently.

```bash
cd ~/homelab/docker-practize/book-store
docker compose up -d --build
```

Maintain separate:

- Docker Compose configurations.
- Environment variables.
- Application containers.
- Docker networks.
- Database credentials.
- Persistent volumes.
- Application logs.

Use unique Compose project names when necessary.

Example:

```yaml
name: fine-dine
```

For another application:

```yaml
name: book-store
```

Avoid managing unrelated applications through one large Compose configuration.

---

## 3. Manage Environment Variables and Secrets

Store application-specific configuration in environment files.

Example Fine Dine `.env`:

```env
DEBUG=False

SECRET_KEY=replace-with-a-secure-secret

ALLOWED_HOSTS=example.com,www.example.com

DB_NAME=fine_dine
DB_USER=fine_dine_user
DB_PASSWORD=replace-with-a-strong-password
DB_HOST=db
DB_PORT=5432

REDIS_HOST=redis
REDIS_PORT=6379
```

Load the environment file through Docker Compose.

```yaml
services:
  web:
    build: .
    env_file:
      - .env
```

Protect environment files.

Add the following entries to `.gitignore`:

```gitignore
.env
.env.*
!.env.example

__pycache__/
*.pyc

media/
staticfiles/

*.log
```

Create an `.env.example` file containing placeholder values.

Never commit actual passwords, API keys, database credentials, or Django secret keys to GitHub.

Restrict access to environment files.

```bash
chmod 600 .env
```

Use Docker secrets or an appropriate secrets manager when handling sensitive production credentials.

---

## 4. Secure the Docker Host

Keep the Linux server updated.

```bash
sudo apt update
sudo apt upgrade -y
```

Enable the firewall.

```bash
sudo ufw enable
```

Allow SSH access before enabling restrictive firewall rules.

```bash
sudo ufw allow OpenSSH
```

Allow only the application ports that must be publicly accessible.

```bash
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
```

Inspect firewall rules.

```bash
sudo ufw status
```

Avoid exposing internal services directly to the internet.

Keep the following services private whenever possible:

- PostgreSQL.
- Redis.
- Internal application APIs.
- Docker management interfaces.

Avoid publishing database ports unnecessarily.

Prefer internal Docker networking.

Example:

```yaml
services:
  db:
    image: postgres:16
    expose:
      - "5432"
```

Do not publish PostgreSQL to the public interface unless a specific requirement justifies it and access is properly restricted.

---

## 5. Use a Reverse Proxy for Multiple Applications

Use a reverse proxy to route requests to multiple applications through standard HTTP and HTTPS ports.

Consider using Nginx, Traefik, or Caddy.

Example application routing:

| Application | Domain | Internal Port |
|---|---|---|
| Fine Dine | fine-dine.example.com | 8000 |
| Book Store | books.example.com | 8000 |
| Portfolio | portfolio.example.com | 8000 |

Configure each application to listen on its own Docker network and route incoming requests through the reverse proxy.

Example architecture:

```text
                 Internet
                    |
                    |
              Reverse Proxy
                80 / 443
                    |
          +---------+---------+
          |         |         |
          v         v         v
       Fine Dine   Book Store    Portfolio
          |         |         |
          v         v         v
       Database  Database  Database
```

Keep the reverse proxy configuration separate from application-specific configurations.

Use HTTPS certificates for public-facing applications.

---

## 6. Manage Database Persistence

Use named Docker volumes to preserve database data.

Example:

```yaml
services:
  db:
    image: postgres:16
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Inspect available volumes.

```bash
docker volume ls
```

Inspect a specific volume.

```bash
docker volume inspect fine-dine_postgres_data
```

Avoid deleting database volumes during routine deployments.

Do not use the following command without understanding its impact:

```bash
docker compose down -v
```

This command removes Compose-managed named volumes and can permanently delete database data.

Use the following command for normal application shutdown:

```bash
docker compose down
```

---

## 7. Implement Regular Database Backups

Back up PostgreSQL databases regularly.

Create a backup directory.

```bash
mkdir -p ~/homelab/docker-practize/backups/fine-dine
```

Generate a database backup.

```bash
cd ~/homelab/docker-practize/fine-dine

docker compose exec -T db \
  pg_dump -U fine_dine_user fine_dine \
  > ~/homelab/docker-practize/backups/fine-dine/fine-dine-$(date +%F).sql
```

Verify the backup file.

```bash
ls -lh ~/homelab/docker-practize/backups/fine-dine/
```

Restore a backup into an existing database.

```bash
cat ~/homelab/docker-practize/backups/fine-dine/fine-dine-2026-11-28.sql | \
docker compose exec -T db \
  psql -U fine_dine_user -d fine_dine
```

Replace the example filename with the actual backup filename.

Test database restoration periodically.

Do not consider a backup reliable until you have successfully tested its restoration.

Store additional backup copies outside the Docker host.

Use encrypted off-server storage for important application data.

---

## 8. Manage Docker Resource Consumption

Monitor CPU and memory usage.

```bash
docker stats
```

Inspect overall Docker disk usage.

```bash
docker system df
```

Review resource consumption before hosting additional applications.

Set reasonable container resource limits where supported by your deployment environment.

Example:

```yaml
services:
  web:
    build: .
    mem_limit: 512m
    cpus: 1.0

  redis:
    image: redis:7
    mem_limit: 256m
```

Avoid assigning more resources than your server can provide.

Monitor:

- Available RAM.
- CPU utilization.
- Disk capacity.
- Database storage.
- Container restart counts.
- Network usage.

---

## 9. Configure Container Restart Policies

Configure containers to restart automatically after unexpected failures or server restarts.

Example:

```yaml
services:
  web:
    build: .
    restart: unless-stopped

  db:
    image: postgres:16
    restart: unless-stopped

  redis:
    image: redis:7
    restart: unless-stopped
```

Understand the available restart policies:

| Policy | Behavior |
|---|---|
| no | Do not automatically restart |
| always | Always restart the container |
| unless-stopped | Restart unless manually stopped |
| on-failure | Restart after a non-zero exit |

Choose restart policies according to application requirements.

Remember that restart policies do not replace application monitoring or health checks.

---

## 10. Manage Docker Images and Versions

Use explicit image tags.

Example:

```yaml
services:
  db:
    image: postgres:16

  redis:
    image: redis:7
```

Avoid using `latest` for production dependencies.

Build application images with meaningful tags.

```bash
docker build -t fine-dine:v1.0.0 .
```

List available images.

```bash
docker images
```

Remove an outdated image only after confirming that no running or required deployment depends on it.

Maintain a record of deployed image versions.

Use Git commit hashes or release tags to identify application versions.

---

## 11. Maintain a Safe Deployment Workflow

Follow a consistent deployment process.

### Step 1: Pull the Latest Application Code

```bash
cd ~/homelab/docker-practize/fine-dine

git pull origin main
```

### Step 2: Validate Docker Compose Configuration

```bash
docker compose config
```

### Step 3: Back Up the Database

```bash
docker compose exec -T db \
  pg_dump -U fine_dine_user fine_dine \
  > ~/homelab/docker-practize/backups/fine-dine/pre-deployment-$(date +%F-%H%M%S).sql
```

### Step 4: Build the Updated Image

```bash
docker compose build
```

### Step 5: Apply Database Migrations

```bash
docker compose run --rm web python manage.py migrate
```

### Step 6: Recreate Application Containers

```bash
docker compose up -d
```

### Step 7: Collect Static Files

```bash
docker compose exec web python manage.py collectstatic --noinput
```

### Step 8: Verify Deployment

```bash
docker compose ps
```

Inspect logs.

```bash
docker compose logs --tail=100
```

Test the application through its configured domain or endpoint.

Review application compatibility before deploying database migrations that cannot be safely reversed.

---

## 12. Maintain Application Independence

Prevent one application's failure from unnecessarily affecting other applications.

Apply these practices:

- Maintain separate Compose projects.
- Use unique project names.
- Use dedicated environment files.
- Use independent application networks.
- Use separate database credentials.
- Avoid shared writable application directories.
- Maintain independent deployment workflows.
- Back up each application's database separately.

Share infrastructure only when you have a clear operational reason.

For example, decide deliberately whether to use:

- A dedicated PostgreSQL container per application.
- A shared PostgreSQL server with separate databases and users.
- A dedicated Redis container per application.
- A shared Redis service with appropriate isolation.

Understand the security, resource, and failure-isolation implications before sharing services.

---

## 13. Maintain Documentation

Document every deployed application.

Record:

- Application name.
- Git repository.
- Deployment directory.
- Compose project name.
- Container names.
- Published ports.
- Docker networks.
- Persistent volumes.
- Database configuration.
- Environment variable names.
- Backup locations.
- Deployment commands.
- Recovery procedures.

Example application inventory:

| Application | Directory | Host Port | Database |
|---|---|---|---|
| Fine Dine | docker-practize/fine-dine | 8001 | fine_dine |
| Book Store | docker-practize/book-store | 8002 | bookstore |
| Portfolio | docker-practize/portfolio | 8003 | portfolio |

Keep documentation updated whenever deployment configurations change.

Never document actual passwords or secret values.

---

## 14. Establish a Disaster Recovery Plan

Prepare for server failures, accidental deletion, corrupted databases, and failed deployments.

Maintain the following recovery resources:

- Database backups.
- Application source code in Git.
- Dockerfiles.
- Docker Compose files.
- Environment configuration backups.
- Persistent media backups.
- Reverse proxy configurations.
- SSL certificate recovery procedures.
- Server installation documentation.

Follow this recovery sequence:

### Step 1: Prepare the Linux Server

Install Docker Engine and Docker Compose.

### Step 2: Restore Application Source Code

Clone the required Git repositories.

### Step 3: Restore Configuration

Restore Compose files, environment variables, and reverse proxy configurations.

### Step 4: Restore Persistent Data

Restore PostgreSQL backups and application media files.

### Step 5: Rebuild Application Images

```bash
docker compose build
```

### Step 6: Start Application Services

```bash
docker compose up -d
```

### Step 7: Verify Application Health

```bash
docker compose ps
docker compose logs --tail=100
```

### Step 8: Test Application Functionality

Verify database connectivity, authentication, static files, media files, and application endpoints.

---

## 15. Avoid Common Docker Hosting Mistakes

| Mistake | Recommended Practice |
|---|---|
| Using the same host port for every application | Assign unique ports or use a reverse proxy |
| Committing `.env` files to GitHub | Exclude secrets from version control |
| Deleting volumes during deployment | Preserve persistent volumes |
| Using `latest` everywhere | Pin dependency versions |
| Exposing PostgreSQL publicly | Keep databases on internal networks |
| Sharing database credentials | Create separate database users |
| Ignoring container logs | Monitor application failures |
| Skipping backups | Schedule and test backups |
| Running everything as root | Apply least-privilege principles |
| Combining unrelated applications | Maintain independent Compose projects |
| Ignoring resource consumption | Monitor CPU, RAM, and disk |
| Deploying without validation | Validate configuration before deployment |

---

## 16. Final Docker Hosting Checklist

Complete this checklist before considering your Docker environment production-ready.

### Infrastructure

- [ ] Organize application directories.
- [ ] Install and maintain Docker Engine.
- [ ] Maintain independent Compose projects.
- [ ] Configure Docker networks.
- [ ] Configure persistent volumes.
- [ ] Assign unique application ports.
- [ ] Configure a reverse proxy when needed.

### Security

- [ ] Secure the Linux server.
- [ ] Configure firewall rules.
- [ ] Protect environment files.
- [ ] Use strong database credentials.
- [ ] Avoid exposing internal services.
- [ ] Use HTTPS for public-facing applications.
- [ ] Apply least-privilege permissions.

### Reliability

- [ ] Configure restart policies.
- [ ] Configure health checks.
- [ ] Monitor container logs.
- [ ] Monitor server resources.
- [ ] Maintain database backups.
- [ ] Test backup restoration.
- [ ] Maintain an off-server backup.

### Deployment

- [ ] Validate Compose configuration.
- [ ] Build updated images.
- [ ] Apply database migrations carefully.
- [ ] Recreate application containers.
- [ ] Verify deployment health.
- [ ] Maintain rollback procedures.

### Documentation

- [ ] Document every application.
- [ ] Record ports and networks.
- [ ] Document persistent volumes.
- [ ] Maintain deployment instructions.
- [ ] Document backup procedures.
- [ ] Document disaster recovery steps.

---

## Conclusion

Build your Docker workspace around independent applications, predictable deployments, secure configurations, persistent storage, and reliable backups.

Apply these practices to Fine Dine, Book Store, and every additional application you deploy.

Use Docker Compose to manage individual applications, Docker networking to control communication, volumes to preserve data, and monitoring tools to maintain operational visibility.

By completing all 11 documentation chapters, establish a foundation for hosting, managing, monitoring, and maintaining multiple independent applications on a single Linux server.
