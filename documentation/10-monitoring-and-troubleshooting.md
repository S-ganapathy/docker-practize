
# 10 - Monitoring and Troubleshooting

Monitor your Docker host regularly to identify issues, inspect application health, troubleshoot failures, and maintain reliable deployments.

Use the Fine Dine Django application as the primary example throughout this guide.

---

## 1. Monitor All Running Containers

Use Docker commands to inspect every running container on your server.

```bash
docker ps
```

Display all containers, including stopped containers.

```bash
docker ps -a
```

Display container names, images, statuses, and published ports.

```bash
docker ps --format "table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}"
```

Monitor container resource consumption.

```bash
docker stats
```

Monitor a specific container.

```bash
docker stats fine-dine-web
```

Check the following metrics regularly:

- CPU usage.
- Memory consumption.
- Network traffic.
- Disk I/O.
- Container uptime.
- Container restart counts.

---

## 2. Identify Active Docker Compose Projects

Inspect the applications deployed on your Linux server.

Navigate to your homelab directory.

```bash
cd ~/homelab
```

List all application directories.

```bash
ls -la docker-practize/
```

Inspect a specific application's containers.

```bash
cd ~/homelab/docker-practize/fine-dine

docker compose ps
```

Display all Compose projects.

```bash
docker compose ls
```

Display all running containers across every project.

```bash
docker ps
```

Remember:

- Use `docker compose ps` to inspect the current Compose project.
- Use `docker compose ls` to identify active Compose projects.
- Use `docker ps` to inspect containers across the entire server.

---

## 3. Identify Container Ownership

Identify which Compose project owns a particular container.

Inspect its Compose labels.

```bash
docker inspect fine-dine-web
```

Display the Compose project name.

```bash
docker inspect -f '{{ index .Config.Labels "com.docker.compose.project" }}' fine-dine-web
```

Display the Compose service name.

```bash
docker inspect -f '{{ index .Config.Labels "com.docker.compose.service" }}' fine-dine-web
```

Display the Compose working directory.

```bash
docker inspect -f '{{ index .Config.Labels "com.docker.compose.project.working_dir" }}' fine-dine-web
```

Use these labels to identify the application responsible for each container.

---

## 4. Inspect Application Logs

Inspect the Fine Dine application logs.

```bash
cd ~/homelab/docker-practize/fine-dine

docker compose logs
```

Follow logs continuously.

```bash
docker compose logs -f
```

Inspect logs for a specific service.

```bash
docker compose logs web
```

Display the latest 100 log lines.

```bash
docker compose logs --tail=100 web
```

Display logs from the last 30 minutes.

```bash
docker compose logs --since=30m web
```

Follow logs for multiple services.

```bash
docker compose logs -f web db redis
```

Use logs to investigate:

- Django application errors.
- Database connection failures.
- Redis connection failures.
- Missing environment variables.
- Migration failures.
- Port conflicts.
- Application startup problems.

---

## 5. Troubleshoot Container Startup Failures

Identify containers that have exited or failed.

```bash
docker ps -a
```

Inspect the container status.

```bash
docker inspect fine-dine-web
```

Check the container exit code.

```bash
docker inspect -f '{{.State.ExitCode}}' fine-dine-web
```

Check the container error message.

```bash
docker inspect -f '{{.State.Error}}' fine-dine-web
```

Inspect the application logs.

```bash
docker logs fine-dine-web
```

Restart the affected service after identifying and fixing the problem.

```bash
docker compose restart web
```

Recreate the service if its configuration or image has changed.

```bash
docker compose up -d --build web
```

---

## 6. Troubleshoot Port Conflicts

Identify which processes are listening on a particular port.

```bash
sudo ss -tulpn
```

Check whether port 8000 is already in use.

```bash
sudo ss -tulpn | grep :8000
```

Inspect Docker's published ports.

```bash
docker ps --format "table {{.Names}}\t{{.Ports}}"
```

Assign different host ports to applications when deploying multiple projects.

Example:

```yaml
services:
  web:
    ports:
      - "8001:8000"
```

Use the following mapping:

- Host port: `8001`
- Container port: `8000`

Access the application through:

```text
http://SERVER_IP:8001
```

Avoid assigning the same host port to multiple containers.

---

## 7. Troubleshoot Database Connections

Inspect the database container.

```bash
docker compose ps db
```

Inspect database logs.

```bash
docker compose logs db
```

Verify that the database container is running.

```bash
docker compose exec db pg_isready -U postgres
```

Inspect the application environment variables.

```bash
docker compose exec web env
```

Verify the Django database configuration.

Use the database service name instead of `localhost` when connecting between containers on the same Docker network.

Example:

```env
DB_HOST=db
DB_PORT=5432
```

Remember:

- Use `localhost` to connect to a service inside the same container.
- Use the Compose service name to connect to another container.
- Verify database credentials and environment variables.
- Verify that both services share a Docker network.

---

## 8. Troubleshoot Redis Connections

Inspect Redis container status.

```bash
docker compose ps redis
```

Inspect Redis logs.

```bash
docker compose logs redis
```

Check Redis connectivity.

```bash
docker compose exec redis redis-cli ping
```

Expect the following response:

```text
PONG
```

Configure Django to connect using the Redis service name.

Example:

```env
REDIS_HOST=redis
REDIS_PORT=6379
```

Avoid using `localhost` when Redis runs in a separate container.

---

## 9. Monitor Disk Usage

Inspect available server disk space.

```bash
df -h
```

Inspect Docker disk consumption.

```bash
docker system df
```

