# File uploads

A route takes a file when its input has a `*multipart.FileHeader` field:

```go
type AvatarParams struct {
	Avatar *multipart.FileHeader `json:"avatar" validate:"required,image,max=2048"`
}
```

That route reads `multipart/form-data`, up to 10 MB; any other route answers `415` to a form. `max` is the size
in KB, and `image` checks the content, not the name.

## Store the file

```go
func (h *Handler) Upload(r *orbel.Request, params users.AvatarParams) (Response, error) {
	path, err := h.upload(params.Avatar, "avatars")
	if err != nil {
		return Response{}, err
	}

	user, err := h.service.SetAvatar(r.Context(), r.ID(), path)

	return NewResponse(user), err
}
```

`h.upload` is `app.Upload`, given to the constructor of the handler. It keeps the file under a random name in
`storage/uploads/avatars`, with mode `0600`, and returns its path, such as
`uploads/avatars/9f2c1ab3e4d5f607.png`, to save in the model.

The file keeps an extension only when its content or a safe name tells its type: a document, an image, a media
or an archive, never a script or a page. Serve it through a handler, never from a public folder.
