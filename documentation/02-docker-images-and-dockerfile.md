
# 02 - Docker Images and Dockerfile

Learn how to create Docker images and package applications with their required dependencies.

Use the Fine Dine Django application to build a custom Docker image.

## 1. Understand Docker Images

Treat a Docker image as a read-only template for creating containers.

Package the following components into an image:

- Application source code
- Python runtime
- Required Python packages
- System dependencies
- Application startup instructions

Create an image once and use it to start multiple containers.

### Inspect Existing Images

List locally available images:

```bash
docker images
```

Download a Python image:

```bash
docker pull python:3.12-slim
```

Inspect the downloaded image:

```bash
docker image inspect python:3.12-slim
```

## 2. Understand Dockerfiles

Create a file named `Dockerfile` in your application root directory.

Define the instructions Docker must follow to build your application image.

Use the Dockerfile to:

1. Select a base image.
2. Set the working directory.
3. Install system dependencies.
4. Copy dependency files.
5. Install application dependencies.
6. Copy application source code.
7. Expose the application port.
8. Define the startup command.

## 3. Create a Dockerfile for Django

Navigate to your Fine Dine project directory:

```bash
cd ~/homelab/docker-practize/fine-dine
```

Create a Dockerfile:

```bash
touch Dockerfile
```

Add the following configuration:

```dockerfile
# Select the Python base image
FROM python:3.12-slim

# Disable Python bytecode generation
ENV PYTHONDONTWRITEBYTECODE=1

# Enable unbuffered Python output
ENV PYTHONUNBUFFERED=1

# Set the application working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy Python dependency definitions
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application source code
COPY . .

# Expose the Django application port
EXPOSE 8000

# Start the Django development server
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
```

Note:

- Replace the Python version with the version supported by your application.
- Add any additional system dependencies required by your project.
- Use Gunicorn or another production-ready application server instead of Django's development server for production deployments.
- Configure Django settings, database connections, and environment variables separately.

## 4. Understand Dockerfile Instructions

Learn the purpose of each Dockerfile instruction.

| Instruction | Purpose |
|---|---|
| FROM | Select the base image |
| WORKDIR | Set the working directory |
| COPY | Copy files into the image |
| ADD | Copy files or retrieve supported resources |
| RUN | Execute commands during image building |
| CMD | Define the default container command |
| ENTRYPOINT | Define the main executable |
| EXPOSE | Document the application port |
| ENV | Define environment variables |
| ARG | Define build-time variables |
| USER | Select the container execution user |
| VOLUME | Declare a mount point |

### FROM

Select the base image:

```dockerfile
FROM python:3.12-slim
```

### WORKDIR

Set the working directory:

```dockerfile
WORKDIR /app
```

### COPY

Copy application files:

```dockerfile
COPY requirements.txt .
COPY . .
```

### RUN

Install dependencies during image building:

```dockerfile
RUN pip install --no-cache-dir -r requirements.txt
```

### EXPOSE

Document the application port:

```dockerfile
EXPOSE 8000
```

### CMD

Define the default startup command:

```dockerfile
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
```

## 5. Understand Docker Image Layers

Understand how Docker creates image layers from Dockerfile instructions.

Treat each filesystem-changing build instruction as a potential cached layer.

Reuse cached layers whenever their dependencies remain unchanged.

### Optimize Dockerfile Layer Ordering

Copy dependency files before copying application source code.

Use this structure:

```dockerfile
FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
```

Keep dependency installation separate from application source copying.

Rebuild the dependency layer only when `requirements.txt` or its relevant build inputs change.

## 6. Create a .dockerignore File

Create `.dockerignore` in the application root directory.

```bash
touch .dockerignore
```

Add the following entries:

```dockerignore
# Exclude Git files
.git
.gitignore

# Exclude Python cache files
__pycache__/
*.py[cod]

# Exclude virtual environments
venv/
.venv/

# Exclude environment files
.env
.env.*

# Exclude local database files
*.sqlite3

# Exclude test and coverage files
.pytest_cache/
.coverage
htmlcov/

# Exclude local editor settings
.vscode/
.idea/

# Exclude collected static files when generated during deployment
staticfiles/
```

Review these exclusions before using them.

Do not exclude files required by your application build.

Do not copy secrets or production environment files into Docker images.

## 7. Build Your First Docker Image

Run the following command from the Fine Dine project directory:

```bash
docker build -t fine-dine:1.0 .
```

Understand the command:

- `docker build`: Build an image.
- `-t`: Assign an image name and tag.
- `fine-dine:1.0`: Name and version the image.
- `.`: Use the current directory as the build context.

## 8. Verify the Docker Image

List available images:

```bash
docker images
```

Inspect the Fine Dine image:

```bash
docker image inspect fine-dine:1.0
```

Review image history:

```bash
docker history fine-dine:1.0
```

## 9. Run a Container from Your Image

Start a container:

```bash
docker run -d \
  --name fine-dine-test \
  -p 8000:8000 \
  fine-dine:1.0
```

Check its status:

```bash
docker ps
```

View application logs:

```bash
docker logs -f fine-dine-test
```

Open the application using:

```text
http://SERVER_IP:8000
```

Configure the required Django environment variables and database connection before expecting the application to work correctly.

## 10. Understand Image Tags and Versioning

Assign meaningful tags to identify image versions.

Build version 1.0:

```bash
docker build -t fine-dine:1.0 .
```

Build version 1.1:

```bash
docker build -t fine-dine:1.1 .
```

Assign an additional tag to an existing image:

```bash
docker tag fine-dine:1.1 fine-dine:latest
```

List available versions:

```bash
docker images fine-dine
```

Use explicit version tags in production deployments instead of relying exclusively on `latest`.

## 11. Understand Build Cache

Use Docker build cache to reduce unnecessary rebuild operations.

Build an image normally:

```bash
docker build -t fine-dine:1.0 .
```

Build without using cache:

```bash
docker build --no-cache -t fine-dine:1.0 .
```

Review the build output and identify which steps Docker reuses from cache.

## 12. Clean Up Test Resources

Stop the test container:

```bash
docker stop fine-dine-test
```

Remove the test container:

```bash
docker rm fine-dine-test
```

Remove the test image when you no longer need it:

```bash
docker rmi fine-dine:1.0
```

Do not remove an image that other required containers depend on.

## 13. Practice Docker Images and Dockerfiles

Complete the following exercises:

- [ ] Create a Dockerfile.
- [ ] Select an appropriate Python base image.
- [ ] Set the working directory.
- [ ] Install application dependencies.
- [ ] Copy application source code.
- [ ] Configure the startup command.
- [ ] Create a `.dockerignore` file.
- [ ] Build the Fine Dine Docker image.
- [ ] Inspect the image.
- [ ] Review image layers.
- [ ] Run a container from the image.
- [ ] Assign multiple image tags.
- [ ] Rebuild the image after modifying application code.
- [ ] Clean up test containers and images.

## 14. Summary

Create Dockerfiles, build custom images, manage image layers, optimize build caching, and assign image versions.

Complete all exercises before moving to the next section.

Continue to **03 - Docker Containers** to learn how to create, run, inspect, manage, and troubleshoot Docker containers.
