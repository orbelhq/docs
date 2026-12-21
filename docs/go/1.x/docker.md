# Docker

## Introduction

Every Orbel project has a `Dockerfile` and a `compose.yaml`, so you can run the API in a container the way it will
run in production. The image builds a static binary with Go 1.26.12, then copies it to a distroless image that runs
as a non-root user. Both images are pinned by digest, and Dependabot moves the pins forward.

## Running the container

Three commands start, follow and stop the API. They run `docker compose` for you:

```bash
orbel up      # builds the image and starts the API on http://localhost:8000
orbel logs    # follows its logs
orbel down    # stops and removes it
```

The container listens on `0.0.0.0:8000`, published on `127.0.0.1` of your computer only. `storage/` is a volume,
so the JSON tables, the cache and the uploads survive a restart, and `.env` gives the settings.

## Running without Docker

To run the binary yourself, build it from `cmd/api`:

```bash
go build -o api ./cmd/api
./api
```

`cmd/api` reads `.env` and serves the API. On an interrupt or a `SIGTERM`, it finishes the requests in flight, then
stops.
