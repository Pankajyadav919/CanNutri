import Sidebar from '../../ui/Sidebar.svelte';
import SidebarHandle from '../../ui/SidebarHandle.svelte';
import { sidebarState } from '../../ui/state.svelte';
import { mount } from 'svelte';

export default defineContentScript({
  matches: ['*://*.canada.ca/en/recipes/*'],
  cssInjectionMode: 'ui',

  async main(ctx) {
    console.log('Food Guide Sidebar UI Loaded');

    // Scrape ingredients
    const ingredientItems = document.querySelectorAll('.field--name-field-ingredients ul li');
    const ingredients: string[] = [];
    
    ingredientItems.forEach(li => {
      const text = li.textContent?.trim() || '';
      if (text) ingredients.push(text);
    });

    // Create a shadow root for the sidebar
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
            ingredients: ingredients.map(name => ({ name, quantity: '1', unit: 'unit' })), 
            get isOpen() { return sidebarState.isOpen },
            set isOpen(v) { sidebarState.isOpen = v }
          }
        });
      }
    });

    ui.mount();
  },
});
