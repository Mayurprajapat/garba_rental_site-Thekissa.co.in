# Blank/White Screen Troubleshooting

## Problem: Website shows blank/white screen instead of the storefront

### Step 1: Hard Refresh Browser (Most Common Fix)
Press these keys simultaneously:
- **Windows**: `Ctrl + F5`
- **Mac**: `Cmd + Shift + R`

This forces the browser to reload all assets from the server, bypassing cache.

### Step 2: Check Browser Console for Errors
1. Open Developer Tools: `F12` (Windows) or `Cmd + Option + I` (Mac)
2. Go to the **Console** tab
3. Look for any **red error messages**
4. Common errors and fixes:

#### Error: "supabase is not defined" or "supabase.auth is not available"
- **Fix**: Ensure `.env.local` has:
  ```
  VITE_SUPABASE_URL=https://lugqfwuiqkexqsvibpzp.supabase.co
  VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  ```

#### Error: "Route failed to load" or "404"
- **Fix**: Vercel rewrites are correct in `vercel.json`:
  ```json
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
  ```

#### Error: "Unexpected token" or build failure
- **Fix**: Run `npm run build` locally, then `vercel --prod`

### Step 3: Verify Vercel Deployment
1. Visit: https://vercel.com/mayurprajapats-projects/garba-rental-website
2. Check the most recent deployment status
3. Ensure it says "READY" and "Production URL: https://thekissa.co.in"

### Step 4: Clear Entire Browser Cache
1. Go to browser settings
2. Clear "cached images and files"
3. Clear "cookies and other site data"
4. Restart browser

### Step 5: Try Incognito/Private Window
- Open a new incognito window
- Visit https://thekissa.co.in
- This bypasses all local storage and cache

### Step 6: Check if Build Succeeded
Run locally:
```bash
npm run build
```
Should output: `✓ built in X.XXs` with no errors.

### Step 7: Restart Development Server
If running locally:
```bash
npm run dev
# Then stop (Ctrl+C) and run again
```

### Most Likely Causes & Fixes:

| Cause | Fix |
|--------|-----|
| **Stale browser cache** | Ctrl + F5 or clear cache |
| **Vercel CDN not updated** | Wait 2-3 minutes, or run `vercel --prod` |
| **Console JavaScript error** | Check F12 Console, fix the error |
| **Missing env variables** | Add VITE_SUPABASE_URL/KEY to .env.local |
| **Build not deployed** | Run `vercel --prod` |

### ✅ Quick Test:
After trying the above, visit:
**https://thekissa.co.in**

You should see the storefront with navigation, products, etc. If still blank, check the browser Console (F12) for red error messages and share them for further diagnosis.

### 📞 Need More Help?
If none of the above works, please:
1. Open browser Dev Tools (F12)
2. Go to **Console** tab
3. Take a screenshot of any red errors
4. Share the error messages here for immediate fixes

**The website code is correct and deployed. The issue is almost always browser-side cache or console errors.**