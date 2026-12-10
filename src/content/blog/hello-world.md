---
title: "Hello, world"
description: "A draft to show how posts look. Delete it or set draft to false."
date: 2026-12-11
tags: ["meta"]
draft: true
---

This is a draft post, so it only shows up while you run `npm run dev`.

## How posts work

Every markdown file in `src/content/blog` is a post. The file name becomes the URL, so this one lives at `/blog/hello-world`.

```ts
const post = { title: "Hello, world", draft: true };
```

- write in markdown
- push to publish
- set `draft: false` when it is ready
