# File uploads

## Introduction

An endpoint that receives files, such as a photo or a document, declares them in its params like any other
field. The client sends the body as `multipart/form-data`, and the other fields of the form are validated the same
way.

## Validating files

A file is a field of type `Image` or `Upload`, in a struct that the handler takes with `Form`:

```rust
use orbel::Image;
use schemars::JsonSchema;
use serde::Deserialize;

/// The form that sends a photo.
#[derive(Debug, Deserialize, JsonSchema)]
pub(crate) struct CreateParams {
    pub(crate) photo: Image,
    #[schemars(length(max = 80))]
    pub(crate) caption: Option<String>,
}
```

```rust
/// Stores a photo.
pub(crate) async fn create(
    State(service): State<PhotoService>,
    Form(params): Form<CreateParams>,
) -> Result<Created<PhotoResponse>> {
    Ok(Created::new(service.create(params).await?.into()))
}
```

An `Image` is a JPEG, PNG, GIF or WebP file. Its content decides, not the type that the client claims. An `Upload` is
any file, with its `size`, and its `media_type` when the content tells it.

> [!NOTE]
> A form stops at 10 MB. For larger files, raise the limit of the route with `max_body(50 << 20)`, in bytes.
> A file waits on the disk, so a large one takes no memory.

## Storing files

The service receives `app.uploads()` in its constructor. The `store` method keeps the file in a folder of
`storage/uploads`, and gives the path to save in the model:

```rust
/// Stores the file, then the photo.
pub(crate) async fn create(&self, params: CreateParams) -> Result<Photo, StoreError> {
    let path = self.uploads.store(params.photo.0, "photos").await?;

    self.table.create(Photo { id: 0, path, caption: params.caption.unwrap_or_default() }).await
}
```

An `Image` holds its `Upload` in `.0`.

The client reads it like any other creation:

```json
{"data": {"id": 1, "path": "uploads/photos/5f0c…91be.png", "caption": "Sunset"}}
```

The `UPLOAD_PATH` key of `.env` moves the folder of the uploads.

### File names

The name the client sent is never used, so a file cannot land outside its folder. A file keeps its extension only
when it is a known document, image, media or archive type, and an image takes the extension of its content. An
extension a server could run or a browser could execute, such as `.php`, `.html`, `.svg` or `.js`, is dropped.

### Serving a file

Nobody reads an upload by its address. Serve a file through a route of yours, which decides who may read it. `locate`
gives the place of a stored path on the disk, and `None` for a text that is not written as `store` does, so no text of a
client reaches another file:

```rust
/// Where the file of a photo is on the disk.
pub(crate) async fn file_of(&self, id: i64) -> Result<Option<PathBuf>, StoreError> {
    Ok(self.uploads.locate(&self.table.find(id).await?.path))
}
```

The handler sends it with the `ServeFile` of tower-http, which you add with `cargo add tower-http --features fs`:

```rust
use orbel::axum::extract::Request;
use orbel::axum::response::{IntoResponse, Response};
use tower_http::services::ServeFile;

/// Sends the image of a photo.
pub(crate) async fn file(
    State(service): State<PhotoService>,
    Path(id): Path<i64>,
    request: Request,
) -> Result<Response> {
    let file = service.file_of(id).await?;
    let file = file.ok_or_else(|| Problem::new(StatusCode::NOT_FOUND, "This photo has no file."))?;

    Ok(ServeFile::new(file).try_call(request).await?.into_response())
}
```

The route is like any other:

```rust
get("/photos/{id}/file", handlers::file).summary("Download a photo"),
```

Send a file that is not an image with the header `Content-Disposition: attachment`.

### Deleting a file

A row that is deleted leaves its file. `delete` removes the file of a stored path, and tells whether there was one:

```rust
self.table.delete(id, Check::default()).await?;
self.uploads.delete(&photo.path).await?;
```

## In the API documentation

The [OpenAPI](./openapi) document describes the form with binary fields, and the `/docs` page sends files.
