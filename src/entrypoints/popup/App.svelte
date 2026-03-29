<script lang="ts">
  import { onMount } from 'svelte';
  import '../../assets/main.css';

  let settings = $state({
    showInsights: true,
    showNutriScore: true,
    showNova: true,
    showNutrients: true,
    language: 'EN',
    weights: {
      nutriscore: 'very_important',
      nova: 'important',
      salt: 'mandatory',
      sugar: 'very_important',
      fat: 'important'
    }
  });

  onMount(async () => {
    const stored = await browser.storage.local.get('settings');
    if (stored.settings) {
      settings = { ...settings, ...stored.settings };
    }
  });

  async function updateSetting(key: string, value: any) {
    if (key.includes('.')) {
      const [parent, child] = key.split('.');
      (settings as any)[parent][child] = value;
    } else {
      (settings as any)[key] = value;
    }
    await browser.storage.local.set({ settings });
  }

  const importanceLevels = [
    { id: 'not_important', label: 'Not Important' },
    { id: 'important', label: 'Important' },
    { id: 'very_important', label: 'Very Important' },
    { id: 'mandatory', label: 'Mandatory' }
  ];
</script>

<main class="p-6 w-[360px] bg-white min-h-[500px] flex flex-col gap-6 font-sans">
  <!-- Header -->
  <div class="flex items-center justify-between border-b border-slate-100 pb-5">
    <div class="flex items-center gap-4">
      <div class="w-12 h-12 bg-[#00a86b] rounded-2xl flex items-center justify-center shadow-xl transform -rotate-3 border-2 border-white">
        <span class="text-2xl">🥗</span>
      </div>
      <div>
        <h1 class="font-black text-xl tracking-tight text-slate-800">CanNutri</h1>
        <p class="text-[10px] font-bold uppercase tracking-widest text-[#00a86b]">RECIPE ASSISTANT PRO</p>
      </div>
    </div>
    <div class="join join-horizontal scale-90 origin-right">
      <button 
        class="join-item btn btn-xs {settings.language === 'EN' ? 'btn-primary' : 'btn-ghost'}"
        onclick={() => updateSetting('language', 'EN')}
      >EN</button>
      <button 
        class="join-item btn btn-xs {settings.language === 'FR' ? 'btn-primary' : 'btn-ghost'}"
        onclick={() => updateSetting('language', 'FR')}
      >FR</button>
    </div>
  </div>

  <!-- Settings -->
  <div class="space-y-6 flex-1">
    <!-- Visibility Control -->
    <div class="form-control bg-slate-50 p-4 rounded-3xl border border-slate-100 shadow-inner">
      <label class="label cursor-pointer p-0">
        <span class="label-text font-black text-slate-700">Display Recipe Insights</span>
        <input 
          type="checkbox" 
          class="toggle toggle-primary" 
          bind:checked={settings.showInsights}
          onchange={(e) => updateSetting('showInsights', (e.target as HTMLInputElement).checked)}
        />
      </label>
      <p class="text-[10px] text-slate-400 mt-2 italic font-medium">Toggle the scientific overlay on recipe pages.</p>
    </div>

    <!-- Importance Weights -->
    <div class="space-y-4 px-2">
      <div class="flex items-center justify-between">
        <h3 class="text-[11px] font-black uppercase tracking-widest text-slate-400">Personal Priorities</h3>
        <span class="badge badge-ghost badge-xs text-[9px] font-bold opacity-50">GSOC Spec 2026</span>
      </div>
      
      {#each Object.entries(settings.weights) as [attr, val]}
        <div class="flex flex-col gap-1">
          <label class="text-xs font-bold text-slate-600 capitalize flex justify-between">
            {attr}
            <span class="text-[9px] font-black {val === 'mandatory' ? 'text-rose-500' : 'text-slate-400'}">
              {importanceLevels.find(l => l.id === val)?.label}
            </span>
          </label>
          <select 
            class="select select-bordered select-xs w-full bg-white rounded-lg border-slate-200"
            value={val}
            onchange={(e) => updateSetting(`weights.${attr}`, (e.target as HTMLSelectElement).value)}
          >
            {#each importanceLevels as level}
              <option value={level.id}>{level.label}</option>
            {/each}
          </select>
        </div>
      {/each}
    </div>

    <!-- Transparency Note -->
    <div class="alert bg-emerald-50 border-emerald-100 p-4 rounded-3xl shadow-sm">
      <div class="flex flex-col gap-2 text-left">
        <p class="text-[12px] font-black text-emerald-900 flex items-center gap-2">
          <span>🔬</span> Scientific Accuracy
        </p>
        <p class="text-[10px] text-emerald-800/80 leading-relaxed font-medium">
          Settings are applied in real-time. Mandatory items trigger a "Not Compatible" warning if they fail a recipe's threshold.
        </p>
      </div>
    </div>
  </div>

  <footer class="text-center pb-2">
    <div class="flex justify-center gap-8 mb-4 opacity-30 grayscale contrast-125">
        <img src="/wxt.svg" class="h-5" alt="WXT" />
        <img src="/svelte.svg" class="h-5" alt="Svelte" />
    </div>
    <p class="text-[9px] font-black text-slate-300 uppercase tracking-widest">Open Food Facts Canada Lifecycle</p>
  </footer>
</main>
