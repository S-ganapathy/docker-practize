
# 03 - Docker Containers

Create, run, manage, inspect, and troubleshoot Docker containers.

Use the Fine Dine Django application as a practical example throughout this guide.

## 1. Understand Docker Containers

Treat a Docker container as an isolated running instance of a Docker image.

Use containers to execute applications without installing their dependencies directly on the host operating system.

Run multiple containers independently on the same Linux server.

For example, run the following services as separate containers:

- Django application
- PostgreSQL database
- Redis cache
- Celery worker
- Celery scheduler
- Nginx reverse proxy

## 2. Understand the Difference Between Images and Containers

Understand the relationship between Docker images and containers.

| Docker Image | Docker Container |
|---|---|
| Acts as an application template | Runs an application |
| Remains unchanged during normal execution | Maintains runtime state |
| Creates containers | Runs processes |
| Can create multiple containers | Uses an image as its foundation |
| Stores application dependencies | Executes application commands |

Remember:

- Build an image before creating a container.
- Create a container from an image.
- Start and stop containers independently.
- Reuse the same image to create multiple containers.

## 3. Create Your First Container

Run a container using the Nginx image:

```bash
docker run -d \
  --name my-nginx \
  -p 8080:80 \
  nginx:latest
```

Understand the command:

- `docker run`: Create and start a container.
- `-d`: Run the container in the background.
- `--name`: Assign a container name.
- `-p 8080:80`: Map host port 8080 to container port 80.
- `nginx:latest`: Select the image.

Open the application:

```text
http://SERVER_IP:8080
```

Replace `SERVER_IP` with your Linux server IP address.

## 4. List Docker Containers

List running containers:

```bash
docker ps
```

List all containers, including stopped containers:

```bash
docker ps -a
```

Display only container IDs:

```bash
docker ps -q
```

Display container names:

```bash
docker ps --format "{{.Names}}"
```

Display container names and statuses:

```bash
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

## 5. Start, Stop, and Restart Containers

Start a stopped container:

```bash
docker start my-nginx
```

Stop a running container:

```bash
docker stop my-nginx
```

Restart a container:

```bash
docker restart my-nginx
```

Pause a running container:

```bash
docker pause my-nginx
```

Resume a paused container:

```bash
docker unpause my-nginx
```

Use these commands to control container execution without rebuilding the image.

## 6. Inspect Docker Containers

Inspect detailed container configuration:

```bash
docker inspect my-nginx
```

Display the container IP address:

```bash
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' my-nginx
```

Display the container status:

```bash
docker inspect -f '{{.State.Status}}' my-nginx
```

Display the container image:

```bash
docker inspect -f '{{.Config.Image}}' my-nginx
```

Inspect container resource usage:

```bash
docker stats my-nginx
```

Monitor all running containers:

```bash
docker stats
```

## 7. View Container Logs

Display container logs:

```bash
docker logs my-nginx
```

Follow logs continuously:

```bash
docker logs -f my-nginx
```

Display the latest 100 log lines:

```bash
docker logs --tail 100 my-nginx
```

Display timestamps with logs:

```bash
docker logs -t my-nginx
```

Use these commands to investigate application errors and startup failures.

## 8. Execute Commands Inside Containers

Open an interactive shell:

```bash
docker exec -it my-nginx /bin/sh
```

Execute a command without opening an interactive shell:

```bash
docker exec my-nginx nginx -v
```

Inspect the container filesystem:

```bash
docker exec -it my-nginx ls -la
```

Exit the container shell:

```bash
exit
```

Use `docker exec` to inspect and troubleshoot running containers.

## 9. Understand Container Port Publishing

Publish container ports to make applications accessible from outside the container.

Understand the following mapping:

```text
HOST_PORT:CONTAINER_PORT
```

Example:

```bash
docker run -d \
  --name fine-dine-test \
  -p 8000:8000 \
  fine-dine:1.0
```

Access the application through:

```text
http://SERVER_IP:8000
```

Publish multiple ports when required:

```bash
docker run -d \
  --name my-app \
  -p 8080:80 \
  -p 8443:443 \
  nginx:latest
```

Bind a published port to localhost when external access is unnecessary:

```bash
docker run -d \
  --name internal-nginx \
  -p 127.0.0.1:8081:80 \
  nginx:latest
```

Avoid publishing database and internal service ports directly to the public internet unless absolutely necessary.

## 10. Understand Container Isolation

Use Docker isolation to separate application processes and filesystems.

Understand these isolation concepts:

### Process Isolation

Run application processes inside separate container namespaces.

### Filesystem Isolation

Give each container its own container filesystem.

### Network Isolation

Connect containers through Docker networks instead of exposing every service publicly.

### Resource Isolation

Configure CPU and memory limits to control container resource consumption.

Example:

```bash
docker run -d \
  --name limited-nginx \
  --memory=256m \
  --cpus=0.5 \
  nginx:latest
```

Inspect resource consumption:

```bash
docker stats limited-nginx
```

## 11. Understand Container Lifecycle

Follow the typical Docker container lifecycle:

1. Create a container.
2. Start the container.
3. Execute the application process.
4. Monitor container execution.
5. Stop the container.
6. Restart the container when necessary.
7. Remove the container when it is no longer needed.

Understand the difference between container states:

| State | Meaning |
|---|---|
| Created | Container exists but has not started |
| Running | Container process is executing |
| Paused | Container processes are suspended |
| Restarting | Docker is restarting the container |
| Exited | Container process has stopped |
| Dead | Container cannot be recovered normally |

Check the current container state:

```bash
docker ps -a
```

## 12. Understand Container Removal

Stop the container before removing it:

```bash
docker stop my-nginx
```

Remove the stopped container:

```bash
docker rm my-nginx
```

Forcefully remove a running container:

```bash
docker rm -f my-nginx
```

Remove multiple stopped containers:

```bash
docker container prune
```

Review the removal prompt before confirming.

Remember that removing a container does not automatically remove named volumes.

## 13. Run Multiple Containers

Create separate containers for different application services.

Example:

```bash
docker run -d \
  --name web-server \
  -p 8080:80 \
  nginx:latest

docker run -d \
  --name redis-server \
  redis:7-alpine
```

List both containers:

```bash
docker ps
```

Inspect their resource usage:

```bash
docker stats
```

Use Docker Compose to manage related application containers together.

Continue to the next documentation section to learn how to orchestrate multiple services using Docker Compose.

## 14. Practice Docker Container Management

Complete the following exercises:

- [ ] Run an Nginx container.
- [ ] Assign a custom container name.
- [ ] Publish a container port.
- [ ] Access the application through a browser.
- [ ] List running containers.
- [ ] List all containers.
- [ ] Stop a container.
- [ ] Start a stopped container.
- [ ] Restart a container.
- [ ] Inspect container configuration.
- [ ] View container logs.
- [ ] Execute commands inside a container.
- [ ] Monitor container resource usage.
- [ ] Configure container memory limits.
- [ ] Remove a test container.

## 15. Summary

Create and manage Docker containers, understand their lifecycle, publish application ports, inspect logs, execute commands, and monitor resource consumption.

Complete all exercises before moving to the next section.

Continue to **04 - Docker Compose** to learn how to manage multiple containers using a single YAML configuration file.
