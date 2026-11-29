# Garba Rental Website - Frontend Redesign

## Project Overview
This is a modern, high‑fashion e‑commerce frontend redesign built with **Next.js 13 (App Router)**, **Tailwind CSS**, **React**, and **Zustand** for state management. The design follows a clean, minimalistic editorial look with glassmorphism, generous whitespace, and a bento‑grid product showcase.

## Features Implemented
1. **Modern UI/UX** – Clean minimalism, bold typography, generous whitespace, subtle glassmorphism, smooth hover transitions.
2. **Email and Password Login** – Customer signup, sign-in, and password recovery without SMS OTP.
3. **Buy‑Only Storefront** – No rental options; only “Buy Now” / “Add to Bag”.
4. **Swipe Navigation** – Swipe between Men’s and Women’s collections with smooth animated transitions.
5. **Smart Filters** – Interactive price range slider with preset chips and visual color swatches.
6. **Delivery Options** – 60‑Minute Express (pincode check + ETA badge) and Scheduled Delivery (date‑picker + time‑slot selector).
6. **Interactive 3D Try‑On** – Built with `<model-viewer>` showing a rotatable 360° human model; users can select tops, bottoms, outerwear.
7. **Personal Wardrobe** – Save items, group into custom outfits, and preview saved looks on the 3D model.

## Technology Stack
- **Framework:** Next.js 13 (App Router)
- **Styling:** Tailwind CSS (v3) + Headless UI
- **State Management:** Zustand (lightweight global store)
- **3D Viewer:** `<model-viewer>` (Web Component) – no extra heavy three‑js boilerplate
- **Styling Details:** Custom hook `useHover` for hover effects, responsive design, mobile‑first approach
- **Mock API:** All backend calls are mocked; placeholders indicate where real APIs should be integrated later.

## Getting Started
```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev
```

The app will be available at `http://localhost:3000`.

## Project Structure Highlights
- `app/` – Next.js 13 App Router pages and layout.
- `components/` – Reusable UI components (auth, SwipeNav, Filters, ProductCard, etc.).
- `components/hooks/` – Custom hooks (e.g., `useHover`).
- `components/context/` – Zustand stores (`WardrobeContext`, `AuthProvider`).
- `styles/` – Global CSS (`globals.css`) with Tailwind directives.

## Next Steps
- Configure Supabase Email authentication and password recovery for customer accounts.
- Integrate actual 3D model files (GLTF/GLB) for the try‑on studio.
- Implement cart/bag functionality and checkout flow.
- Add accessibility improvements and SEO optimizations.

Feel free to explore the codebase and extend the features as needed!