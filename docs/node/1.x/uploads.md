# File uploads

## Introduction

An endpoint that receives files, such as a photo or a document, declares them in its params like any other
field. The client sends the body as `multipart/form-data`, and the other fields of the form are validated the same
way.

## Validating files

A file is a field `z.file()`, with its types and its largest size in bytes:

```ts
import { z } from 'zod';

/** The form that sends a photo. */
export const CreatePhotoParams = z.object({
  photo: z.file().mime(['image/jpeg', 'image/png']).max(2 << 20), // 2 MiB
  caption: z.string().max(80).default(''),
});
```

The route takes it as its `body`, and reads a form because the schema has a file. `mime` compares the real type of the
content, not the type that the client claims. Leave it out to take any file.

> [!NOTE]
> A form stops at 10 MB. For larger files, raise the limit of the route with `maxBody(50 << 20)`, in bytes.

## Storing files

The service receives `app.uploads` in its constructor. The `store` method keeps the file in a folder of
`storage/uploads`, and gives the path to save in the model:

```ts
/** Stores the file, then the photo. */
async create({ photo, caption }: CreatePhotoParams): Promise<Photo> {
  return this.#table.create({ path: await this.#uploads.store(photo, 'photos'), caption });
}
```

The client reads it like any other creation:

```json
{"data": {"id": 1, "path": "uploads/photos/c747a027-9d38-450e-ad72-bdcea36b6003.png", "caption": "Sunset"}}
```

The `UPLOAD_PATH` key of `.env` moves the folder of the uploads.

### File names

The name the client sent is never used, so a file cannot land outside its folder. A file keeps its extension only
when it is a known document, image, media or archive type, and an image takes the extension of its content. An
extension a server could run or a browser could execute, such as `.php`, `.html`, `.svg` or `.js`, is dropped.

### Serving a file

Nobody reads an upload by its address. Serve a file through a route of yours, which decides who may read it. `locate`
gives the place of a stored path on the disk, and `undefined` for a text that is not written as `store` does, so no text
of a client reaches another file:

```ts
/** Where the file of a photo is on the disk. */
async fileOf(id: number): Promise<string | undefined> {
  const { path } = await this.#table.find(id);

  return this.#uploads.locate(path);
}
```

The controller sends it as a standard `Response`:

```ts
import { openAsBlob } from 'node:fs';

/** Sends the image of a photo. */
readonly file = async ({ params }: Context<{ params: ById }>): Promise<Response> => {
  const file = await this.#service.fileOf(params.id);

  if (file === undefined) {
    throw new Problem(404, 'This photo has no file.');
  }

  const type = file.endsWith('.png') ? 'image/png' : 'image/jpeg';

  return new Response(await openAsBlob(file), { headers: { 'Content-Type': type } });
};
```

The route has no schema of an answer:

```ts
route.get('/photos/{id:int}/file').summary('Download a photo').handle(photos.file),
```

`openAsBlob` reads the file while it is sent, so a large one takes no memory. Send a file that is not an image with
`Content-Disposition: attachment`.

### Deleting a file

A row that is deleted leaves its file. `delete` removes the file of a stored path, and tells whether there was one:

```ts
await this.#table.delete(id);
await this.#uploads.delete(path);
```

## In the API documentation

The [OpenAPI](./openapi) document describes the form with binary fields, and the `/docs` page sends files.
