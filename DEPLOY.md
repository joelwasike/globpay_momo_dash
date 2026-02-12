# Deploying the dashboard (apms-dash.globpay.ai/dashboard/)

## Why reload shows a white screen / 404s

The app is a single-page app (SPA). If the server only returns `index.html` for `/dashboard/` but **does not serve** the built files under `/dashboard/js/`, `/dashboard/css/`, `/dashboard/images/`, the browser gets **404** for those assets and the page stays white.

**Fix:** Serve the **entire** `dist/` output under the same URL prefix (`/dashboard/`). Every file in `dist/` must be reachable at `https://apms-dash.globpay.ai/dashboard/<path>`.

---

## 1. Build

```bash
cd "momo dashboard"
npm run build
# Optional: VITE_APP_BASE_NAME=/dashboard  (production basename defaults to /dashboard)
```

## 2. Deploy the full `dist/` folder

Upload **all** contents of `dist/` so that the server can serve:

- `index.html` → `/dashboard/` and `/dashboard/index.html`
- `js/*` → `/dashboard/js/*`
- `css/*` → `/dashboard/css/*`
- `images/*` → `/dashboard/images/*`
- `fonts/*` (if any) → `/dashboard/fonts/*`

Do **not** deploy only `index.html`; the JS/CSS/image files must be in the same path tree under `/dashboard/`.

## 3. Nginx configuration

Point `/dashboard/` at the directory that contains `index.html`, `js/`, `css/`, `images/` (i.e. the contents of `dist/`). Example:

```nginx
server {
    listen 80;
    server_name apms-dash.globpay.ai;

    # Serve the whole SPA under /dashboard/
    location /dashboard/ {
        alias /var/www/apms-dash/dist/;   # path that contains index.html, js/, css/, images/
        try_files $uri $uri/ /dashboard/index.html;
    }

    # Redirect /dashboard to /dashboard/
    location = /dashboard {
        return 301 /dashboard/;
    }
}
```

- Replace `/var/www/apms-dash/dist/` with the actual path where you uploaded `dist/` contents.
- After editing nginx config: `sudo nginx -t && sudo systemctl reload nginx` (or your reload command).

## 4. Verify

- Open `https://apms-dash.globpay.ai/dashboard/` → dashboard loads.
- Open `https://apms-dash.globpay.ai/dashboard/default` → same, no white screen.
- Reload the page → still works.
- In DevTools → Network: no 404 for `*.js`, `*.css`, or `images/*`.
