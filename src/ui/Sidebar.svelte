<script lang="ts">
  import { onMount } from 'svelte';
  import { ResolutionService } from '../lib/services/ResolutionService';
  import type { ScrapedIngredient } from '../lib/adapters/BaseAdapter';
  import '../assets/main.css';

  let { ingredients = [], yieldCount = 4, isOpen = $bindable(false) } = $props<{
    ingredients: ScrapedIngredient[];
    yieldCount: number;
    isOpen: boolean;
  }>();

  let activeTab = $state('products'); // 'products' | 'insights'
  let results = $state<any>({});
  let settings = $state({
    showInsights: true,
    showNutriScore: true,
    showNova: true,
    showNutrients: true,
    language: 'EN'
  });

  onMount(() => {
    (async () => {
      const stored = await browser.storage.local.get('settings');
      if (stored.settings) settings = { ...settings, ...stored.settings };

      ingredients.forEach(ing => {
        results[ing.name] = { loading: true, data: null };
        fetchIngredient(ing);
      });
    })();
  });

  async function fetchIngredient(ing: ScrapedIngredient) {
    try {
      const data = await ResolutionService.resolveIngredient(ing);
      results[ing.name] = { loading: false, data };
    } catch (e) {
      results[ing.name] = { loading: false, data: null, error: (e as Error).message };
    }
  }

  const getNutriScoreColor = (grade?: string) => {
    switch(grade?.toLowerCase()) {
      case 'a': return 'bg-[#008b4c]';
      case 'b': return 'bg-[#85bb2f]';
      case 'c': return 'bg-[#fecb02]';
      case 'd': return 'bg-[#ee8100]';
      case 'e': return 'bg-[#e63e11]';
      default: return 'bg-slate-300';
    }
  };

  const getNovaColor = (group?: number) => {
    switch(group) {
        case 1: return 'badge-success';
        case 2: return 'badge-info';
        case 3: return 'badge-warning';
        case 4: return 'badge-error';
        default: return 'badge-ghost';
    }
  };

  const calculateInsights = () => {
    const list = Object.values(results).filter((r: any) => !r.loading && r.data);
    if (list.length === 0) return { avgScore: 'N/A', nutrition: { energy: 0, fat: 0, salt: 0, sugar: 0, protein: 0, fiber: 0, carbohydrates: 0 } };
    
    const total = list.reduce((acc, r: any) => {
        const n = r.data.nutrition || {};
        return {
            energy: acc.energy + (n.energy || 0),
            fat: acc.fat + (n.fat || 0),
            sugar: acc.sugar + (n.sugar || 0),
            salt: acc.salt + (n.salt || 0),
            protein: acc.protein + (n.protein || 0),
            fiber: acc.fiber + (n.fiber || 0),
            carbohydrates: acc.carbohydrates + (n.carbohydrates || 0)
        };
    }, { energy: 0, fat: 0, salt: 0, sugar: 0, protein: 0, fiber: 0, carbohydrates: 0 });

    const perServing = {
        energy: Math.round(total.energy / yieldCount),
        fat: Math.round(total.fat / yieldCount),
        sugar: Math.round(total.sugar / yieldCount),
        salt: Number((total.salt / yieldCount).toFixed(1)),
        protein: Math.round(total.protein / yieldCount),
        fiber: Math.round(total.fiber / yieldCount),
        carbohydrates: Math.round(total.carbohydrates / yieldCount)
    };

    const nova4Count = list.filter((r: any) => r.data?.nutrition?.novaGroup === 4).length;
    const warnings: string[] = [];
    if (perServing.salt > 1.5) warnings.push('High salt content');
    if (perServing.sugar > 15) warnings.push('High sugar content');

    return {
      avgScore: 'B', 
      nutrition: perServing,
      nova4Count,
      warnings
    };
  };

  const insights = $derived(calculateInsights());
</script>

