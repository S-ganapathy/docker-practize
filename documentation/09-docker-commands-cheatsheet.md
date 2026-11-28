
# 09 - Docker Commands Cheatsheet

Use this document as a quick reference for managing Docker images, containers, networks, volumes, and Compose projects on your Linux server.

Use Fine Dine as the practical example throughout this guide.

---

## 1. Navigate to the Project Directory

Navigate to the Fine Dine project directory:

```bash
cd ~/homelab/docker-practize/fine-dine
```

Display the current directory:

```bash
pwd
```

List project files:

```bash
ls -la
```

## 2. Docker Version and System Information

Check the Docker version:

```bash
docker --version
```

Check the Docker Compose version:

```bash
docker compose version
```

Display Docker system information:

```bash
docker info
```

Display Docker disk usage:

```bash
docker system df
```

Display detailed Docker disk usage:

```bash
docker system df -v
```

## 3. Container Commands

List running containers:

```bash
docker ps
```

List all containers:

```bash
docker ps -a
```

List only container IDs:

```bash
docker ps -q
```

Display the latest created container:

```bash
docker ps -l
```

Start a container:

```bash
docker start fine-dine-web
```

Stop a container:

```bash
docker stop fine-dine-web
```

Restart a container:

```bash
docker restart fine-dine-web
```

Remove a stopped container:

```bash
docker rm fine-dine-web
```

Force-remove a container:

```bash
docker rm -f fine-dine-web
```

Inspect a container:

```bash
docker inspect fine-dine-web
```

Display container resource usage:

```bash
docker stats
```

Display one container's resource usage:

```bash
docker stats fine-dine-web
```

## 4. Container Logs and Execution

Display container logs:

```bash
docker logs fine-dine-web
```

Follow container logs:

```bash
docker logs -f fine-dine-web
```

Display the last 100 log lines:

```bash
docker logs --tail=100 fine-dine-web
```

Display logs with timestamps:

```bash
docker logs -t fine-dine-web
```

Execute a command inside a running container:

```bash
docker exec -it fine-dine-web bash
```

Use `sh` when Bash is unavailable:

```bash
docker exec -it fine-dine-web sh
```

Execute a Django management command:

```bash
docker exec -it fine-dine-web \
python manage.py check
```

Exit the container shell:

```bash
exit
```

## 5. Docker Image Commands

List all images:

```bash
docker images
```

List images with their IDs:

```bash
docker images -q
```

Build an image:

```bash
docker build -t fine-dine:latest .
```

Build an image without cache:

```bash
docker build --no-cache -t fine-dine:latest .
```

Pull an image:

```bash
docker pull postgres:16
```

Pull Redis:

```bash
docker pull redis:7
```

Inspect an image:

```bash
docker image inspect fine-dine:latest
```

Display image history:

```bash
docker history fine-dine:latest
```

Tag an image:

```bash
docker tag fine-dine:latest fine-dine:v1.0.0
```

Remove an image:

```bash
docker rmi fine-dine:latest
```

Remove unused images:

```bash
docker image prune
```

## 6. Docker Compose Commands

Validate the Compose configuration:

```bash
docker compose config
```

Start all services:

```bash
docker compose up -d
```

Build and start services:

```bash
docker compose up -d --build
```

Build images:

```bash
docker compose build
```

Build without cache:

```bash
docker compose build --no-cache
```

List project containers:

```bash
docker compose ps
```

Display all project logs:

```bash
docker compose logs
```

Follow all project logs:

```bash
docker compose logs -f
```

Display logs for a specific service:

```bash
docker compose logs -f web
```

Stop project services:

```bash
docker compose stop
```

Start stopped project services:

```bash
docker compose start
```

Restart project services:

```bash
docker compose restart
```

Restart a specific service:

```bash
docker compose restart web
```

Recreate project containers:

```bash
docker compose up -d --force-recreate
```

Remove project containers and networks:

```bash
docker compose down
```

Remove project containers, networks, and volumes:

```bash
docker compose down -v
```

**Warning:** Avoid `docker compose down -v` when you need to preserve database data.

## 7. Docker Network Commands

List networks:

```bash
docker network ls
```

Create a network:

```bash
docker network create fine-dine-network
```

Inspect a network:

```bash
docker network inspect fine-dine-network
```

Connect a container to a network:

```bash
docker network connect fine-dine-network fine-dine-web
```

Disconnect a container:

```bash
docker network disconnect fine-dine-network fine-dine-web
```

Remove a network:

```bash
docker network rm fine-dine-network
```

Remove unused networks:

```bash
docker network prune
```

## 8. Docker Volume Commands

List volumes:

```bash
docker volume ls
```

Create a volume:

```bash
docker volume create fine-dine-data
```

Inspect a volume:

```bash
docker volume inspect fine-dine-data
```

Remove a volume:

```bash
docker volume rm fine-dine-data
```

