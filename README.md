# Silica Thai website

A static site with no build step: `index.html`, `assets/css/site.css`, `assets/js/main.js`, `assets/js/products.js`.

## Preview locally

```bash
node scripts/serve.mjs
```

Then open http://localhost:5173. The server supports byte ranges, so videos seek and loop properly.

## Update products

1. Put photos (`.png`, `.jpg`) and videos (`.mov`, `.mp4`) in `products/`. Originals there are never modified.
2. Make web copies in `assets/media/`:

   ```bash
   swift scripts/prepare-media.swift
   ```

   Images become JPEGs (max 1600 px). Videos become muted H.264 MP4s at about 3 Mbps, each with a `-poster.jpg`. HEVC `.mov` files don't play in Chrome on Windows or Android, or in Firefox, so always use the converted copies.
3. Edit `assets/js/products.js`:
   - `products`: the text in each product's detail panel (summary, highlights, sizes, spec tables).
   - `gallery`: the left-to-right order of the Products section. Each item has a `size` (`'big'`, `'medium'` or `'small'`) and, for photos, a `ratio` such as `'3/4'`, `'1/1'` or `'3/2'`. Videos are always 16:9. Big pieces alternate high and low, and smaller ones tuck in above, below or beyond them. `focus` adjusts the crop, for example `'45% 60%'`. `row: 'top'` or `row: 'bottom'` pins a piece high or low. When the first item is a video, it opens the site full screen and then settles into its card.

## Deploy

Upload `index.html` and the `assets/` folder to any static host. `products/`, `scripts/` and the `.rtf` files are source material and don't need to be deployed.

## Notes

- The contact form opens the visitor's email app, addressed to `rpco99@hotmail.com`. To receive submissions without an email app, connect a form service later.
- Videos play muted and inline while on screen and pause when off screen. With "reduce motion" turned on, they show their poster frame instead.
