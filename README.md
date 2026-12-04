# LOUDWRIST LW-01

An interactive 3D smartwatch site: scroll story, exploded view, live configurator and spec sheet. LOUDWRIST is a fictional concept brand, and the watch is built entirely in code.

## Features
- Scroll-driven 3D story with one pose system for the watch
- Exploded view with part labels and leader lines
- Configurator: five case finishes, six strap colors, three strap materials, three watch faces
- Hero color swatches that carry into the configurator
- Playful bold design with backdrops, marquees, stickers and a glass cursor

## Stack
Next.js, TypeScript, Tailwind CSS, React Three Fiber, drei, Zustand, GSAP ScrollTrigger

## Run locally
npm install
npm run dev

Production build: npm run build, then npm run start

## Architecture
- One scroll progress value drives a single watch pose system (position, rotation, scale, camera)
- One Zustand store holds the configurator choices
- Measurements are cached on resize and refresh, never read per frame
- Backdrop variant: ?backdrop=soft, hybrid or off