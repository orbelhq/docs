# File uploads

## Introduction

An endpoint that receives files, such as a photo or a document, declares them in its params like any other
field. The client sends the body as `multipart/form-data`, and the other fields of the form are validated the same
way.

## Validating files

A file is a property of type `UploadedFileInterface`, with its largest size in KB:

```php
use Orbel\Validation\Image;
use Orbel\Validation\Max;
use Orbel\Validation\Params;
use Psr\Http\Message\UploadedFileInterface;

final class CreatePhotoParams extends Params
{
    #[Image, Max(2048)]
    public UploadedFileInterface $photo;

    #[Max(80)]
    public string $caption = '';
}
```

The `Image` rule takes a JPEG, PNG, GIF or WebP image. It reads the real type of the content, not the type that the client
claims. Leave it out to take any file.

> [!NOTE]
> PHP has limits of its own for a form, `upload_max_filesize` and `post_max_size` of `php.ini`: raise them to take larger
> files. The server of the `Dockerfile` also refuses a body larger than `REQUEST_BODY_MAX`, 1 MiB by default, see
> [Going to production](./docker#going-to-production). A form that is too large answers `413`.

## Storing files

The service asks for `Orbel\Filesystem\Uploads` in its constructor. Its `store` method keeps the file in a folder of
`storage/uploads`, and gives the path to save in the model:

```php
final readonly class PhotoService
{
    public function __construct(private Entities $entities, private Uploads $uploads) {}

    public function create(CreatePhotoParams $params): Photo
    {
        $path = $this->uploads->store($params->photo, 'photos');

        return $this->entities->transaction(
            function (EntityManagerInterface $store) use ($path, $params): Photo {
                $photo = $this->entities->fill(new Photo(), ['path' => $path, 'caption' => $params->caption]);
                $store->persist($photo);

                return $photo;
            },
        );
    }
}
```

The controller answers it like any other creation:

```json
{"data": {"id": 1, "path": "uploads/photos/9f2c1ab3e4d5f6079f2c1ab3e4d5f607.png", "caption": "Sunset"}}
```

The `UPLOAD_PATH` key of `.env` moves the folder of the uploads.

### File names

The name the client sent is never used, so a file cannot land outside its folder. A file keeps its extension only
when it is a known document, image, media or archive type, and an image takes the extension of its content. An
extension a server could run or a browser could execute, such as `.php`, `.html`, `.svg` or `.js`, is dropped.

### Serving a file

The uploads are stored outside `public/`, with the file mode `0600`, so nobody reads one by its address. Serve a file
through a controller, which decides who may read it, and never include it. `locate` gives the place of a stored path on
the disk, and `null` for a path that `store` did not give, so no text of a client reaches another file:

```php
$file = $this->uploads->locate($photo->path);
```

Send a file that is not an image with `Content-Disposition: attachment`.

### Deleting a file

A row that is deleted leaves its file. `delete` removes the file of a stored path, and tells whether there was one:

```php
$this->uploads->delete($photo->path);
```

## In the API documentation

The [OpenAPI](./openapi) document describes the form with binary fields, and the `/docs` page sends files.
