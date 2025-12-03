// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import myIntegration from './my-toolbar-app/my-integration.ts';
import seoChecker from "./seo-checker-integration.js";

export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [myIntegration, seoChecker()]
});
