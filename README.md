# Balyam Tilak — 3D Portfolio Website

Personal portfolio built with React, `styled-components`, Three.js (`@react-three/fiber`, `@react-three/drei`), Framer Motion, and EmailJS.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure the contact form (optional, required for sending emails):
   Copy `.env.example` to `.env.local` and supply your own EmailJS credentials:
   ```env
   REACT_APP_EMAILJS_SERVICE_ID=your_service_id
   REACT_APP_EMAILJS_TEMPLATE_ID=your_template_id
   REACT_APP_EMAILJS_PUBLIC_KEY=your_public_key
   ```

3. Run the development server:
   ```bash
   npm start
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Scripts

- `npm start` — Starts the dev server at `http://localhost:3000`.
- `npm run build` — Bundles the app for production to `build/`.
- `npm test` — Runs the test watcher.

## 3D Model Attribution

This work is based on ["Stylized planet"](https://sketchfab.com/3d-models/stylized-planet-789725db86f547fc9163b00f302c3e70) by [cmzw](https://sketchfab.com/cmzw), licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).
