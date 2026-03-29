<script lang="ts">
  // import '../assets/main.css';

  let { isOpen = $bindable(false) } = $props<{
    isOpen: boolean;    
  }>();
</script>

<div 
  class="fixed top-24 right-0 z-[2147483647] cursor-pointer group"
  onclick={() => isOpen = !isOpen}
>
  <div 
    class="bg-[#00a86b] text-white p-3 rounded-l-2xl shadow-xl flex items-center gap-2 transition-all duration-300 transform {isOpen ? 'translate-x-full' : 'translate-x-0'} hover:pr-6"
  >
    <div class="text-xl">🍳</div>
    <div class="font-bold text-xs uppercase tracking-widest vertical-text hidden group-hover:block transition-all">
      CanNutri
    </div>
  </div>
</div>

<style>
  .vertical-text {
    writing-mode: vertical-rl;
    text-orientation: mixed;
  }
</style>