{#if isOpen}
<div class="fixed top-0 right-0 h-full w-[350px] bg-white shadow-2xl z-[2147483647] flex flex-col transition-transform duration-300 border-l border-base-content/10">
  <div class="bg-[#00a86b] p-5 text-white shadow-lg relative overflow-hidden">
    <div class="flex justify-between items-center relative z-10">
      <h1 class="text-2xl font-black flex items-center gap-2">
        <span class="text-3xl">🥗</span> CanNutri
      </h1>
      <button class="btn btn-ghost btn-sm btn-circle text-white hover:bg-white/20" onclick={() => isOpen = false}>✕</button>
    </div>
    <p class="text-[10px] opacity-80 font-bold uppercase tracking-widest mt-1">Open Food Facts Canada</p>
  </div>

  <div class="tabs tabs-boxed rounded-none bg-slate-100 p-1 border-b border-slate-200">
    <button class="tab flex-1 font-bold {activeTab === 'products' ? 'tab-active bg-white text-[#00a86b]' : 'text-slate-500'}" onclick={() => activeTab = 'products'}>Ingredients</button>
    <button class="tab flex-1 font-bold {activeTab === 'insights' ? 'tab-active bg-white text-[#00a86b]' : 'text-slate-500'}" onclick={() => activeTab = 'insights'}>Whole Recipe</button>
  </div>

  <div class="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
    {#if activeTab === 'products'}
      {#each ingredients as ing}
        <div class="card card-compact bg-white shadow-sm border border-slate-200 hover:border-[#00a86b]/40 transition-colors">
          <div class="card-body p-3">
            <h3 class="text-[9px] font-black uppercase text-slate-400 border-b border-slate-50 pb-1 flex justify-between">
                <span>{ing.quantity} {ing.unit} {ing.name}</span>
                <span class="text-[8px] italic opacity-50">{results[ing.name]?.data?.isFallback ? 'proxy' : 'direct'}</span>
            </h3>
            {#if results[ing.name]?.loading}
              <div class="flex items-center gap-2 mt-2">
                <span class="loading loading-spinner loading-xs text-[#00a86b]"></span>
                <span class="text-[10px] text-slate-400 italic">Analyzing...</span>
              </div>
            {:else if results[ing.name]?.data}
              {@const res = results[ing.name].data}
              <p class="text-xs font-bold text-slate-800 mt-2 leading-tight">
                {res.product?.product?.product_name || 'Natural Ingredient'}
              </p>
              <div class="flex items-center gap-2 mt-2 pt-2 border-t border-slate-50">
                <div class="w-6 h-6 flex items-center justify-center rounded-lg {getNutriScoreColor(res.nutrition?.nutriScore)} text-white font-black text-[10px]">
                  {res.nutrition?.nutriScore || '?'}
                </div>
                <div class="badge {getNovaColor(res.nutrition?.novaGroup)} badge-xs text-white font-bold">NOVA {res.nutrition?.novaGroup || '?'}</div>
                {#if res.isFallback}
                   <div class="badge badge-warning badge-xs text-[7px] ml-auto">ESTIMATED</div>
                {/if}
              </div>
            {/if}
          </div>
        </div>
      {/each}
    {:else}
      <div class="space-y-4">
        <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 text-center relative overflow-hidden">
            <div class="absolute top-0 right-0 p-2 opacity-5">🥗</div>
            <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Calculated Overview</p>
            <div class="text-4xl font-black text-[#00a86b] mt-2 mb-1">
                {insights.avgScore} <span class="text-sm font-bold text-slate-300">Grade</span>
            </div>
            {#if insights.warnings.length > 0}
                <div class="badge badge-warning badge-xs font-bold">⚠️ {insights.warnings[0]}</div>
            {/if}
        </div>

        <div class="divider text-[9px] font-bold text-slate-300 uppercase tracking-widest">Nutrition per serving ({yieldCount})</div>
        
        <div class="grid grid-cols-2 gap-3">
          <div class="bg-white p-3 rounded-xl border border-slate-200 flex flex-col items-center">
            <span class="text-[8px] font-black text-slate-400 uppercase">Energy</span>
            <span class="text-lg font-black text-[#00a86b]">{insights.nutrition.energy}kcal</span>
          </div>
          <div class="bg-white p-3 rounded-xl border border-slate-200 flex flex-col items-center">
            <span class="text-[8px] font-black text-slate-400 uppercase">Fat</span>
            <span class="text-lg font-black text-slate-800">{insights.nutrition.fat}g</span>
          </div>
          <div class="bg-white p-3 rounded-xl border border-slate-200 flex flex-col items-center">
            <span class="text-[8px] font-black text-slate-400 uppercase">Protein</span>
            <span class="text-lg font-black text-slate-800">{insights.nutrition.protein}g</span>
          </div>
          <div class="bg-white p-3 rounded-xl border border-slate-200 flex flex-col items-center">
            <span class="text-[8px] font-black text-slate-400 uppercase">Sugar</span>
            <span class="text-lg font-black text-rose-500">{insights.nutrition.sugar}g</span>
          </div>
        </div>

        <div class="p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center gap-3">
            <div class="text-2xl">🏭</div>
            <div class="text-left">
                <p class="text-[9px] font-black text-[#00a86b] uppercase leading-none">Industrial Processing</p>
                <p class="text-xs font-bold text-slate-700 mt-1">Found {insights.nova4Count} ultra-processed items.</p>
            </div>
        </div>
      </div>
    {/if}
  </div>

  <div class="p-4 bg-white border-t border-slate-100 flex justify-between items-center mt-auto">
    <span class="text-[8px] font-bold text-slate-300 uppercase tracking-widest">Data: Open Food Facts</span>
    <span class="text-[8px] font-black text-slate-200">vP2.0 PRO</span>
  </div>
</div>
{/if}

<style>
  div { box-sizing: border-box; font-family: 'Outfit', sans-serif; }
</style>
