// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const stylesPath = path.resolve(__dirname, "src/styles");

// https://astro.build/config
export default defineConfig({
  site: "https://nifradev.fr",
  // URLs sans barre finale : alignées sur les liens internes ; vercel.json
  // redirige (308) les variantes « /page/ » vers « /page »
  trailingSlash: "never",
  integrations: [sitemap()],
  vite: {
    build: {
      // safari15 nécessite -webkit-backdrop-filter : force esbuild à émettre
      // le préfixe au lieu de supprimer l'une des deux déclarations du blur
      cssTarget: ["chrome100", "firefox100", "safari15"],
    },
    resolve: {
      alias: {
        "@scripts": new URL("./src/scripts", import.meta.url).pathname,
        "@styles": stylesPath,
      },
    },
    css: {
      preprocessorOptions: {
        scss: {
          importers: [
            {
              findFileUrl(url) {
                if (url.startsWith("@styles/")) {
                  const resolved = url.replace("@styles/", "");
                  return new URL(
                    `file://${path.resolve(stylesPath, resolved)}`,
                  );
                }
                return null;
              },
            },
          ],
        },
      },
    },
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Space Grotesk",
      cssVariable: "--font-title",
      weights: ["700"],
    },
    {
      provider: fontProviders.google(),
      name: "Geist",
      cssVariable: "--font-text",
      weights: ["200", "400", "500", "700"],
    },
  ],
});
