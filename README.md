
# Docker Practice Documentation

Follow this guide to learn Docker, build images, manage containers, orchestrate multiple services, and host multiple independent applications on a single Linux server.

Use Fine Dine, Book Store, and File Browser as practical examples throughout this documentation. The shared guide lives at `~/homelab/docker-practize/documentation`; each application's Docker files remain in its own project directory. File Browser demonstrates how a container can access a selected Windows folder through WSL while keeping its own application data outside the Git checkout.

## Documentation Index

### 01 - Docker Fundamentals
- Understand Docker and containerization.
- Compare virtual machines and Docker containers.
- Explore Docker Engine, Client, and Daemon.
- Understand how Docker works internally.
- Learn why containers simplify application deployment.

### 02 - Docker Images and Dockerfile
- Understand Docker images.
- Create and maintain Dockerfiles.
- Use Dockerfile instructions.
- Understand image layers and build cache.
- Build, tag, and version Docker images.

### 03 - Docker Containers
- Create and manage containers.
- Understand the container lifecycle.
- Inspect container isolation.
- Execute commands inside containers.
- Read container logs.
- Publish container ports.

### 04 - Docker Compose
- Install and configure Docker Compose.
- Define multiple services.
- Create and maintain `docker-compose.yml`.
- Configure networks and volumes.
- Build, start, stop, and manage services.

### 05 - Multiple Projects on a Single Server
- Host Fine Dine, Book Store, and other independent applications.
- Create independent Compose projects.
- Isolate application services.
- Prevent port conflicts.
- Configure dedicated or shared Redis and PostgreSQL services.

### 06 - Docker Networking
- Create and manage bridge networks.
- Connect containers.
- Use Docker internal DNS.
- Configure service-to-service communication.
- Connect containers across Compose projects.

### 07 - Docker Volumes and Persistence
- Understand container persistence.
- Create named volumes and bind mounts.
- Access Windows files from a container through WSL bind mounts.
- Keep application data in a separate WSL directory.
- Persist database data.
- Back up and restore volumes.
- Protect application data.

### 08 - Build and Deployment Workflow
- Connect GitHub repositories to Docker deployments.
- Build updated Docker images.
- Recreate application containers.
- Use build cache effectively.
- Implement safe deployments and rollbacks.

### 09 - Docker Commands Cheatsheet
- Execute container commands.
- Manage Docker images.
- Manage Compose projects.
- Inspect networks and volumes.
- Clean up unused Docker resources.

### 10 - Monitoring and Troubleshooting
- Monitor running containers.
- Identify active Compose projects.
- Inspect container ownership.
- Analyze logs and resource usage.
- Troubleshoot common deployment errors.

### 11 - Docker Hosting Best Practices
- Organize application directories.
- Manage environment variables and secrets.
- Secure Docker services.
- Monitor server resources.
- Implement backups and disaster recovery.

## Quick Start

Follow these commands from the Fine Dine project directory.

```bash
# Navigate to the Fine Dine project directory
cd ~/homelab/docker-practize/fine-dine

# Validate the Docker Compose configuration
docker compose config

# Build the application image and start services
docker compose up -d --build

# List containers belonging to the current project
docker compose ps

# Follow application logs
docker compose logs -f

# List all running containers on the server
docker ps
```

Book Store runs as a separate Compose project. Its Docker build fetches the
current GitHub `main` branch, runs the React frontend and MongoDB-backed API,
and routes frontend and `/api` traffic through one Cloudflare Quick Tunnel:

```bash
cd ~/homelab/docker-practize/book-store
cp .env.example .env
# Set unique MONGO_ROOT_PASSWORD and JWT_SECRET values in .env
docker compose config --quiet
BOOKSTORE_BUILD_CACHE_BUST="$(date +%s)" docker compose up -d --build
docker compose ps
docker compose logs -f cloudflared
```

The Cloudflare URL is printed in the `cloudflared` logs. The Book Store frontend
and its API share that one URL; MongoDB and the API are not published as host
ports. MongoDB data persists in its own named volume. See
[book-store/README.md](./book-store/README.md) for update and data details.

File Browser is a separate Compose project that serves a selected Windows
folder through a browser. Its app data is kept in `~/storage-data`, outside
this Git repository:

```bash
cd ~/homelab/docker-practize/filebrowser-quantum
docker compose config
docker compose pull
docker compose up -d
docker compose ps
docker compose logs -f cloudflared
```

See [filebrowser-quantum/README.md](./filebrowser-quantum/README.md) for the
Windows-to-WSL path mapping, access and storage details, and security notes.

Give each application its own Compose project and unique host port. Fine Dine,
Book Store, and File Browser should not share application containers or
persistent data unless that is an intentional design choice.

## Core Docker Concepts

| Component | Responsibility |
|---|---|
| Dockerfile | Define instructions for building an image |
| Image | Package the application and its dependencies |
| Container | Run an instance of an image |
| Docker Compose | Organize and manage multiple services |
| Docker Network | Enable communication between containers |
| Docker Volume | Persist application data |

## Recommended Learning Order

Follow the documentation in sequence:

1. Learn Docker Fundamentals.
2. Build Docker Images using Dockerfiles.
3. Create and Manage Containers.
4. Orchestrate Services using Docker Compose.
5. Host Multiple Projects on One Server.
6. Configure Docker Networking.
7. Persist Data using Docker Volumes.
8. Implement Build and Deployment Workflows.
9. Practice Essential Docker Commands.
10. Monitor and Troubleshoot Containers.
11. Apply Docker Hosting Best Practices.

## Learning Objectives

Complete all documentation sections and practice the commands with Fine Dine first, then apply the multi-project guidance to Book Store and File Browser.

By the end, build Docker images, deploy applications, manage containers, configure networking, persist data, troubleshoot deployments, and maintain multiple independent applications on a single Linux server.
