<script lang="ts">
  import { onMount } from 'svelte';
  import { parseIngredient } from '../utils/ingredientParser';
  import type { ScoredProduct } from '../lib/off/types';
  import '../assets/main.css';

  let { ingredientText } = $props();
  let parsed = parseIngredient(ingredientText);
  let loading = $state(true);
  let suggestion = $state<ScoredProduct | null>(null);
  let error = $state<string | null>(null);

  onMount(async () => {
    console.log('SuggestionOverlay mounted for:', parsed.name);
    try {
      // Send message to background script to fetch suggestions
      const response = await browser.runtime.sendMessage({
        type: 'FETCH_SUGGESTION',
        ingredient: parsed.name
      });
      console.log('SuggestionOverlay received response for', parsed.name, ':', response);

      if (response && response.product) {
        suggestion = response;
      }
    } catch (e) {
      error = (e as Error).message;
    } finally {
      loading = false;
    }
  });

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'badge-success';
    if (score >= 50) return 'badge-info';
    return 'badge-warning';
  };
</script>

<div class="inline-block relative group ml-2">
  {#if loading}
    <span class="loading loading-spinner loading-xs text-primary"></span>
  {:else if suggestion && suggestion.product && suggestion.product.product}
    <div class="dropdown dropdown-hover dropdown-end">
      <div tabindex="0" role="button" class="badge badge-outline badge-primary cursor-pointer hover:badge-primary hover:text-white transition-all duration-300">
        OFF Suggestion
      </div>
      <div 
        tabindex="0" 
        class="dropdown-content z-[100] card card-compact w-64 p-2 shadow-2xl bg-base-100 border border-primary/20 backdrop-blur-sm mt-1"
      >
        <div class="card-body">
          <h3 class="card-title text-sm font-bold flex items-center justify-between">
            {suggestion.product.product.product_name || 'Recommended Product'}
            <div class="badge {getScoreColor(suggestion.score)} badge-sm">
              {suggestion.score}%
            </div>
          </h3>
          <p class="text-xs text-base-content/70 italic">
            {suggestion.product.product.brands || 'Open Food Facts'}
          </p>
          
          <div class="flex gap-1 mt-2">
            {#if suggestion.matchStatus === 'very_good_match'}
              <div class="badge badge-success badge-outline badge-xs px-2 py-1 h-auto text-[10px]">Healthy Choice</div>
            {/if}
            <div class="badge badge-secondary badge-outline badge-xs px-2 py-1 h-auto text-[10px]">Canada OFF</div>
          </div>

          <div class="card-actions justify-end mt-3 pt-2 border-t border-base-content/5">
            <a 
              href="https://ca.openfoodfacts.org/product/{suggestion.product.product.code}" 
              target="_blank" 
              class="btn btn-primary btn-xs normal-case shadow-md hover:scale-105 transition-transform"
            >
              View on Open Food Facts
            </a>
          </div>
        </div>
      </div>
    </div>
  {:else}
    <span class="badge badge-ghost badge-outline badge-xs text-[8px] opacity-30">N/A</span>
  {/if}
</div>

<style>
  /* Local styles if needed, but Tailwind/DaisyUI handles most */
</style>
