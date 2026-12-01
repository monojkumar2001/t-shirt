# Vitrine — Premium 3D Virtual Fashion Store

Interactive Next.js ecommerce frontend that places clothing, caps, shoes, and bags inside a boutique-style WebGL showroom. Shoppers navigate with category cameras, inspect products in 3D, configure variants, add items to a persistent cart, and submit a validated checkout draft.

## Technology stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Three.js** via `@react-three/fiber` and `@react-three/drei`
- **GSAP** for camera, panel, and UI motion
- **Lucide React** icons
- Custom CSS (warm boutique palette; no UI kit dependency)

## Installation

```bash
npm install
```

Node.js 20+ is recommended.

## Development commands

```bash
npm run dev      # local development server (http://localhost:3000)
npm run build    # production build
npm run start    # serve the production build
npm run lint     # ESLint (Next.js core-web-vitals + TypeScript)
npx tsc --noEmit # TypeScript project check
```

There is no dedicated automated test suite in this repository yet.

## Project structure

```text
public/
  assets/image/          # product and scene webp assets
  products/              # fallback placeholder art
src/
  app/                   # App Router pages + global styles
    checkout/            # checkout route
  components/
    cart/                # cart drawer + provider
    checkout/            # form + order summary
    navigation/          # category rail
    products/            # details panel, gallery, selectors, 3D cards
    seo/                 # Product JSON-LD
    showroom/            # room, lighting, displays, camera, canvas
    ui/                  # chrome, loading, WebGL fallback
  data/                  # products + camera presets
  hooks/                 # media query, WebGL, reduced motion, cart
  lib/                   # pricing, validation helpers, motion, textures
  services/              # future Laravel cart/order API stubs
  store/                 # showroom + cart external stores
  types/                 # shared TypeScript models
```

## 3D asset replacement

1. Place optimized **WebP** images under `public/assets/image/` (or a new subfolder).
2. Keep transparent cutouts for garments/accessories when possible.
3. Prefer roughly **512–1024px** on the longest edge for showroom billboards.
4. Update product `images` / `model.src` paths in `src/data/products.ts`.
5. Scene props (mannequin, posters) are referenced from `preloadShowroomAssets.ts`, `Mannequin.tsx`, and `Posters.tsx`.

The showroom currently uses image billboards on display fixtures (not GLTF meshes). To introduce GLTF models later, add assets under `public/`, load them with Drei `useGLTF`, and swap the billboard child inside `ProductCard3D`.

## Product data editing

Edit `src/data/products.ts`:

- `name` / `title`, `price`, optional `compareAtPrice`
- `description`, `category`
- `colors` (`id`, `name`, `hex`, optional `image`)
- `sizes`, optional `unavailableSizes`, optional explicit `stock`
- `images` (gallery + fallback billboard)
- `position`, optional `rotation` / `scale` / `model` size overrides

`normalizeProduct` fills model dimensions, stock defaults, and variant image enrichment. Camera framing for categories lives in `src/data/cameraPresets.ts`.

## Cart and checkout

- Cart state persists in `localStorage` under `vitrine-cart-v1`.
- Checkout validates name, email, phone, and shipping address.
- `submitOrderDraft` prepares a frontend draft only — **no payment gateway and no Laravel API call are connected yet**.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical site URL for Open Graph / metadata (`metadataBase`). Defaults to `http://localhost:3000`. |
| `NEXT_PUBLIC_API_URL` | Optional / future | Reserved for a Laravel ecommerce API. Not required for the current frontend draft flow. |

Create a local `.env.local` if needed:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.example
```

## Deployment

1. Set `NEXT_PUBLIC_SITE_URL` to the production origin.
2. Run `npm run build`.
3. Deploy the Next.js app with Node (`npm run start`) or a host that supports the Next.js App Router (Vercel, etc.).
4. Confirm WebGL works on target devices; non-WebGL browsers receive the 2D fallback catalog.
5. Serve assets over HTTPS for best WebGL / localStorage behavior.

## Known limitations

- Products are rendered as textured billboards, not full 3D garment meshes.
- Checkout creates a **local order draft** only; payment and backend order creation are stubs.
- Cart sync helpers in `src/services/` do not call a network API yet.
- Heavy scenes can still be demanding on low-end mobile GPUs despite DPR/shadow reductions.
- No automated unit/e2e test suite is configured.
- SmartDuke Vitrine is used as a visual reference; exact parity depends on available assets and geometry.

## Accessibility notes

- Category navigation, product dialog, cart drawer, and checkout form expose labels and keyboard affordances.
- Arrow keys look around the showroom; `Alt + Left/Right` changes category.
- `prefers-reduced-motion` shortens GSAP motion durations.
