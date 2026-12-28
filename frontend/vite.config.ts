import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // The backend allows only this address, so never switch to another port.
  server: { port: 5173, strictPort: true },
  // These browsers know light-dark(). For older ones it would be replaced, and the theme button
  // would not work.
  build: { cssTarget: ["chrome123", "edge123", "firefox120", "safari17.5"] },
});
