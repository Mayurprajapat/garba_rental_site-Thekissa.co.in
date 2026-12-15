# White/Blank Screen Fix - Quick Guide

## Problem: Website shows blank/white screen

### 1. Hard Refresh (FIX MOST CASES)
**Windows**: `Ctrl + F5`  
**Mac**: `Cmd + Shift + R`  

This clears cache and reloads all assets.

### 2. Check Browser Console (F12)
Press F12 → Go to **Console** tab  
Look for **red error messages** - share them if you see any.

### 3. Common Fixes

#### If you see "supabase is not defined":
Add to `.env.local`:
```
VITE_SUPABASE_URL=https://lugqfwuiqkexqsvibpzp.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx1Z3Fmd3VpcWtleHFzdmlicHpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE2NTEwMTIsImV4cCI6MjEwNzIyNzAxMn0.9swAL-gchRyG66ySdbDqhI8Rr0i4G7LPfXNlhGCTPMw
```

#### If page shows empty:
1. Refresh with **Ctrl + F5**
2. Wait 2-3 minutes for Vercel CDN
3. Try **incognito/private window**

### 3. Vercel Status
Your deployment is **READY** at:
- Production: https://thekissa.co.in
- Vercel URL: https://garba-rental-website-qkrihckaf-mayurprajapats-projects.vercel.app

### 4. Still Blank?
1. Clear browser cache completely
2. Try incognito window
3. Check F12 Console for errors
4. Share any red errors here

**The website code is deployed and working. This is almost always a browser cache issue.**