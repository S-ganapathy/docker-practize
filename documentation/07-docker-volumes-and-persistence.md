
# 07 - Docker Volumes and Persistence

## 1. Understand Docker Data Persistence

Understand that Docker containers are temporary by design.

Store important application data outside the container's writable layer to prevent data loss when containers are removed or recreated.

Follow these principles:

- Keep application code inside the container.
- Store database data in persistent volumes.
- Store uploaded files in persistent storage.
- Avoid storing important data only inside a container.
- Back up persistent data regularly.

## 2. Understand Docker Volumes

Use Docker volumes to persist data independently of container lifecycles.

Create a named volume:

```bash
docker volume create fine-dine-postgres-data
```

List available volumes:

```bash
docker volume ls
```

Inspect a volume:

```bash
docker volume inspect fine-dine-postgres-data
```

Remove an unused volume:

```bash
docker volume rm fine-dine-postgres-data
```

## 3. Understand Named Volumes

Use named volumes when you want Docker to manage persistent storage.

Example:

```yaml
services:
  db:
    image: postgres:16
    container_name: fine-dine-db
    restart: unless-stopped
    environment:
      POSTGRES_DB: finedine
      POSTGRES_USER: finedine
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Understand the configuration:

- Define `postgres_data` as a named volume.
- Mount it at `/var/lib/postgresql/data`.
- Allow PostgreSQL to store database files in the volume.
- Preserve database files when recreating the container.
- Keep the volume independent of the container lifecycle.

## 4. Understand Bind Mounts

Use bind mounts when you need to connect a specific host directory to a container directory.

Example:

```yaml
services:
  web:
    build: .
    volumes:
      - ./media:/app/media
      - ./staticfiles:/app/staticfiles
```

Understand the configuration:

- Store uploaded media files in `./media`.
- Store collected static files in `./staticfiles`.
- Mount both directories inside the application container.
- Access application files directly from the host.
- Back up the host directories independently.

## 5. Compare Named Volumes and Bind Mounts

| Feature | Named Volume | Bind Mount |
|---|---|---|
| Storage management | Docker manages it | User manages it |
| Host path | Docker-managed location | Explicit host path |
| Database storage | Recommended | Possible |
| Development files | Less convenient | Recommended |
| Backup | Back up volume data | Back up host directory |
| Portability | Easier to manage | Depends on host paths |

Choose named volumes for database persistence.

Choose bind mounts for application files, configuration files, and uploaded media when appropriate.

## 6. Configure Persistent Storage for Fine Dine

Update the Fine Dine `docker-compose.yml` file.

Example:

```yaml
services:
  web:
    build: .
    container_name: fine-dine-web
    restart: unless-stopped
    volumes:
      - media_data:/app/media
      - static_data:/app/staticfiles
    depends_on:
      - db

  db:
    image: postgres:16
    container_name: fine-dine-db
    restart: unless-stopped
    environment:
      POSTGRES_DB: finedine
      POSTGRES_USER: finedine
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
  media_data:
  static_data:
```

Adjust the container paths to match the actual Django application configuration.

## 7. Inspect Container Volume Mounts

Identify the volumes attached to a container.

```bash
docker inspect fine-dine-db
```

Display only the mount information:

```bash
docker inspect fine-dine-db \
  --format '{{json .Mounts}}'
```

Verify that PostgreSQL uses the expected persistent volume.

## 8. Back Up Docker Volumes

Back up the PostgreSQL volume before performing major changes.

For PostgreSQL, prefer a database-level backup using `pg_dump`.

Example:

```bash
docker exec fine-dine-db \
  pg_dump -U finedine finedine \
  > finedine-backup.sql
```

Create a backup directory:

```bash
mkdir -p ~/homelab/backups/fine-dine
```

Store the backup:

```bash
docker exec fine-dine-db \
  pg_dump -U finedine finedine \
  > ~/homelab/backups/fine-dine/finedine-$(date +%F).sql
```

Verify the backup:

```bash
ls -lh ~/homelab/backups/fine-dine/
```

Keep backups outside the container and preferably on separate storage.

## 9. Restore a PostgreSQL Backup

Select the backup file you want to restore.

Stop application writes before restoring the database.

Restore the SQL backup:

```bash
cat finedine-backup.sql | \
docker exec -i fine-dine-db \
psql -U finedine -d finedine
```

Verify the restored database:

```bash
docker exec -it fine-dine-db \
psql -U finedine -d finedine
```

Run SQL queries to verify the restored tables and records.

## 10. Understand Volume Persistence

Perform the following test in a non-production environment.

Start the application:

```bash
docker compose up -d
```

Check the database volume:

```bash
docker volume ls
```

Remove the database container without removing its volume:

```bash
docker compose stop db
docker compose rm -f db
```

Recreate the database container:

```bash
docker compose up -d db
```

Verify that the database data remains available.

Never use destructive volume removal commands when you need to preserve database data.

## 11. Understand Docker Volume Cleanup

Identify unused volumes:

```bash
docker volume ls
```

Inspect individual volumes before deleting them:

```bash
docker volume inspect postgres_data
```

Remove a specific unused volume only after verifying its contents and backup status:

```bash
docker volume rm postgres_data
```

Remove all unused volumes only after reviewing the impact:

```bash
docker volume prune
```

Avoid running the following command on a production server without understanding its consequences:

```bash
docker compose down -v
```

Understand that `-v` removes Compose-managed named volumes and attached anonymous volumes.

## 12. Follow Volume Management Best Practices

- Use named volumes for PostgreSQL and Redis data.
- Use persistent storage for uploaded Django media.
- Keep database backups outside Docker containers.
- Automate regular backups.
- Test database restoration periodically.
- Monitor available disk space.
- Avoid deleting volumes during routine deployments.
- Document volume ownership and purpose.
- Protect backup files with appropriate permissions.
- Store an additional backup outside the homelab server.

## 13. Practice Exercises

Complete these exercises to understand Docker persistence.

1. Create a named Docker volume.
2. Inspect the volume configuration.
3. Attach the volume to a test container.
4. Write a file into the mounted volume.
5. Remove and recreate the container.
6. Verify that the file still exists.
7. Configure PostgreSQL with a named volume.
8. Create a PostgreSQL backup.
9. Restore the database from the backup.
10. Verify that the restored data matches the original data.

## 14. Learning Outcome

After completing this section, you should be able to:

- Explain why Docker containers need persistent storage.
- Create and manage named volumes.
- Configure bind mounts.
- Persist PostgreSQL database files.
- Persist Django uploaded media.
- Back up and restore database data.
- Inspect container volume mounts.
- Clean up unused volumes safely.
- Protect application data during deployments.
