
# 06 - Docker Networking

## 1. Understand Docker Networking

Understand how Docker networking allows containers to communicate with each other and with external systems.

Use Docker networks to:

- Connect Django applications to PostgreSQL.
- Connect applications to Redis.
- Isolate independent projects.
- Allow communication between containers.
- Control external access to application services.

## 2. Understand Docker Network Types

Learn the main Docker network drivers.

| Network Type | Purpose |
|---|---|
| Bridge | Connect containers on the same Docker host |
| Host | Share the host network namespace |
| None | Disable container networking |
| Overlay | Connect containers across Docker hosts |
| Macvlan | Assign containers addresses on a physical network |

Use bridge networks for most applications running on a Docker host.

## 3. List Docker Networks

List all available Docker networks:

```bash
docker network ls
```

Inspect the default bridge network:

```bash
docker network inspect bridge
```

Inspect a specific network:

```bash
docker network inspect fine-dine-network
```

## 4. Create a Custom Bridge Network

Create a dedicated network for Fine Dine:

```bash
docker network create fine-dine-network
```

Verify the network:

```bash
docker network ls
```

Inspect its configuration:

```bash
docker network inspect fine-dine-network
```

## 5. Connect Containers to a Network

Create a PostgreSQL container:

```bash
docker run -d \
  --name fine-dine-db \
  --network fine-dine-network \
  -e POSTGRES_DB=finedine \
  -e POSTGRES_USER=finedine \
  -e POSTGRES_PASSWORD=change-this-password \
  postgres:16
```

Create a Redis container:

```bash
docker run -d \
  --name fine-dine-redis \
  --network fine-dine-network \
  redis:7
```

List running containers:

```bash
docker ps
```

Verify network membership:

```bash
docker network inspect fine-dine-network
```

## 6. Understand Container-to-Container Communication

Use Docker service names or container names to communicate between containers on the same user-defined network.

For example, configure Django to connect to PostgreSQL using:

```env
DB_HOST=db
DB_PORT=5432
```

Configure Redis using:

```env
REDIS_HOST=redis
REDIS_PORT=6379
```

Avoid using `localhost` for communication between separate containers.

Remember:

- `localhost` refers to the current container.
- `db` refers to the PostgreSQL service.
- `redis` refers to the Redis service.
- Docker provides internal DNS resolution on user-defined networks.

## 7. Understand Docker Compose Networking

Allow Docker Compose to create a default network for the project.

Example `docker-compose.yml`:

```yaml
services:
  web:
    build: .
    container_name: fine-dine-web
    depends_on:
      - db
      - redis

  db:
    image: postgres:16
    environment:
      POSTGRES_DB: finedine
      POSTGRES_USER: finedine
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}

  redis:
    image: redis:7
```

Understand the communication:

```text
Fine Dine Compose Network
          |
          |
    +-----+------+
    |     |      |
   Web   DB    Redis
    |     |      |
    +-----+------+
```

Connect the Django container to PostgreSQL using `db`.

Connect the Django container to Redis using `redis`.

Avoid hardcoding container IP addresses because Docker can change them when containers are recreated.

## 8. Publish Container Ports

Publish container ports when external systems need to access a service.

Example:

```yaml
services:
  web:
    build: .
    ports:
      - "8001:8000"
```

Understand the port mapping:

```text
Host Port:      8001
Container Port: 8000
```

Access the application using:

```text
http://SERVER-IP:8001
```

Avoid publishing PostgreSQL and Redis ports unless external access is explicitly required.

## 9. Connect Multiple Compose Projects

Create separate Docker networks for independent applications.

Example:

```bash
docker network create fine-dine-network
docker network create book-store-network
```

Configure Fine Dine:

```yaml
services:
  web:
    build: .
    networks:
      - fine-dine-network

  db:
    image: postgres:16
    networks:
      - fine-dine-network

networks:
  fine-dine-network:
    external: true
```

Configure the Book Store application:

```yaml
services:
  web:
    build: .
    networks:
      - book-store-network

  db:
    image: postgres:16
    networks:
      - book-store-network

networks:
  book-store-network:
    external: true
```

Keep the projects isolated by using separate networks.

Connect applications to a shared network only when cross-project communication is necessary.

## 10. Understand localhost vs Docker Service Names

Compare the following connection configurations.

| Connection | Meaning |
|---|---|
| `localhost` | Current container |
| `127.0.0.1` | Current container loopback |
| `db:5432` | PostgreSQL service |
| `redis:6379` | Redis service |
| `SERVER-IP:8001` | Published host port |

Use service names for internal Docker communication.

Use host IP addresses and published ports for external access.

## 11. Inspect Network Connections

List networks:

```bash
docker network ls
```

Inspect a network:

```bash
docker network inspect fine-dine-network
```

Inspect container network settings:

```bash
docker inspect fine-dine-web
```

Display container IP addresses:

```bash
docker inspect fine-dine-web \
  --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}'
```

Check container logs:

```bash
docker compose logs -f
```

## 12. Disconnect Containers from Networks

Disconnect a container from a network:

```bash
docker network disconnect fine-dine-network fine-dine-web
```

Reconnect the container:

```bash
docker network connect fine-dine-network fine-dine-web
```

Perform these operations carefully because disconnecting a network can interrupt application communication.

## 13. Follow Docker Networking Best Practices

- Create separate networks for independent applications.
- Use Docker service names for internal communication.
- Avoid hardcoding container IP addresses.
- Avoid exposing PostgreSQL and Redis publicly.
- Publish only the ports required by external users.
- Use reverse proxies for hosting multiple web applications.
- Keep unrelated applications isolated.
- Document network ownership and purpose.
- Inspect network membership when troubleshooting.
- Use firewall rules to protect exposed services.

## 14. Practice Exercises

Complete these exercises:

1. List all Docker networks.
2. Create a custom bridge network.
3. Start a PostgreSQL container on the network.
4. Start a Redis container on the network.
5. Inspect network membership.
6. Understand service-name-based communication.
7. Create a Docker Compose project.
8. Create a second independent Compose project.
9. Assign each project a separate network.
10. Verify that both projects operate independently.

## 15. Learning Outcome

After completing this section, you should be able to:

- Explain Docker networking.
- Identify Docker network types.
- Create custom bridge networks.
- Connect containers to networks.
- Understand Docker internal DNS.
- Communicate between containers using service names.
- Publish container ports.
- Isolate multiple Compose projects.
- Inspect and troubleshoot network connections.
