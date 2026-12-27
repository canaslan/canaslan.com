---
title: Example post
description: A placeholder that shows how a post looks. It is a draft, so it never appears on the live site.
date: 2026-12-21
kind: essay
tags: [design-systems, process]
draft: true
image: ../../assets/social-card-x2.png
imageAlt: The Can Aslan social card
---

This is a draft example. Copy this file, rename it (the file name becomes the web address), change the details at the top, and write below them in Markdown. Delete `draft: true` when the post is ready to publish.

## A section heading

Paragraphs, **bold**, *italic*, [links](/work/), lists and quotes all work:

- A list item
- Another item

> A quote, set apart from the text.

Use `kind: note` at the top for a short note instead of an essay.

Add categories with `tags:`, written in lowercase with hyphens, like `tags: [design-systems, process]`. They show as hashtags, and each one gets its own page listing its posts.

To add a featured image, put the image file next to the post (or in `src/assets/`) and set `image:` to its path and `imageAlt:` to a short description. It shows in the blog list, at the top of the post, and when the post is shared. If the same image is also in the text, it isn't repeated at the top. Leave both out for a post without an image.

To caption an image inside the text, write the caption in *italics* as its own paragraph, straight below the image.

## Footnotes and references

Add a reference with a standard Markdown footnote: a marker in the text, and the note itself anywhere below it.[^1] On a computer the note sits in the right margin, next to the line that cites it. On a phone, tapping the number opens it.

A note can hold a [link](/work/), *italics* or a whole sentence.[^second] Numbers follow the order in the text, so the names inside the brackets can be anything.

[^1]: A reference, like Michael Polanyi, [The Tacit Dimension](https://press.uchicago.edu/ucp/books/book/chicago/T/bo6035368.html) (1966)
[^second]: An aside that would interrupt the sentence if it sat in the main text.

### Two notes close together

When two notes are cited on the same line,[^a] the second one moves down[^b] so they never overlap.

[^a]: The first of two neighbouring notes, long enough to run over a few lines in the margin.
[^b]: The second one starts below it.

## The outline

Every `##` and `###` heading appears in the outline on the right, and a dot marks the section being read. It shows once a post has at least two headings.

This section is filler, so the page is long enough to scroll. Scroll slowly and watch the outline: when a note reaches the same spot, the outline fades out, and it returns once the note has passed.

## A last section

The outline marks the last section when the page reaches its end, even if the heading never gets to the top of the window.
