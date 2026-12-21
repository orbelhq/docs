# File uploads

## Introduction

An endpoint that receives files, such as an avatar or a document, declares them in its rules like any other
field. The client sends the body as `multipart/form-data`, and the other fields of the form are validated the same
way.

## Validating files

Give a file field the `file` or `image` rule, and its size bounds in KB:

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
| `max:n`, `min:n` | Weighs at most or at least `n` KB |

The `image` rule reads the real type of the content, not the type the client claims.

## Storing files

The `file` method of the input returns the uploaded file. `Storage::upload` moves it under
`storage/uploads/{folder}`, with a random name, and returns its path:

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

Keep the path in a model to find the file again.

### File names

The name the client sent is never used, so a file cannot land outside its folder. A file keeps its extension only
when it is a known document, image, media or archive type, and an image takes the extension of its content. An
extension a server could run or a browser could execute, such as `.php`, `.html`, `.svg` or `.js`, is dropped.

## In the API documentation

The [OpenAPI](./openapi) document describes the form with binary fields, and the `/docs` page sends files.
