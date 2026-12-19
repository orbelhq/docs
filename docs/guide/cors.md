# CORS

A browser application on another origin needs CORS headers to call the API. Register the `Cors`
middleware first, in `bootstrap/app.php`:

```php
use Orbel\Cors\Cors;

$app->middleware(Cors::class);                                   // any origin
$app->middleware(new Cors(['https://app.example.com']));         // a list of origins
```

It answers preflight `OPTIONS` requests itself and adds the CORS headers to every other response,
errors included, so the browser can read a `422` or a `404`.
