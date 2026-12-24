# Blog post pictures: the house style

Every blog post picture (the featured image, also the link-preview picture) uses one fixed look, set by the
owner on 24/12/2026 from the first posts (Colmobil, Formali, Customer Overview, Madanes):

- **A soft 3D render**: matte, rounded, simplified objects in a premium minimal illustration style.
- **The palette**: indigo-navy `#1A1440`, lavender `#AFA3FF` and white, with small gold accents `#DEA73A`.
- **The background**: the site's lilac gradient, from almost white at the top left through `#EEEBFF` to
  `#D9D2FF`, with a faint cream glow at the bottom left.
- **The layout**: objects in the right half; the Novidea logo on the left half (440 px wide, 150 px from the
  left edge, vertically centred).
- **The card**: 1600 × 840 px JPEG.

Keep this look for new posts. Change the style only with the owner's approval, in both this file and
`scripts/blog-image.mjs`.

## Make one

```sh
node scripts/blog-image.mjs --subject "<what is in the picture>" --out <folder>/<post-slug>.jpg
```

The script adds the fixed style text around the subject, renders it with the `gemini-api` CLI (16:9, 2K, JPEG)
and builds the card with the logo. The raw render is kept next to the card as `<post-slug>-render.jpg`. To
build a card from a render you already have, use `--bg <render.jpg>` instead of `--subject`; no AI call is made.

Each render costs a few US cents. Look at the result before uploading; a second try is often needed.

## Writing the subject

Describe the objects only; the script supplies the style, colours and layout. Name 2–4 simple objects that
suggest the story. Examples that worked:

| Post | Subject |
|---|---|
| Madanes | a stylized modern office building block next to a large shield with a gold check mark, surrounded by a few floating rounded document cards and a simple folder, suggesting business insurance and claims handled in one connected platform |
| Formali | a tablet lying at a slight angle showing an abstract digital form made of simple grey lines and boxes, with a stylus finishing a signature line, and two small floating rounded cards linked by a thin curved line with arrows in both directions, suggesting two systems syncing data |
| Customer Overview | a floating dashboard screen made of abstract rounded panels: a small donut chart, a simple bar chart, a family of three simple person icons, and a shield icon with a gold check mark, with one panel softly highlighted to suggest a coverage gap |

Rules:

- **No real brands.** No logos, no recognisable products. A customer's logo needs their written permission.
- **Cars look like a make.** A realistic car came out looking like a Mazda CX-5, then a Tesla Model Y. Ask for a
  stylized, toy-like "clay" car with simplified generic forms.
- **No text or faces.** No readable text or numbers (the model garbles them). No real people's faces; a
  person's photo comes from Novidea marketing.

## Upload

In wp-admin: Media → Add new, then set it as the post's featured image. Alt text in Hebrew describes the
scene, for example "איור: בניין משרדים ומגן עם סימן וי, לצד מסמכים ותיקייה". Log the upload in
`docs/content-log.md`.

The logo on the card uses the logo colours (mark `#F5C12F`, wordmark `#181340`, since 24/12/2026). If the logo
changes again, update `logo-shapes.svg`, the `--color-logo-*` tokens and the colours in the script together.
