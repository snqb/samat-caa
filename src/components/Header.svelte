<script lang="ts">
  import { getStats, isLoaded, getActiveView, setActiveView, setSearch, clearFilters, hasActiveFilters, getTheme, toggleTheme } from '../lib/store.svelte'
  import { t, cycleLang, getLangLabel } from '../lib/i18n.svelte'

  let searchInput = $state('')
  let searchTimeout: ReturnType<typeof setTimeout>

  function onSearch(e: Event) {
    const val = (e.target as HTMLInputElement).value
    searchInput = val
    clearTimeout(searchTimeout)
    searchTimeout = setTimeout(() => setSearch(val), 200)
  }

  const views = ['posts', 'map', 'network', 'timeline', 'heatmap'] as const
  const viewIcons: Record<string, string> = {
    posts: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
    map: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z"/></svg>`,
    network: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><line x1="8.5" y1="7.5" x2="15.5" y2="16.5"/><line x1="15.5" y1="7.5" x2="8.5" y2="16.5"/></svg>`,
    timeline: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    heatmap: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="3" height="3"/><rect x="14" y="7" width="3" height="3"/><rect x="7" y="14" width="3" height="3"/><rect x="14" y="14" width="3" height="3"/></svg>`,
  }
</script>

<header class="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-bg)]/95 backdrop-blur-md" style="background-image: linear-gradient(90deg, rgba(229,161,88,0.03) 0%, transparent 30%, transparent 70%, rgba(74,144,217,0.03) 100%)">
  <div class="mx-auto max-w-[1800px] px-4 py-3">
    <div class="flex items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <h1 class="text-2xl tracking-tight text-[var(--color-amber)]" style="font-family: 'Instrument Serif', Georgia, serif">
          Samat CAA
        </h1>
        <span class="hidden text-xs text-[var(--color-text-muted)] sm:block">
          {t('subtitle')}
        </span>
      </div>

      <div class="relative max-w-md flex-1">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
        </svg>
        <input
          type="text"
          placeholder={t('search')}
          value={searchInput}
          oninput={onSearch}
          class="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] py-2 pl-10 pr-4 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] outline-none transition-colors focus:border-[var(--color-amber)] focus:ring-1 focus:ring-[var(--color-amber-glow)]"
        />
      </div>

      <div class="flex items-center gap-2">
        {#if isLoaded()}
          {@const stats = getStats()}
          <div class="hidden items-center gap-3 lg:flex">
            <div class="rounded-md bg-[var(--color-bg-elevated)] px-3 py-1.5 text-xs">
              <span class="text-[var(--color-text-muted)]">{t('stats.posts')}</span>
              <span class="ml-1 font-medium tabular-nums">{stats.total.toLocaleString()}</span>
            </div>
            <div class="rounded-md bg-[var(--color-bg-elevated)] px-3 py-1.5 text-xs">
              <span class="text-[var(--color-text-muted)]">{t('stats.views')}</span>
              <span class="ml-1 font-medium tabular-nums">{stats.totalViews.toLocaleString()}</span>
            </div>
          </div>
        {/if}

        <!-- Lang toggle -->
        <button
          onclick={cycleLang}
          class="cursor-pointer rounded-md border border-[var(--color-border)] px-2 py-1.5 text-[10px] font-bold tracking-wider text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-secondary)]"
          title="Switch language"
        >
          {getLangLabel()}
        </button>

        <!-- Theme toggle -->
        <button
          onclick={toggleTheme}
          class="cursor-pointer rounded-md border border-[var(--color-border)] p-1.5 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-secondary)]"
          title="Toggle theme"
        >
          {#if getTheme() === 'dark'}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
          {:else}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          {/if}
        </button>
      </div>
    </div>

    <div class="mt-2 flex items-center justify-between gap-4">
      <nav class="flex gap-1">
        {#each views as v}
          <button
            onclick={() => setActiveView(v)}
            class="flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all {getActiveView() === v
              ? 'bg-[var(--color-amber)]/15 text-[var(--color-amber)]'
              : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-elevated)]'}"
          >
            {@html viewIcons[v]}
            {t(`view.${v}`)}
          </button>
        {/each}
      </nav>

      {#if hasActiveFilters()}
        <button
          onclick={clearFilters}
          class="cursor-pointer rounded-md px-3 py-1.5 text-xs text-[var(--color-felt)] transition-colors hover:bg-[var(--color-felt)]/10"
        >
          {t('clear_filters')}
        </button>
      {/if}
    </div>
  </div>
</header>
