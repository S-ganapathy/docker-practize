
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

## 6. Access Windows Files and Keep App Data in WSL

The `filebrowser-quantum` example lets File Browser access a selected Windows
folder while storing its internal data in a separate WSL directory. Docker
bind mounts connect host paths to paths inside a container.

In WSL, Windows drives are normally available under `/mnt`. For example:

| Purpose | Host path (WSL) | Windows location | Container path |
|---|---|---|---|
| Files managed through File Browser | `/mnt/d/BrowseFileStorage` | `D:\BrowseFileStorage` | `/folder` |
| File Browser internal data | `/home/ubuntu/storage-data/filebrowser-quantum/data` | WSL filesystem, outside the Git checkout | `/home/filebrowser/data` |
| File Browser configuration | `~/homelab/docker-practize/filebrowser-quantum/config.yaml` | In the Git checkout | `/home/filebrowser/data/config.yaml` (read-only) |

The relevant Compose configuration is:

```yaml
services:
  filebrowser:
    volumes:
      - /mnt/d/BrowseFileStorage:/folder
      - ~/storage-data/filebrowser-quantum/data:/home/filebrowser/data
      - ./config.yaml:/home/filebrowser/data/config.yaml:ro
```

Understand these mounts:

- The first is a **bind mount** of a Windows directory, as seen from WSL. File
  Browser reads and writes the Windows files through `/folder`.
- The second is a bind mount of a WSL-native directory. It keeps internal app
  data out of the Git repository and survives container replacement.
- The third shares the tracked `config.yaml` with the container read-only.
  Configuration is therefore in Git; the separate data directory does not
  move the configuration file.
- These are bind mounts, not Docker-managed named volumes. The host paths
  determine where their data lives.

Create `D:\BrowseFileStorage` in Windows before starting the service and verify
that it appears in WSL as `/mnt/d/BrowseFileStorage`. Review the resolved
paths before starting:

```bash
cd ~/homelab/docker-practize/filebrowser-quantum
docker compose config
```

Compose resolves `~/storage-data/...` to the WSL user's home directory. For
this deployment, it resolves to `/home/ubuntu/storage-data/filebrowser-quantum/data`,
separate from `~/homelab/docker-practize`.

The File Browser container can modify files in its mounted Windows folder.
Only mount folders you are comfortable managing through the web app. The
Compose configuration also binds the local web port to `127.0.0.1:8085`, but
the Cloudflare Quick Tunnel makes the app reachable from the public internet.
Use a strong unique File Browser password, keep sign-up disabled, and do not
treat a random tunnel URL as access control. Quick Tunnels are temporary and
not intended to provide a production uptime guarantee.

Back up the Windows folder and the WSL app-data directory separately. Deleting
or replacing a container does not erase either bind-mounted host directory.
Never delete the WSL data directory unless you intend to reset the app's
internal state.

Run Compose from any WSL working directory by supplying the Compose file path:

```bash
docker compose -f ~/homelab/docker-practize/filebrowser-quantum/docker-compose.yml up -d
```

This starts File Browser and its Cloudflare tunnel. To start only the local
File Browser service, omit the tunnel service:

```bash
docker compose -f ~/homelab/docker-practize/filebrowser-quantum/docker-compose.yml up -d filebrowser
```

Compose resolves relative paths such as `./config.yaml` from the directory
containing the Compose file, even when the command is run elsewhere. See the
[File Browser guide](../filebrowser-quantum/README.md) for status, logs,
pull/update, tunnel-only, and shutdown commands.

## 7. Configure Persistent Storage for Fine Dine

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

## 8. Inspect Container Volume Mounts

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

## 9. Back Up Docker Volumes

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

## 10. Restore a PostgreSQL Backup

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

## 11. Understand Volume Persistence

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

## 12. Understand Docker Volume Cleanup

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

## 13. Follow Volume Management Best Practices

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

## 14. Practice Exercises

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

## 15. Learning Outcome

After completing this section, you should be able to:

- Explain why Docker containers need persistent storage.
- Create and manage named volumes.
- Configure bind mounts.
- Explain the difference between a Windows-folder bind mount and WSL app-data storage.
- Persist PostgreSQL database files.
- Persist Django uploaded media.
- Back up and restore database data.
- Inspect container volume mounts.
- Clean up unused volumes safely.
- Protect application data during deployments.
