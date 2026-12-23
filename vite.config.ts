import { defineConfig } from "vite"
import { VitePWA } from "vite-plugin-pwa"
import { viteSingleFile } from "vite-plugin-singlefile"

export default defineConfig({
  build: { modulePreload: false },
  plugins: [
    viteSingleFile({ useRecommendedBuildConfig: false }),
    VitePWA({
      injectRegister: "inline",
      // An unavailable install icon must not prevent offline tapping.
      includeManifestIcons: false,
      workbox: {
        globPatterns: ["index.html"],
        inlineWorkboxRuntime: true,
        skipWaiting: true,
        clientsClaim: true,
      },
      manifest: {
        name: "BPM Tap",
        short_name: "BPM Tap",
        theme_color: "#0b0e15",
        background_color: "#0b0e15",
        display: "standalone",
        scope: "/",
        start_url: "/",
        icons: [
          {
            src: "/android-chrome-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/android-chrome-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/apple-touch-icon.png",
            sizes: "180x180",
            type: "image/png",
          },
          {
            src: "/favicon-32x32.png",
            sizes: "32x32",
            type: "image/png",
          },
          {
            src: "/favicon-16x16.png",
            sizes: "16x16",
            type: "image/png",
          },
        ],
      },
    }),
  ],
})
