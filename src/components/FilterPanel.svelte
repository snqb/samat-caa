<script lang="ts">
  import {
    getFilters, getStats, getAllCountries, getAllPersons,
    toggleTopic, toggleCountry, togglePerson, toggleLanguage,
    setMinViews, setDateRange,
  } from '../lib/store.svelte'
  import { t } from '../lib/i18n.svelte'
  import { TOPIC_COLORS } from '../lib/types'
  import type { Topic, Language } from '../lib/types'

  const topics: Topic[] = ['history', 'geopolitics', 'politics', 'economics', 'identity', 'culture']
  const languages: Language[] = ['ru', 'ky', 'mixed']

  let collapsed = $state<Record<string, boolean>>({})
  function toggle(section: string) { collapsed[section] = !collapsed[section] }
</script>

<aside class="w-64 shrink-0 overflow-y-auto border-r border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-4" style="max-height: calc(100vh - 88px);">

  <section class="mb-5">
    <button onclick={() => toggle('topics')} class="mb-2 flex w-full cursor-pointer items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">
      {t('filter.topics')}
      <svg class="transition-transform {collapsed.topics ? '-rotate-90' : ''}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
    </button>
    {#if !collapsed.topics}
      <div class="flex flex-col gap-1">
        {#each topics as tp}
          {@const active = getFilters().topics.has(tp)}
          {@const count = getStats().topicCounts[tp] ?? 0}
          <button onclick={() => toggleTopic(tp)} class="group flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-all {active ? 'bg-[var(--color-bg-card)]' : 'hover:bg-[var(--color-bg-elevated)]'}">
            <span class="h-2.5 w-2.5 shrink-0 rounded-full transition-all {active ? 'scale-125 ring-2 ring-offset-1 ring-offset-[var(--color-bg)]' : 'opacity-60 group-hover:opacity-100'}" style="background: {TOPIC_COLORS[tp]}; {active ? `ring-color: ${TOPIC_COLORS[tp]}` : ''}"></span>
            <span class="{active ? 'text-[var(--color-text)]' : 'text-[var(--color-text-secondary)]'}">{t(`topic.${tp}`)}</span>
            <span class="ml-auto text-xs tabular-nums text-[var(--color-text-muted)]">{count}</span>
          </button>
        {/each}
      </div>
    {/if}
  </section>

  <section class="mb-5">
    <button onclick={() => toggle('countries')} class="mb-2 flex w-full cursor-pointer items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">
      {t('filter.countries')}
      <svg class="transition-transform {collapsed.countries ? '-rotate-90' : ''}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
    </button>
    {#if !collapsed.countries}
      <div class="flex flex-col gap-0.5">
        {#each getAllCountries() as [country]}
          {@const active = getFilters().countries.has(country)}
          {@const currentCount = getStats().countryCounts[country] ?? 0}
          <button onclick={() => toggleCountry(country)} class="group flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-all {active ? 'bg-[var(--color-lake)]/10 text-[var(--color-lake)]' : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-elevated)]'}">
            <span class="truncate flex-1">{country}</span>
            <span class="text-xs tabular-nums text-[var(--color-text-muted)]">{currentCount}</span>
            {#if active}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="shrink-0 text-[var(--color-lake)]"><polyline points="20 6 9 17 4 12"/></svg>
            {/if}
          </button>
        {/each}
      </div>
    {/if}
  </section>

  <section class="mb-5">
    <button onclick={() => toggle('persons')} class="mb-2 flex w-full cursor-pointer items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">
      {t('filter.persons')}
      <svg class="transition-transform {collapsed.persons ? '-rotate-90' : ''}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
    </button>
    {#if !collapsed.persons}
      <div class="flex flex-col gap-0.5">
        {#each getAllPersons() as [person]}
          {@const active = getFilters().persons.has(person)}
          {@const currentCount = getStats().personCounts[person] ?? 0}
          <button onclick={() => togglePerson(person)} class="group flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-all {active ? 'bg-[var(--color-violet)]/10 text-[var(--color-violet)]' : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-elevated)]'}">
            <span class="truncate flex-1">{person}</span>
            <span class="text-xs tabular-nums text-[var(--color-text-muted)]">{currentCount}</span>
            {#if active}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="shrink-0 text-[var(--color-violet)]"><polyline points="20 6 9 17 4 12"/></svg>
            {/if}
          </button>
        {/each}
      </div>
    {/if}
  </section>

  <section class="mb-5">
    <button onclick={() => toggle('lang')} class="mb-2 flex w-full cursor-pointer items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">
      {t('filter.language')}
      <svg class="transition-transform {collapsed.lang ? '-rotate-90' : ''}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
    </button>
    {#if !collapsed.lang}
      <div class="flex flex-wrap gap-1.5">
        {#each languages as lang}
          {@const active = getFilters().languages.has(lang)}
          {@const count = getStats().langCounts[lang] ?? 0}
          <button onclick={() => toggleLanguage(lang)} class="cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-all {active ? 'border-[var(--color-amber)] bg-[var(--color-amber)]/15 text-[var(--color-amber)]' : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-text-muted)]'}">
            {t(`lang.${lang}`)}
            <span class="ml-1 tabular-nums opacity-60">{count}</span>
          </button>
        {/each}
      </div>
    {/if}
  </section>

  <section class="mb-5">
    <button onclick={() => toggle('views')} class="mb-2 flex w-full cursor-pointer items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">
      {t('filter.min_views')}
      <svg class="transition-transform {collapsed.views ? '-rotate-90' : ''}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
    </button>
    {#if !collapsed.views}
      <div class="px-1">
        <input type="range" min="0" max="5000" step="100" value={getFilters().minViews} oninput={(e) => setMinViews(Number((e.target as HTMLInputElement).value))} class="w-full accent-[var(--color-amber)]" />
        <div class="mt-1 flex justify-between text-xs text-[var(--color-text-muted)]">
          <span>0</span>
          <span class="font-medium text-[var(--color-text-secondary)]">{getFilters().minViews > 0 ? `≥ ${getFilters().minViews.toLocaleString()}` : t('filter.all')}</span>
          <span>5k</span>
        </div>
      </div>
    {/if}
  </section>

  <section>
    <button onclick={() => toggle('date')} class="mb-2 flex w-full cursor-pointer items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">
      {t('filter.date_range')}
      <svg class="transition-transform {collapsed.date ? '-rotate-90' : ''}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
    </button>
    {#if !collapsed.date}
      <div class="flex flex-col gap-2">
        <input type="date" value={getFilters().dateRange[0]} oninput={(e) => setDateRange([(e.target as HTMLInputElement).value, getFilters().dateRange[1]])} class="rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-2 py-1.5 text-xs text-[var(--color-text-secondary)] outline-none focus:border-[var(--color-amber)]" />
        <input type="date" value={getFilters().dateRange[1]} oninput={(e) => setDateRange([getFilters().dateRange[0], (e.target as HTMLInputElement).value])} class="rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-2 py-1.5 text-xs text-[var(--color-text-secondary)] outline-none focus:border-[var(--color-amber)]" />
      </div>
    {/if}
  </section>
</aside>
