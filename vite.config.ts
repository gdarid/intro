import type { IncomingMessage, ServerResponse } from "node:http";
import { defineConfig, type Connect, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

const base = "/intro/";

function trailingSlashRedirect(): Plugin {
  const baseNoSlash = base.replace(/\/$/, "");

  const redirect = (req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction) => {
    const url = req.url ?? "";
    if (url === baseNoSlash || url.startsWith(`${baseNoSlash}?`)) {
      const qs = url.includes("?") ? url.slice(url.indexOf("?")) : "";
      res.writeHead(301, { Location: `${baseNoSlash}/${qs}` });
      res.end();
      return;
    }
    next();
  };

  return {
    name: "trailing-slash-redirect",
    configureServer(server) {
      server.middlewares.use(redirect);
    },
    configurePreviewServer(server) {
      server.middlewares.use(redirect);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(() => ({
  base,
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [trailingSlashRedirect(), tailwindcss(), react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
