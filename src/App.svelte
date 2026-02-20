<script lang="ts">
  import { onMount } from 'svelte'
  import { loadData, isLoaded, getActiveView, initTheme } from './lib/store.svelte'
  import { t } from './lib/i18n.svelte'
  import Header from './components/Header.svelte'
  import FilterPanel from './components/FilterPanel.svelte'
  import PostGrid from './components/PostGrid.svelte'
  import InfluenceMap from './components/InfluenceMap.svelte'
  import NetworkGraph from './components/NetworkGraph.svelte'
  import TopicTimeline from './components/TopicTimeline.svelte'
  import Heatmap from './components/Heatmap.svelte'

  onMount(() => { initTheme(); loadData() })
</script>

{#if !isLoaded()}
  <div class="flex h-screen items-center justify-center">
    <div class="text-center">
      <div class="mb-4 text-4xl font-[var(--font-display)] text-[var(--color-amber)]">Samat CAA</div>
      <div class="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
        <svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" opacity="0.25"/>
          <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        {t('loading')}
      </div>
    </div>
  </div>
{:else}
  <div class="flex h-screen flex-col">
    <Header />
    <div class="flex flex-1 overflow-hidden">
      <FilterPanel />
      <main class="flex min-h-0 flex-1 flex-col overflow-hidden">
        {#if getActiveView() === 'posts'}
          <PostGrid />
        {:else if getActiveView() === 'map'}
          <InfluenceMap />
        {:else if getActiveView() === 'network'}
          <NetworkGraph />
        {:else if getActiveView() === 'timeline'}
          <TopicTimeline />
        {:else if getActiveView() === 'heatmap'}
          <Heatmap />
        {/if}
      </main>
    </div>
  </div>
{/if}
