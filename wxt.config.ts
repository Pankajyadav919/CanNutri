import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  srcDir: 'src',
  modules: ['@wxt-dev/module-svelte'],
  manifest: {
    name: "CanNutri Pro",
    permissions: ["storage"],
    host_permissions: ["<all_urls>"]
  }
});
