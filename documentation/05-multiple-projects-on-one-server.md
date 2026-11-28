
# 05 - Multiple Projects on a Single Server

## 1. Understand Multi-Project Hosting

Host multiple independent applications on a single Linux server using Docker.

Use Docker Compose to manage each application independently.

For example, host these applications on one server:

- Fine Dine – Django restaurant application.
- Book Store – a second application with its own Compose project.
- Portfolio – Personal portfolio application.
- Blog – Django blogging application.

Give each application its own:
- Docker Compose project.
- Application containers.
- Configuration files.
- Environment variables.
- Network.
- Persistent storage.
- Host port assignments.

Avoid creating unnecessary separate Linux servers for every application.

## 2. Create a Standard Directory Structure

Keep application directories and shared documentation together in the `docker-practize` workspace.

Use the following structure:

```text
docker-practize/
├── fine-dine/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── application/
├── book-store/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── application/
├── documentation/
├── backups/
├── shared/
└── scripts/
```

Create the directories:

```bash
mkdir -p ~/homelab/docker-practize
mkdir -p ~/homelab/docker-practize/backups
mkdir -p ~/homelab/docker-practize/shared
mkdir -p ~/homelab/docker-practize/scripts
mkdir -p ~/homelab/docker-practize/documentation
```

## 3. Assign Unique Compose Project Names

Assign a unique Compose project name to every application.

Use these project names:

| Application | Project Name |
|---|---|
| Fine Dine | fine-dine |
| Book Store | book-store |
| Portfolio | portfolio |
| Blog | blog |

Start Fine Dine:

```bash
cd ~/homelab/docker-practize/fine-dine

docker compose -p fine-dine up -d --build
```

Start Book Store when it has been added:

```bash
cd ~/homelab/docker-practize/book-store

docker compose -p book-store up -d --build
```

Start Portfolio:

```bash
cd ~/homelab/docker-practize/portfolio

docker compose -p portfolio up -d --build
```

Start Blog:

```bash
cd ~/homelab/docker-practize/blog

docker compose -p blog up -d --build
```

Use different project names to prevent accidental resource-name conflicts.

## 4. Assign Different Host Ports

Assign a unique host port to every application.

Use this example:

| Application | Host Port | Container Port |
|---|---:|---:|
| Fine Dine | 8001 | 8000 |
| Book Store | 8002 | 8000 |
| Portfolio | 8003 | 8000 |
| Blog | 8004 | 8000 |

Configure Fine Dine:

```yaml
services:
  web:
    build: .
    ports:
      - "8001:8000"
```

Configure Book Store:

```yaml
services:
  web:
    build: .
    ports:
      - "8002:8000"
```

Configure Portfolio:

```yaml
services:
  web:
    build: .
    ports:
      - "8003:8000"
```

Configure Blog:

```yaml
services:
  web:
    build: .
    ports:
      - "8004:8000"
```

Keep the container port consistent while assigning different host ports.

## 5. Isolate Application Services

Keep each application's services within its own Compose project.

For example, define Fine Dine services:

```yaml
services:
  web:
    build: .
    ports:
      - "8001:8000"

  db:
    image: postgres:16-alpine

  redis:
    image: redis:7-alpine
```

Define Book Store services separately:

```yaml
services:
  web:
    build: .
    ports:
      - "8002:8000"

  db:
    image: postgres:16-alpine

  redis:
    image: redis:7-alpine
```

Allow Docker Compose to create separate default networks for each project.

Use separate database services and volumes when you need stronger operational separation between applications.

## 6. Choose Between Dedicated and Shared Databases

Choose a database architecture based on your resource requirements and isolation needs.

### Option A: Use Dedicated PostgreSQL Containers

Run a separate PostgreSQL container for each application.

Example:

```text
Fine Dine
├── Django
├── PostgreSQL
└── Redis

Book Store
├── Django
├── PostgreSQL
└── Redis

Portfolio
├── Django
└── PostgreSQL
```

Use dedicated databases when you need:

- Independent database upgrades.
- Application-level isolation.
- Independent backup schedules.
- Separate database configurations.
- Easier application migrations.

### Option B: Share One PostgreSQL Server

Run one PostgreSQL container and create separate databases and database users for each application.

Example:

```text
PostgreSQL Server
├── finedine_db
│   └── finedine_user
├── bookstore_db
│   └── bookstore_user
└── portfolio_db
    └── portfolio_user
```

Configure separate database credentials for every application.

Do not share database credentials between unrelated applications.

Remember that separate databases within one PostgreSQL server do not provide complete infrastructure isolation.

## 7. Choose Between Dedicated and Shared Redis

Choose dedicated Redis containers when applications require independent Redis configurations or stronger operational isolation.

Example dedicated setup:

