# Vitrine — Premium 3D Virtual Fashion Store

Interactive React Three Fiber showroom inspired by luxury boutique virtual retail experiences.

## Stack

- Next.js 16 + React 19 + TypeScript
- Three.js / `@react-three/fiber` / `@react-three/drei`
- GSAP camera & panel motion
- Lucide React icons
- Custom CSS (warm boutique palette)

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- Walk-in 3D boutique with clothing rails, caps pegboard, shoe shelves, bags, mannequin, and posters
- Category camera transitions (Store / Clothing / Caps / Bags / Shoes)
- Drag / touch look-around
- Clickable products with hover labels
- Glassmorphism product panel (desktop side panel / mobile bottom sheet)
- Color swatches update 3D product materials
- Cart with quantity controls and `localStorage` persistence
- Mobile-aware rendering (lower DPR, reduced shadows)

## Project structure

```
src/
  app/
  components/
    showroom/
    products/
    cart/
    navigation/
    ui/
  data/
  hooks/
  store/
  types/
```