Remove unused volumes:

```bash
docker volume prune
```

Identify volumes used by a container:

```bash
docker inspect fine-dine-db \
--format '{{json .Mounts}}'
```

**Warning:** Verify volume ownership and backups before removing any volume.

## 9. Docker Cleanup Commands

Display Docker disk usage:

```bash
docker system df
```

Remove stopped containers:

```bash
docker container prune
```

Remove unused images:

```bash
docker image prune
```

Remove unused networks:

```bash
docker network prune
```

Remove unused volumes:

```bash
docker volume prune
```

Remove unused Docker resources:

```bash
docker system prune
```

Remove unused resources, including unused images:

```bash
docker system prune -a
```

**Important:** Review the impact of cleanup commands before executing them on a homelab server. Avoid deleting volumes that contain application data.

## 10. Docker Service Management

Check Docker service status:

```bash
sudo systemctl status docker
```

Start Docker:

```bash
sudo systemctl start docker
```

Stop Docker:

```bash
sudo systemctl stop docker
```

Restart Docker:

```bash
sudo systemctl restart docker
```

Enable Docker at system startup:

```bash
sudo systemctl enable docker
```

Check Docker service logs:

```bash
sudo journalctl -u docker -f
```

## 11. Django Commands Inside Docker

Run Django system checks:

```bash
docker compose exec web python manage.py check
```

Apply database migrations:

```bash
docker compose exec web python manage.py migrate
```

Create migrations:

```bash
docker compose exec web python manage.py makemigrations
```

Display migration status:

```bash
docker compose exec web python manage.py showmigrations
```

Collect static files:

```bash
docker compose exec web python manage.py collectstatic --noinput
```

Create a Django superuser:

```bash
docker compose exec web python manage.py createsuperuser
```

Open the Django shell:

```bash
docker compose exec web python manage.py shell
```

## 12. PostgreSQL Commands Inside Docker

Connect to PostgreSQL:

```bash
docker compose exec db \
psql -U finedine -d finedine
```

List databases:

```sql
\l
```

List tables:

```sql
\dt
```

Display database connections:

```sql
\conninfo
```

Exit PostgreSQL:

```sql
\q
```

Create a PostgreSQL backup:

```bash
docker compose exec -T db \
pg_dump -U finedine finedine \
> finedine-backup.sql
```

Restore a PostgreSQL backup:

```bash
cat finedine-backup.sql | \
docker compose exec -T db \
psql -U finedine -d finedine
```

## 13. Redis Commands Inside Docker

Connect to Redis:

```bash
docker compose exec redis redis-cli
```

Check Redis connectivity:

```text
PING
```

Display Redis information:

```text
INFO
```

Display Redis server statistics:

```text
INFO stats
```

Exit Redis:

```text
QUIT
```

## 14. Monitor All Homelab Containers

Display all running containers:

```bash
docker ps
```

Display all containers, including stopped containers:

```bash
docker ps -a
```

Monitor container resource usage:

```bash
docker stats
```

Display Docker disk usage:

```bash
docker system df
```

Display Docker networks:

```bash
docker network ls
```

Display Docker volumes:

```bash
docker volume ls
```

Display running Compose projects:

```bash
docker compose ls
```

## 15. Frequently Used Daily Commands

Use these commands for routine Fine Dine management.

Navigate to the project:

```bash
cd ~/homelab/docker-practize/fine-dine
```

Check project status:

```bash
docker compose ps
```

Start the application:

```bash
docker compose up -d
```

Build and deploy updates:

```bash
docker compose up -d --build
```

View application logs:

```bash
docker compose logs -f web
```

View all project logs:

```bash
docker compose logs -f
```

Restart the application:

```bash
docker compose restart web
```

Stop the application:

```bash
docker compose stop
```

Check all server containers:

```bash
docker ps
```

Check Docker disk usage:

```bash
docker system df
```

## 16. Practice Exercises

Complete these exercises to become comfortable with Docker commands.

1. Display the Docker version.
2. List all running containers.
3. List all Docker images.
4. Inspect the Fine Dine application container.
5. Display the application logs.
6. Execute a Django management command.
7. Build a new Docker image.
8. Create a Docker network.
9. Create a Docker volume.
10. Inspect PostgreSQL volume mounts.
11. Display all Compose projects.
12. Monitor container resource usage.
13. Identify unused Docker resources.
14. Verify database persistence.
15. Perform a safe application restart.

## 17. Learning Outcome

After completing this section, you should be able to:

- Manage Docker containers.
- Build and inspect Docker images.
- Execute commands inside containers.
- Monitor application logs.
- Manage Docker Compose projects.
- Create and inspect Docker networks.
- Manage persistent Docker volumes.
- Clean up unused Docker resources.
- Execute Django commands inside containers.
- Manage PostgreSQL and Redis containers.
- Monitor all applications running on your homelab server.
