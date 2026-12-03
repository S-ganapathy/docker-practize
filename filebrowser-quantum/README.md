# File Browser: Windows files with WSL app data

This Compose project runs the prebuilt
[`ghcr.io/gtsteffaniak/filebrowser:stable`](https://github.com/gtsteffaniak/filebrowser)
image. It does not build an image from this repository. The container gives
File Browser access to one Windows folder and stores its internal data in a
separate WSL directory outside the Git checkout.

## Where the files live

The current `docker-compose.yml` mounts:

| Purpose | Host path | Container path | What it means |
|---|---|---|---|
| User files | `/mnt/d/BrowseFileStorage` in WSL (`D:\BrowseFileStorage` in Windows) | `/folder` | The files you browse and manage. |
| Internal app data | `~/storage-data/filebrowser-quantum/data` in WSL | `/home/filebrowser/data` | App state kept outside the Git repository and across container replacements. |
| Configuration | `./config.yaml` in this repository | `/home/filebrowser/data/config.yaml` | Shared read-only, so container changes cannot edit the checked-in config. |

The first two entries are **bind mounts**: explicit directories on the host are
connected to directories in the container. They are not Docker-managed named
volumes. The internal-data path resolves to
`/home/ubuntu/storage-data/filebrowser-quantum/data` in the current WSL setup.

Create `D:\BrowseFileStorage` in Windows before launching. WSL normally exposes
the D: drive under `/mnt/d`, so the same folder should appear as
`/mnt/d/BrowseFileStorage`.

## Run commands from any directory

You do not need to `cd` into this project. Passing the Compose file with
`-f` tells Docker Compose which project definition to use. Run the following
commands in WSL from any current directory.

### Start the complete stack, including the tunnel

```bash
docker compose -f ~/homelab/docker-practize/filebrowser-quantum/docker-compose.yml up -d
```

This starts both services: File Browser and Cloudflare Tunnel. Compose pulls
the published images automatically if they are not already available locally.
To explicitly download or update the images first:

```bash
docker compose -f ~/homelab/docker-practize/filebrowser-quantum/docker-compose.yml pull
docker compose -f ~/homelab/docker-practize/filebrowser-quantum/docker-compose.yml up -d
```

### Start only File Browser, without the tunnel

```bash
docker compose -f ~/homelab/docker-practize/filebrowser-quantum/docker-compose.yml up -d filebrowser
```

This keeps the service available locally at <http://localhost:8085>, but does
not start Cloudflare. This is useful while learning or when the public URL is
not needed.

### Start the tunnel service

```bash
docker compose -f ~/homelab/docker-practize/filebrowser-quantum/docker-compose.yml up -d cloudflared
```

Compose also starts File Browser because the tunnel service depends on it. The
tunnel log prints a temporary public URL:

```bash
docker compose -f ~/homelab/docker-practize/filebrowser-quantum/docker-compose.yml logs -f cloudflared
```

Press Ctrl+C to stop following the logs; this does not stop the containers.
The current Compose file uses `restart: "no"`, so Docker does not automatically
restart these containers after a host or Docker Engine restart.

### Check status or logs

```bash
docker compose -f ~/homelab/docker-practize/filebrowser-quantum/docker-compose.yml ps
docker compose -f ~/homelab/docker-practize/filebrowser-quantum/docker-compose.yml logs -f filebrowser
docker compose -f ~/homelab/docker-practize/filebrowser-quantum/docker-compose.yml logs -f
```

`ps` lists this project's services. The last command follows logs from all
services. In Compose, `filebrowser` and `cloudflared` are service names; they
are not image names or container IDs.

### Stop one service or the whole project

Stop only Cloudflare while leaving local File Browser running:

```bash
docker compose -f ~/homelab/docker-practize/filebrowser-quantum/docker-compose.yml stop cloudflared
```

Stop both containers and remove this project's containers and network:

```bash
docker compose -f ~/homelab/docker-practize/filebrowser-quantum/docker-compose.yml down
```

`down` does not delete the two bind-mounted host directories or the downloaded
images. Start both again with `up -d`; `docker compose start` only starts
containers that already exist.

The explicit `-f` option also makes relative paths inside the Compose file,
such as `./config.yaml`, resolve relative to the directory containing
`docker-compose.yml`, not the directory where you run the command. You can
check the resolved paths from anywhere with:

```bash
docker compose -f ~/homelab/docker-practize/filebrowser-quantum/docker-compose.yml config
```

## Security and data safety

The local port is bound to `127.0.0.1`, which prevents other machines on the
LAN from connecting directly to that port. However, the Cloudflare Quick
Tunnel makes the service reachable over the internet. The current
`config.yaml` enables password authentication, requires at least eight
characters, and disables sign-up. Use a strong, unique password. A random
tunnel URL is not authentication.

The Windows folder is mounted read-write. Uploads, edits, renames, and deletes
through File Browser affect the original Windows files. Only share a folder
you intend to manage through this service; do not mount the whole drive or
folders containing sensitive files.

App data is separate from the Git folder, but it is still important data.
Back up `~/storage-data/filebrowser-quantum/data` and the Windows file folder
independently. Replacing containers does not remove either host directory.
Avoid deleting the WSL app-data directory unless you intend to reset the
application state.

