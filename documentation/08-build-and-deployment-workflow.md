
# 08 - Build and Deployment Workflow

Learn how to build Docker images, deploy updated application versions, manage build caches, and safely roll back deployments.

Use the Fine Dine Django application as a practical example.

---

## 1. Understand the Docker Deployment Workflow

Follow this workflow when deploying application changes:

1. Update the application source code.
2. Commit and push changes to GitHub.
3. Pull the latest source code onto the Linux server.
4. Build an updated Docker image.
5. Recreate application containers.
6. Verify container health.
7. Check application logs.
8. Test application functionality.
9. Roll back if the deployment fails.

Understand the deployment process:

```text
Developer
    |
    v
GitHub Repository
    |
    v
Linux Homelab Server
    |
    v
Docker Image Build
    |
    v
Docker Container Deployment
    |
    v
Application Verification
```

## 2. Prepare the Project Directory

Navigate to the Fine Dine project directory:

```bash
cd ~/homelab/docker-practize/fine-dine
```

Verify the current directory:

```bash
pwd
```

Check the project files:

```bash
ls -la
```

Verify that the project contains the required files:

- Dockerfile
- docker-compose.yml
- requirements.txt
- manage.py
- .env

Keep environment files out of Git.

## 3. Pull the Latest Application Code

Navigate to the project directory:

```bash
cd ~/homelab/docker-practize/fine-dine
```

Check the current Git status:

```bash
git status
```

Fetch the latest changes:

```bash
git fetch origin
```

Pull the latest code:

```bash
git pull origin main
```

Replace `main` with the actual deployment branch when necessary.

Verify the latest commit:

```bash
git log -1 --oneline
```

## 4. Understand Docker Image Building

Build a Docker image using the Dockerfile.

Run:

```bash
docker build -t fine-dine:latest .
```

Understand the command:

| Argument | Purpose |
|---|---|
| `docker build` | Build an image |
| `-t` | Assign an image name and tag |
| `fine-dine` | Image name |
| `latest` | Image tag |
| `.` | Use the current directory as the build context |

List available images:

```bash
docker images
```

Inspect the image:

```bash
docker image inspect fine-dine:latest
```

## 5. Build the Application Using Docker Compose

Navigate to the Fine Dine directory:

```bash
cd ~/homelab/docker-practize/fine-dine
```

Validate the Compose configuration:

```bash
docker compose config
```

Build the application image:

```bash
docker compose build
```

Build without using the cache:

```bash
docker compose build --no-cache
```

Use the no-cache option when you need to force Docker to rebuild image layers.

Avoid using it for every deployment because it increases build time.

## 6. Understand Docker Build Cache

Understand that Docker caches image layers to speed up subsequent builds.

For example:

```dockerfile
FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000"]
```

Follow these practices:

- Copy dependency files before application source code.
- Install dependencies in a separate build layer.
- Copy frequently changing application files afterward.
- Avoid unnecessarily invalidating cached layers.
- Use `.dockerignore` to exclude unnecessary files.

Example `.dockerignore`:

```text
.git
.gitignore
.env
.venv
venv
__pycache__
*.pyc
.pytest_cache
media
staticfiles
node_modules
```

Adjust exclusions according to your actual build requirements.

## 7. Deploy Updated Application Containers

Build and start the updated application:

```bash
docker compose up -d --build
```

Understand what this command does:

- Build updated images when required.
- Recreate containers when their configuration or image changes.
- Start services in detached mode.
- Preserve named volumes unless explicitly removed.

Check running containers:

```bash
docker compose ps
```

Check application logs:

```bash
docker compose logs -f web
```

Check database logs:

```bash
docker compose logs -f db
```

Replace service names with the actual names defined in your Compose configuration.

## 8. Understand Container Recreation

Understand the difference between restarting and recreating containers.

Restart an existing container:

```bash
docker compose restart web
```

Recreate containers using the current configuration:

```bash
docker compose up -d --force-recreate
```

Rebuild images and deploy:

```bash
docker compose up -d --build
```

Remember:

- Restarting does not rebuild an image.
- Rebuilding creates an updated image.
- Recreating replaces containers.
- Named volumes preserve persistent data.
- Container IP addresses may change after recreation.

## 9. Verify the Deployment

Check running services:

```bash
docker compose ps
```

