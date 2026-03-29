import Sidebar from '../ui/Sidebar.svelte';
import SidebarHandle from '../ui/SidebarHandle.svelte';
import { sidebarState } from '../ui/state.svelte';
import { mount } from 'svelte';
import { resolveAdapter } from '../lib/adapters/Registry';

export default defineContentScript({
  matches: ['*://*.allrecipes.com/recipe/*', '*://*.food.com/recipe/*'],
  cssInjectionMode: 'ui',

  async main(ctx) {
    const adapter = resolveAdapter(window.location.hostname);
    if (!adapter) return;

    console.log('[CanNutri] Orchestrator loading...');
    const ingredients = adapter.scrapeIngredients();
    const yieldCount = adapter.scrapeYield();
    console.log(`[CanNutri] Detected ${ingredients.length} ingredients via ${adapter.constructor.name}`);

    const ui = await createShadowRootUi(ctx, {
      name: 'off-sidebar-ui',
      position: 'overlay',
      zIndex: 2147483647,
      onMount: (container) => {
        mount(SidebarHandle, {
          target: container,
          props: { 
            get isOpen() { return sidebarState.isOpen },
            set isOpen(v) { sidebarState.isOpen = v }
          }
        });

        mount(Sidebar, {
          target: container,
          props: { 
            ingredients, 
            yieldCount,
            get isOpen() { return sidebarState.isOpen },
            set isOpen(v) { sidebarState.isOpen = v }
          }
        });
      }
    });

    ui.mount();
  },
});
