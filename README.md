# Mishmeshti

A cinematic, responsive romantic experience built with Next.js, React Three Fiber, Three.js, Framer Motion, GSAP, and Lucide.

## Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Password configuration

Password verification is handled server-side by `/api/unlock`. It does not expose the password in the client bundle.

Set the password in `.env.local`:

```env
EXPERIENCE_PASSWORD=your-secret-password
```

The included `.env.local` is for local development. On Vercel, add `EXPERIENCE_PASSWORD` under Project Settings > Environment Variables.

## Personal content

Edit `src/config/experience.ts` to change the recipient name, love letter, questions, music details, button labels, and final messages.

## Music asset

Add a properly licensed or original track at:

```text
public/audio/our-song.mp3
```

The custom player reports a missing track gracefully. No copyrighted music is downloaded or bundled.

## Build and deploy

```bash
npm run build
npm start
```

Deploy to Vercel as a Next.js project and configure `EXPERIENCE_PASSWORD` in the deployment environment.
