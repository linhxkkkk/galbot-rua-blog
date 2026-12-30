# Galbot-RUA: Staged Code Execution for Serial & Streaming Robot-Use Agents

Static project page and technical blog for **Galbot-RUA** (*Galbot Large Model Department*).

## Structure

- `index.html`, `styles.css`, `app.js`, `data.js`, `native-figs.js`, `favicon.ico` — self-contained static site (no build step required).
- `media/` — all videos, posters, native figure frames, JSON traces, brand mark, and social-preview image referenced by the page.
- `.nojekyll` — disables Jekyll processing on GitHub Pages so all static assets are served directly.

## Local Preview

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/` in a browser.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository (`main` branch).
2. Open **Settings → Pages → Build and deployment**.
3. Set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
4. *(Optional)* Once your public URL is live, update the `og:image` and `twitter:image` meta tags in `index.html` to absolute URLs for optimal social-card previews.
