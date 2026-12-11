import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("lucide-react")) return "vendor-icons";
            if (id.includes("react-router")) return "vendor-router";
            return "vendor";
          }
          if (id.includes("i18n/translations")) {
            return "i18n";
          }
          if (id.includes("pages/AdminVerificationPage")) {
            return "admin-portal";
          }
          if (id.includes("pages/Provider") || id.includes("pages/CreateListingPage") || id.includes("pages/EditListingPage") || id.includes("pages/PreviewListingPage")) {
            return "provider-portal";
          }
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
});
