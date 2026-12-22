# File uploads

## Introduction

An endpoint that receives files, such as an avatar or a document, declares them in its input like any other field.
The client sends the body as `multipart/form-data`, and Orbel validates the file before your handler runs.

## Validating files

A route takes a file when its input has a `*multipart.FileHeader` field:

```go
type AvatarParams struct {
	Avatar *multipart.FileHeader `json:"avatar" validate:"required,image,max=2048"`
}
```

That route reads `multipart/form-data`, up to 10 MB, and any other route answers `415` to a form. The `max` rule
is the size in KB, and `image` checks the content of the file, not its name.

## Storing files

`app.Upload` keeps a file under a random name in a folder of `storage/uploads`, and returns its path. Give it to the
constructor of the handler, then call it with the folder:

```go
func (h *Handler) Upload(r *orbel.Request, params application.AvatarParams) (Response, error) {
	path, err := h.upload(params.Avatar, "avatars")
	if err != nil {
		return Response{}, err
	}

	user, err := h.service.SetAvatar(r.Context(), r.ID(), path)

	return NewResponse(user), err
}
```

The file is stored with the mode `0600`, and the path, such as `uploads/avatars/9f2c1ab3e4d5f607.png`, is saved in
the model to find the file again.

### File names

A file keeps an extension only when its content or a safe name tells its type: a document, an image, a media or an
archive, never a script or a page.

> [!WARNING]
> Serve an upload through a handler, never from a public folder.
