# LOUDWRIST
One-page 3D site for a fictional streetwear smartwatch, the LW-01.

## Stack
Next.js App Router, TypeScript strict, Tailwind, three, @react-three/fiber, @react-three/drei, zustand, gsap with ScrollTrigger.

## Rules
- Do only the current task. Do not add features I did not ask for.
- One fixed full-screen Canvas. HTML sections scroll around it.
- All configurator state lives in one Zustand store.
- All watch part names, colors and camera poses live in /lib/config.ts.
- Never update React state inside useFrame.
- Design: flat color blocks, huge condensed type, thick black borders. No real brand names or logos.
- Mobile (360px wide) and desktop must both work.
- Run lint and build before saying a task is done. Show me errors honestly.