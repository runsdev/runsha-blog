# runsha-blog

Personal site and portfolio for Harun — [runsha.dev](https://runsha.dev)

Built with [Hugo](https://gohugo.io) and the [Blowfish](https://blowfish.page) theme.

## Requirements

- **Hugo extended**, v0.152.2 or newer. The standard (non-extended) build will not work.
- Git, for the theme submodule.

## Getting started

The theme is a git submodule, so clone recursively:

```bash
git clone --recurse-submodules https://github.com/runsdev/runsha-blog.git
cd runsha-blog
hugo server
```

If you have already cloned without submodules:

```bash
git submodule update --init --recursive
```

## Layout

```
config/_default/     site configuration (hugo, params, menus, languages, markup)
content/             all site content
  _index.md            homepage text
  posts/               blog posts        — one leaf bundle per post
  projects/            portfolio         — one leaf bundle per project, ordered by `weight`
  resume/              resume page
  links/               every profile, live project and repository link
assets/img/          images processed by Hugo (avatar, backgrounds)
assets/css/custom.css  style overrides layered on top of the theme
static/              copied verbatim to the site root (favicons, CNAME)
archetypes/          templates for `hugo new`
themes/blowfish/     theme (git submodule — do not edit)
```

`public/` and `resources/` are build output and are intentionally not tracked.

## Adding content

```bash
hugo new content posts/my-post/index.md
hugo new content projects/my-project/index.md   # uses archetypes/projects.md
```

New content is created with `draft = true`. Drafts are excluded from production builds;
preview them locally with `hugo server -D`.

Projects are ordered on the list page by their `weight` front matter value, lowest first.

## Deployment

Pushing to `main` triggers `.github/workflows/hugo.yaml`, which builds the site and deploys it
to GitHub Pages. The custom domain is set by `static/CNAME`.

This requires **Settings → Pages → Build and deployment → Source: "GitHub Actions"**.

## Notes

- Customising the theme: add overrides to `layouts/` or `assets/css/custom.css` at the project
  root rather than editing `themes/blowfish/`, so the submodule can be updated cleanly.
- Favicons in `static/` are generated from `assets/img/avatar.png`.