Check all running containers:

```bash
docker ps
```

Check application logs:

```bash
docker compose logs --tail=100 web
```

Check container resource usage:

```bash
docker stats
```

Test the application endpoint:

```bash
curl -I http://localhost:8001
```

Replace port `8001` with the actual published application port.

Verify:

- Application containers are running.
- Database connections work.
- Redis connections work.
- Static files load correctly.
- Media files remain available.
- Application endpoints return expected responses.

## 10. Understand Docker Image Tagging

Use versioned image tags instead of relying only on `latest`.

Example:

```bash
docker build -t fine-dine:v1.0.0 .
docker build -t fine-dine:v1.1.0 .
docker build -t fine-dine:v1.2.0 .
```

List available versions:

```bash
docker images fine-dine
```

Follow a consistent tagging strategy:

| Tag | Purpose |
|---|---|
| `v1.0.0` | Initial release |
| `v1.1.0` | Feature update |
| `v1.1.1` | Bug fix |
| `latest` | Latest designated image |

Keep older image versions available until you verify the new deployment.

## 11. Understand Deployment Rollbacks

Prepare a rollback strategy before deploying updates.

Keep the previous working image available.

For example, change the Compose image reference from:

```yaml
services:
  web:
    image: fine-dine:v1.2.0
```

Back to:

```yaml
services:
  web:
    image: fine-dine:v1.1.0
```

Deploy the previous version:

```bash
docker compose up -d
```

Verify the rollback:

```bash
docker compose ps
docker compose logs --tail=100 web
```

Important:

- Keep previous image versions.
- Back up the database before risky migrations.
- Check database migration compatibility.
- Do not assume an application rollback automatically reverses database changes.
- Test rollback procedures before relying on them.

## 12. Understand Database Migrations

Run Django database migrations during deployment.

Execute:

```bash
docker compose exec web python manage.py migrate
```

Collect static files when required:

```bash
docker compose exec web python manage.py collectstatic --noinput
```

Verify migration status:

```bash
docker compose exec web python manage.py showmigrations
```

Back up the database before applying risky schema changes.

Use backward-compatible migrations whenever possible.

## 13. Automate the Deployment Workflow

Create a simple deployment script named `deploy.sh`.

Example:

```bash
#!/bin/bash

set -e

cd ~/homelab/docker-practize/fine-dine

echo "Pulling latest application code..."

git pull origin main

echo "Validating Docker Compose configuration..."

docker compose config

echo "Building and deploying application..."

docker compose up -d --build

echo "Running database migrations..."

docker compose exec -T web python manage.py migrate

echo "Collecting static files..."

docker compose exec -T web python manage.py collectstatic --noinput

echo "Checking running containers..."

docker compose ps

echo "Deployment completed."
```

Make the script executable:

```bash
chmod +x deploy.sh
```

Execute the deployment:

```bash
./deploy.sh
```

Customize the script to match your actual project structure, service names, migration requirements, and deployment strategy.

## 14. Follow Safe Deployment Practices

Follow these practices when deploying applications:

- Commit and push application changes before deployment.
- Validate Compose configuration before building.
- Use versioned Docker image tags.
- Keep previous working images.
- Back up databases before risky changes.
- Verify migrations before restarting application traffic.
- Preserve persistent volumes.
- Check application logs after deployment.
- Monitor container health.
- Test application endpoints.
- Avoid deleting old images until the deployment is verified.
- Document deployment and rollback procedures.

## 15. Practice Exercises

Complete these exercises using Fine Dine:

1. Update a Django application file.
2. Commit and push the changes to GitHub.
3. Pull the latest code onto the Linux server.
4. Build a new Docker image.
5. Inspect the image tags.
6. Deploy the updated application.
7. Verify running containers.
8. Check application logs.
9. Test the application endpoint.
10. Deploy a previous image version.
11. Verify the rollback.
12. Create and execute a deployment script.

## 16. Learning Outcome

After completing this section, you should be able to:

- Explain the Docker deployment workflow.
- Pull application updates from GitHub.
- Build Docker images.
- Understand Docker build caching.
- Recreate application containers.
- Deploy updates using Docker Compose.
- Manage image versions.
- Run Django database migrations.
- Verify application deployments.
- Perform basic rollbacks.
- Automate deployments using shell scripts.
