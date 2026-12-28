<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/orbelhq/art/main/logo/products/orbel-docs-reverse.svg">
    <img src="https://raw.githubusercontent.com/orbelhq/art/main/logo/products/orbel-docs.svg" alt="Orbel Docs" width="350">
  </picture>
</p>

<p align="center"><strong>You write the rules. Your API keeps them.</strong></p>

<p align="center">
  <a href="https://github.com/orbelhq/docs/actions/workflows/deploy.yml"><img src="https://github.com/orbelhq/docs/actions/workflows/deploy.yml/badge.svg" alt="Deploy"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License"></a>
</p>

## About the Orbel Documentation

This is the source of [orbelhq.com](https://orbelhq.com), the website of [Orbel](https://github.com/orbelhq): the
site, the documentation, the blog, and the same content in a form that AI agents can read.

> [!IMPORTANT]
> Orbel is under active development: the guides will arrive with its first official version. Until then, the site
> presents Orbel and holds the blog.

## Running the Site

You need [Node.js](https://nodejs.org). The site is made with [VitePress](https://vitepress.dev), which turns Markdown
files into pages.

```bash
npm install
npm run dev
```

Open http://localhost:5173: the page follows each change that you save.

## Finding Your Way

| To change | Go to |
| --- | --- |
| A blog post | `docs/blog/` |
| A page of a guide | `docs/<language>/<version>/`, once the guides are there |
| A page of the site | `docs/.vitepress/theme/components/`, such as `HomePage.vue` |
| The menu of the site | `docs/.vitepress/theme/menu.ts` |
| Where "Write to us" leads | `docs/.vitepress/theme/contact.ts` |
| The sidebar of the guides | `docs/.vitepress/config.mts` |
| The colors and the fonts | `docs/.vitepress/theme/style.css` |

The [writing guide](WRITING.md) explains how to write a page or a blog post, and what the site makes by itself.

## Contributing

Thank you for considering contributing to Orbel! A typo or an unclear sentence is a good first change. The
[contribution guide](https://github.com/orbelhq/.github/blob/main/CONTRIBUTING.md) explains how to
send it.

## Code of Conduct

To keep the Orbel community welcoming to all, please read and respect the
[Code of Conduct](https://github.com/orbelhq/.github/blob/main/CODE_OF_CONDUCT.md).

## Security Vulnerabilities

Please do not open a public issue for a security problem: follow the
[security policy](https://github.com/orbelhq/php-framework/security/policy).

## License

Orbel is open source software licensed under the [MIT license](LICENSE).
