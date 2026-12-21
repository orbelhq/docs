# Docker

Every project has a `Dockerfile` and a `compose.yaml`:

```bash
orbel up      # builds the image and starts the API on http://localhost:8000
orbel logs    # follows its logs
orbel down    # stops and removes it
```

They run `docker compose` for you. The image builds a static binary with Go 1.26.12, then copies it to a
distroless image that runs as a non-root user. Both images are pinned by digest, and Dependabot moves the pins
forward.

The container listens on `0.0.0.0:8000`, published on `127.0.0.1` of your computer only. `storage/` is a volume,
so the JSON tables, the cache and the uploads survive a restart. `.env` gives the settings.

## Without Docker

```bash
go build -o api ./cmd/api
./api
```

`cmd/api` reads `.env`, serves the API and stops on an interrupt or a `SIGTERM` after the requests in flight.
