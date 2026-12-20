# File uploads

A route that takes files declares them in its rules, like any field. The client sends the body as
`multipart/form-data`; the other fields of the form are validated the same way.

```php
$router->post('/avatars', [AvatarController::class, 'store'])
    ->rules([
        'photo' => 'required|image|max:2048',
        'caption' => 'string|max:80',
    ]);
```

| Rule | Passes when the field |
| --- | --- |
| `file` | Is an uploaded file |
| `image` | Is a JPEG, PNG, GIF or WebP image, read from its content |
| `max:n`, `min:n` | Weighs at most / at least `n` KB |

## Storing a file

`$input->file('photo')` returns the uploaded file. `Storage::upload()` moves it under
`storage/uploads/{folder}` with a random name and returns its path:

```php
public function store(Input $input, Storage $storage): array
{
    $photo = $input->file('photo');
    $path = $storage->upload($photo, 'avatars');

    return ['path' => $path];
}
```

```json
{"data": {"path": "uploads/avatars/9f2c1ab3e4d5f607.png"}}
```

The name the client sent is never used, so a file cannot land outside its folder. An extension a
server could run or a browser execute (`.php`, `.html`, `.svg`, `.js`...) is dropped, and `image`
reads the real type of the content, not the one the client claims. Keep the path in a model to
find the file again.

[OpenAPI](./openapi) describes the form with binary fields, and the `/docs` page sends files.