```text
Fine Dine → Redis Container 1
Book Store → Redis Container 2
Portfolio → Redis Container 3
```

Choose a shared Redis server when applications have modest requirements and you want to reduce resource consumption.

Use separate Redis logical databases or separate key prefixes where appropriate.

Do not treat Redis logical databases as a security boundary.

## 8. Monitor All Applications

List every running container:

```bash
docker ps
```

List all containers, including stopped containers:

```bash
docker ps -a
```

Display running containers with resource usage:

```bash
docker stats
```

List Docker Compose projects:

```bash
docker compose ls
```

Inspect Fine Dine:

```bash
cd ~/homelab/docker-practize/fine-dine

docker compose -p fine-dine ps
```

Inspect Book Store:

```bash
cd ~/homelab/docker-practize/book-store

docker compose -p book-store ps
```

Follow Fine Dine logs:

```bash
docker compose -p fine-dine logs -f
```

Follow Book Store logs:

```bash
docker compose -p book-store logs -f
```

## 9. Deploy Applications Independently

Update Fine Dine without restarting Book Store or other projects.

Navigate to Fine Dine:

```bash
cd ~/homelab/docker-practize/fine-dine
```

Pull the latest application code:

```bash
git pull
```

Validate its Compose configuration:

```bash
docker compose -p fine-dine config
```

Build and deploy Fine Dine:

```bash
docker compose -p fine-dine up -d --build
```

Check its status:

```bash
docker compose -p fine-dine ps
```

Inspect its logs:

```bash
docker compose -p fine-dine logs -f web
```

Repeat the same deployment workflow independently for other applications.

## 10. Manage Application Backups

Create separate backup directories:

```bash
mkdir -p ~/homelab/docker-practize/backups/fine-dine
mkdir -p ~/homelab/docker-practize/backups/book-store
mkdir -p ~/homelab/docker-practize/backups/portfolio
```

Back up Fine Dine PostgreSQL:

```bash
cd ~/homelab/docker-practize/fine-dine

docker compose exec -T db pg_dump -U finedine finedine \
  > ~/homelab/docker-practize/backups/fine-dine/database.sql
```

Back up Book Store PostgreSQL:

```bash
cd ~/homelab/docker-practize/book-store

docker compose -p book-store exec -T db pg_dump -U bookstore bookstore \
  > ~/homelab/docker-practize/backups/book-store/database.sql
```

Verify each backup file:

```bash
ls -lh ~/homelab/docker-practize/backups/
```

Test database restoration periodically.

Keep additional backups outside the Docker server.

## 11. Apply Security Best Practices

- Assign unique database users and passwords.
- Store secrets in protected environment files or a secrets manager.
- Add `.env` files to `.gitignore`.
- Restrict access to database ports.
- Avoid publishing Redis ports unnecessarily.
- Expose only the application ports that require external access.
- Use HTTPS through a reverse proxy.
- Configure Linux firewall rules.
- Keep Docker Engine and images updated.
- Monitor container resource consumption.
- Back up application data regularly.
- Avoid running application containers as root when possible.

## 12. Understand Reverse Proxy Hosting

Use a reverse proxy to host multiple applications through standard HTTP and HTTPS ports.

For example:

| Domain | Application | Internal Port |
|---|---|---:|
| finedine.example.com | Fine Dine | 8000 |
| books.example.com | Book Store | 8000 |
| portfolio.example.com | Portfolio | 8000 |
| blog.example.com | Blog | 8000 |

Configure the reverse proxy to route requests based on domain names.

Use Nginx, Traefik, or Caddy as a reverse proxy.

Avoid exposing every application's internal port directly to the internet.

## 13. Verify the Docker Workspace

Run these commands to inspect the server:

```bash
docker ps
docker ps -a
docker compose ls
docker stats
docker network ls
docker volume ls
```

Verify the following:

- Run all expected applications.
- Assign unique Compose project names.
- Avoid host port conflicts.
- Isolate application networks.
- Persist database data.
- Configure independent environment variables.
- Verify application health.
- Inspect deployment logs.
- Confirm database backups.
- Verify that updating one application does not unintentionally interrupt another.

## 14. Complete the Learning Exercise

- Use the `docker-practize` workspace directory.
- Create separate directories for Fine Dine and Book Store.
- Create a Docker Compose file for each application.
- Assign a unique project name to each application.
- Assign different host ports.
- Configure independent environment variables.
- Create separate PostgreSQL databases.
- Configure Redis services.
- Deploy all applications on the same Linux server.
- Inspect all running containers.
- Update Fine Dine independently.
- Verify that other applications remain operational.
- Back up each application's database.

**Move to the next chapter:** Learn how to connect containers using Docker networks, understand internal DNS, and communicate between independent Compose projects.
