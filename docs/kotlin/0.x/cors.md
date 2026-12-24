# CORS

## Introduction

A browser page served from another origin, such as `https://app.example.com`, may only call your API when the API
answers the CORS headers. The `cors` middleware answers them for you.

## Configuring CORS

Register the middleware first, in `bootstrap/App.kt`, with the origin of your page:

```kotlin
fun createApp(config: Config): OrbelApp =
    OrbelApp(config).apply {
        use(cors("https://app.example.com"), throttle(requests = 60, window = 1.minutes))
    }
```

To allow several origins, name them one after the other:

```kotlin
cors("https://app.example.com", "https://admin.example.com")
```

`cors("*")` opens the API to every site.

The middleware answers the preflight `OPTIONS` requests itself, and adds the CORS headers to every other response, the
errors included, so the browser can read a `422` or a `404`. Only `/health`, `/ready` and `/openapi.json` have none, as
Orbel answers them before the middlewares. With a list of origins, every response names `Origin` in
`Vary`, so a shared cache never gives the answer of one origin to another.

## Credentials

A browser sends the [session cookie](./sessions#cookies-for-browsers) to another origin when the page asks for it,
`fetch(url, {credentials: 'include'})`, and the API allows it. Both must be on the same site, such as `app.example.com`
and `api.example.com`, as the cookie is `SameSite=Lax`: a page of another site uses the bearer token. Add
`credentials` to a list of origins:

```kotlin
cors("https://app.example.com", credentials = true)
```

The answers then carry `Access-Control-Allow-Credentials: true`.

> [!WARNING]
> Credentials are never allowed for `*`: the API does not start. Unsafe requests sent with the cookie still need the
> `X-CSRF-Token` header, see [Sessions](./sessions#cookies-for-browsers).
