# Frontend

The website. It shows the pages, tracks the body with the camera and speaks. Built with React, TypeScript and Vite.

## Run it

In this folder:

```powershell
npm install     # once
npm run dev     # http://localhost:5173
```

Login, plans and saving need the services. How to start them is in the [main README](../README.md).

## Check it

```powershell
npm run lint
npm test
npm run build
```

`npm run build` creates the finished website in `dist/`.

## Content

| Name | What it is for |
|---|---|
| `src/` | The code |
| `scripts/` | Downloads the model that finds the body |
| `public/mediapipe/` | The downloaded model. `npm install` creates it, so it is not part of the code |
| `index.html` | The page that loads the app |
| `package.json` | Packages and commands |
| `package-lock.json` | The exact version of every package |
| `vite.config.ts` | Settings of the development server and the finished website |
| `vercel.json` | For Vercel: every address opens `index.html`, so that a page like `/plan` can be opened directly |
| `tsconfig.json` | Settings of TypeScript |
| `eslint.config.js` | Rules for the code check |
| `.env.example` | Addresses of the services. Only needed if they are not the normal ones |
