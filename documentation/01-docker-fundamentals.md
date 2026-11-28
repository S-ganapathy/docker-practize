
# 01 - Docker Fundamentals

Learn Docker fundamentals and understand how containerization simplifies application development, deployment, and management.

Use the Fine Dine Django application as a practical example throughout this guide.

## 1. Understand Docker

Understand Docker as a platform for packaging and running applications inside isolated environments called containers.

Use Docker to package the following application components:

- Application source code
- Python runtime
- Required libraries
- System dependencies
- Application configuration

Build an application image and use that image to create containers.

### Example

Run a Django application inside a Docker container instead of installing Python and application dependencies directly on the Linux server.

```bash
docker run hello-world
```

Execute this command to verify that Docker can download an image and start a container.

## 2. Understand Why You Need Docker

Use Docker to solve common application deployment problems.

### Avoid Environment Differences

Package application dependencies into an image and run the same image across development, testing, and production environments.

### Simplify Deployment

Build an image once and deploy it to different servers without manually installing every dependency.

### Isolate Applications

Run multiple applications independently without allowing their application dependencies to interfere with each other.

### Improve Resource Utilization

Run multiple containers on a single Linux server without creating a separate virtual machine for every application.

### Simplify Application Management

Use Docker commands to start, stop, restart, inspect, and remove containers.

## 3. Compare Virtual Machines and Docker Containers

Understand the differences between virtual machines and containers before choosing a deployment approach.

| Feature | Virtual Machine | Docker Container |
|---|---|---|
| Operating system | Runs a guest OS | Shares the host kernel |
| Startup time | Usually slower | Usually faster |
| Resource usage | Generally higher | Generally lower |
| Isolation | Hardware virtualization | Process-level isolation |
| Portability | Depends on VM configuration | Uses portable images |
| Management | Managed through a hypervisor | Managed through Docker |

### Understand the Architecture

Use a hypervisor to run virtual machines with separate guest operating systems.

Use Docker to run isolated application processes while sharing the host operating system kernel.

## 4. Understand Docker Architecture

Explore the three main Docker components:

1. Docker Client
2. Docker Daemon
3. Docker Engine

### Docker Client

Use the Docker CLI to send commands to the Docker daemon.

Example:

```bash
docker ps
docker images
docker run hello-world
```

### Docker Daemon

Let the Docker daemon manage Docker objects such as:

- Images
- Containers
- Networks
- Volumes

Run the following command to inspect Docker daemon information:

```bash
docker info
```

### Docker Engine

Use Docker Engine to build, run, and manage containers.

Understand that Docker Engine includes the daemon, API, and CLI components used to interact with the container platform.

## 5. Understand How Docker Works Internally

Follow this sequence whenever you start a container:

1. Execute a Docker command through the CLI.
2. Send the request to the Docker daemon.
3. Locate the requested image locally.
4. Download the image if it is unavailable locally.
5. Create a container from the image.
6. Configure its filesystem, networking, and isolation.
7. Start the container process.

### Example

Run the following command:

```bash
docker run -d -p 8000:8000 python:3.12
```

Understand each option:

- `docker run`: Create and start a container.
- `-d`: Run the container in the background.
- `-p 8000:8000`: Map host port 8000 to container port 8000.
- `python:3.12`: Use the Python 3.12 image.

Note: This example starts the image's default Python process behavior; it does not automatically start a Django web server.

## 6. Install Docker on Linux

Follow the official Docker installation instructions for your Linux distribution.

For Ubuntu, configure the official Docker APT repository and install Docker Engine and the Compose plugin.

Verify the installation:

```bash
docker --version
docker compose version
```

Check the Docker service:

```bash
sudo systemctl status docker
```

Start Docker if necessary:

```bash
sudo systemctl start docker
```

Enable Docker to start automatically after system reboot:

```bash
sudo systemctl enable docker
```

## 7. Run Your First Container

Execute the following command:

```bash
sudo docker run hello-world
```

Verify that Docker:

- Downloads the image.
- Creates a container.
- Starts the container.
- Executes the test process.
- Displays the successful execution message.

List all containers:

```bash
sudo docker ps -a
```

List downloaded images:

```bash
sudo docker images
```

## 8. Understand Important Docker Terminology

| Term | Meaning |
|---|---|
| Image | Read-only application template |
| Container | Running or stopped instance of an image |
| Dockerfile | Instructions for building an image |
| Registry | Storage location for Docker images |
| Docker Hub | Public Docker image registry |
| Volume | Persistent storage managed by Docker |
| Network | Communication layer between containers |
| Compose | Tool for managing multiple services |

## 9. Practice Docker Fundamentals

Complete the following exercises:

- [ ] Install Docker Engine.
- [ ] Install the Docker Compose plugin.
- [ ] Verify the Docker version.
- [ ] Check Docker daemon status.
- [ ] Run the `hello-world` container.
- [ ] List all Docker images.
- [ ] List running containers.
- [ ] List stopped containers.
- [ ] Inspect Docker system information.
- [ ] Remove the `hello-world` container.

Remove the test container after identifying its container ID:

```bash
docker ps -a
docker rm CONTAINER_ID
```

## 10. Summary

Understand Docker architecture, containerization, images, containers, and the Docker execution workflow.

Complete all exercises before moving to the next section.

Continue to **02 - Docker Images and Dockerfile** to build your first custom Docker image.