Display detailed Docker disk usage.

```bash
docker system df -v
```

Inspect Docker volumes.

```bash
docker volume ls
```

Inspect Docker images.

```bash
docker images
```

Identify unused images, stopped containers, and build cache before cleaning up disk space.

---

## 10. Inspect Docker Networks

List Docker networks.

```bash
docker network ls
```

Inspect a specific network.

```bash
docker network inspect fine-dine_default
```

Identify the containers connected to a network.

```bash
docker network inspect fine-dine_default
```

Verify that application services can communicate through their shared Docker network.

---

## 11. Inspect Container Health

Display container health information.

```bash
docker inspect -f '{{.State.Health.Status}}' fine-dine-web
```

Use Docker Compose health checks to monitor service availability.

Example:

```yaml
services:
  web:
    build: .
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
```

Ensure that the container image includes the command-line utility used by the health check.

Check container health regularly.

```bash
docker ps
```

Look for health statuses such as:

- healthy
- unhealthy
- starting

---

## 12. Troubleshoot Common Docker Problems

| Problem | Possible Cause | Recommended Action |
|---|---|---|
| Container exits immediately | Application startup failure | Inspect container logs |
| Application unavailable | Incorrect port mapping | Verify published ports |
| Database connection refused | Database unavailable | Check database status |
| Redis connection failure | Incorrect Redis hostname | Use the Redis service name |
| Image build failure | Dockerfile or dependency error | Inspect build output |
| Container keeps restarting | Application crashes | Inspect logs and restart policy |
| Disk space exhausted | Excessive images or logs | Inspect Docker disk usage |
| Changes not appearing | Old image still running | Rebuild and recreate containers |
| Permission denied | Incorrect file permissions | Inspect ownership and permissions |
| Database data missing | Incorrect volume configuration | Verify persistent volumes |

---

## 13. Follow a Standard Troubleshooting Workflow

Follow these steps whenever an application becomes unavailable.

### Step 1: Check Container Status

```bash
docker ps -a
```

### Step 2: Navigate to the Application Directory

```bash
cd ~/homelab/docker-practize/fine-dine
```

### Step 3: Inspect Compose Services

```bash
docker compose ps
```

### Step 4: Inspect Application Logs

```bash
docker compose logs --tail=100
```

### Step 5: Validate Compose Configuration

```bash
docker compose config
```

### Step 6: Check Resource Consumption

```bash
docker stats
```

### Step 7: Fix the Identified Problem

Correct the application configuration, environment variables, Dockerfile, networking, or database settings.

### Step 8: Rebuild and Recreate Services

```bash
docker compose up -d --build
```

### Step 9: Verify Application Availability

```bash
docker compose ps
```

Inspect the logs again.

```bash
docker compose logs -f
```

---

## 14. Avoid Dangerous Cleanup Commands

Understand the impact of Docker cleanup commands before executing them.

Remove stopped containers.

```bash
docker container prune
```

Remove unused images.

```bash
docker image prune
```

Remove unused networks.

```bash
docker network prune
```

Remove unused build cache.

```bash
docker builder prune
```

Avoid running the following command without reviewing its consequences:

```bash
docker system prune -a --volumes
```

This command can remove unused images, containers, networks, build cache, and volumes.

Protect database volumes and application data before performing cleanup operations.

---

## 15. Establish a Monitoring Routine

Follow a regular monitoring schedule.

### Daily

- Inspect running containers.
- Check application logs.
- Verify database availability.
- Check container restart counts.
- Monitor CPU and memory usage.

### Weekly

- Inspect disk consumption.
- Review unused Docker images.
- Verify backup completion.
- Check application health.
- Review deployment errors.

### Monthly

- Review Docker and operating system updates.
- Verify database restoration procedures.
- Review security configurations.
- Remove unnecessary resources.
- Test disaster recovery procedures.

---

## 16. Important Docker Monitoring Commands

Keep these commands available for daily administration.

| Purpose | Command |
|---|---|
| List running containers | `docker ps` |
| List all containers | `docker ps -a` |
| List Compose projects | `docker compose ls` |
| Inspect Compose services | `docker compose ps` |
| Follow container logs | `docker compose logs -f` |
| Monitor resource usage | `docker stats` |
| Inspect images | `docker images` |
| Inspect volumes | `docker volume ls` |
| Inspect networks | `docker network ls` |
| Inspect Docker disk usage | `docker system df` |
| Inspect container details | `docker inspect CONTAINER` |
| Restart a service | `docker compose restart SERVICE` |
| Rebuild application | `docker compose up -d --build` |

---

## 17. Final Checklist

Before considering your monitoring setup complete, verify the following:

- [ ] Monitor all running containers.
- [ ] Identify every active Compose project.
- [ ] Understand container ownership.
- [ ] Inspect application logs.
- [ ] Troubleshoot failed containers.
- [ ] Identify port conflicts.
- [ ] Verify database connectivity.
- [ ] Verify Redis connectivity.
- [ ] Monitor disk and resource consumption.
- [ ] Inspect Docker networks.
- [ ] Configure application health checks.
- [ ] Establish regular monitoring routines.
- [ ] Protect persistent volumes during cleanup.

---

## Conclusion

Monitor your Docker host continuously to maintain reliable application deployments.

Use Docker commands to inspect containers, identify failures, investigate logs, monitor resource consumption, and troubleshoot networking problems.

Apply these practices to Fine Dine, Book Store, and every other application running on your server.

Proceed to **11 - Docker Hosting Best Practices** to establish a secure, maintainable, and scalable Docker environment.
