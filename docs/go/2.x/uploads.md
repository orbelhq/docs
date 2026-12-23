# File uploads

## Introduction

An endpoint that receives files, such as a photo or a document, declares them in its params like any other
field. The client sends the body as `multipart/form-data`, and the other fields of the form are validated the same
way.

## Validating files

A file is a field of type `*multipart.FileHeader`, with its largest size in KB:

```go
package photos

import "mime/multipart"

// CreateParams are the form that sends a photo.
type CreateParams struct {
	Photo   *multipart.FileHeader `json:"photo" validate:"required,image,max=2048"`
	Caption string                `json:"caption" validate:"max=80"`
}
```

The `image` rule takes a JPEG, PNG, GIF or WebP image. It reads the real type of the content, not the type that the
client claims. Leave it out to take any file.

> [!NOTE]
> A form stops at 10 MB. For larger files, raise the limit of the route with `MaxBody(50 << 20)`, in bytes.

## Storing files

The handler receives `app.Uploads()` in its constructor. The `Store` method keeps the file in a folder of
`storage/uploads`, and gives the path to save in the model:

```go
// Create stores the file, then the photo.
func (h *Handler) Create(r *orbel.Request, in CreateParams) (orbel.Created[Response], error) {
	path, err := h.uploads.Store(in.Photo, "photos")
	if err != nil {
		return orbel.Created[Response]{}, err
	}

	photo, err := h.service.Create(r.Context(), Photo{Path: path, Caption: in.Caption})

	return orbel.Created[Response]{Body: NewResponse(photo)}, err
}
```

The client reads it like any other creation:

```json
{"data": {"id": 1, "path": "uploads/photos/5wt4ofyysljabf2xfx7fl6ogbu.png", "caption": "Sunset"}}
```

The `UPLOAD_PATH` key of `.env` moves the folder of the uploads.

### File names

The name the client sent is never used, so a file cannot land outside its folder. A file keeps its extension only
when it is a known document, image, media or archive type, and an image takes the extension of its content. An
extension a server could run or a browser could execute, such as `.php`, `.html`, `.svg` or `.js`, is dropped.

### Serving a file

The uploads are stored with the file mode `0600`, and nobody reads one by its address. Serve a file through a [standard
handler](./routing#standard-handlers), which decides who may read it. `Locate` gives the place of a stored path on the
disk, and `false` for a text that is not written as `Store` does, so no text of a client reaches another file:

```go
// File sends the image of a photo.
func (h *Handler) File() http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		id, _ := strconv.Atoi(r.PathValue("id")) // the path takes an integer only
		photo, err := h.service.Find(r.Context(), id)

		file, isStored := h.uploads.Locate(photo.Path)
		if err != nil || !isStored {
			http.NotFound(w, r)

			return
		}

		http.ServeFile(w, r, file)
	})
}
```

The `Routes` of the domain mounts it:

```go
app.Handle("GET", "/photos/{id:int}/file", handler.File())
```

The route has no version: the file is at `GET /photos/1/file`, open to anyone. It is declared once, so a [second
version](./versioning) lists a `photos.RoutesV2` without this line: otherwise, the API does not start. Send a file that
is not an image with `Content-Disposition: attachment`.

### Deleting a file

A row that is deleted leaves its file. `Delete` removes the file of a stored path, and tells whether there was one:

```go
_, err = h.uploads.Delete(photo.Path)
```

## In the API documentation

The [OpenAPI](./openapi) document describes the form with binary fields, and the `/docs` page sends files.
