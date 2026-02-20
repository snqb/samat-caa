<script lang="ts">
  import { t } from '../lib/i18n.svelte'
  import { getAllPosts, toggleTopic, getFilters } from '../lib/store.svelte'
  import { TOPIC_COLORS } from '../lib/types'
  import type { Topic } from '../lib/types'

  const TOPICS: Topic[] = ['history', 'geopolitics', 'politics', 'economics', 'identity', 'culture']
  const YEARS = ['2022', '2023', '2024', '2025']

  let hoveredCell = $state<{ topic: Topic; year: string } | null>(null)

  // Views heatmap
  function getHeatmapData(): { topic: Topic; year: string; avgViews: number; count: number; maxViews: number }[][] {
    const posts = getAllPosts()
    let globalMax = 0
    const grid = TOPICS.map(topic => {
      return YEARS.map(year => {
        const matching = posts.filter(p => p.topic === topic && p.date?.startsWith(year) && p.views)
        const views = matching.map(p => p.views ?? 0)
        const avg = views.length ? Math.round(views.reduce((a, b) => a + b, 0) / views.length) : 0
        const maxV = views.length ? Math.max(...views) : 0
        globalMax = Math.max(globalMax, avg)
        return { topic, year, avgViews: avg, count: matching.length, maxViews: maxV }
      })
    })
    // Normalize
    for (const row of grid) for (const cell of row) (cell as any).intensity = cell.avgViews / Math.max(globalMax, 1)
    return grid
  }

  // Country heatmap
  function getCountryHeatmap(): { country: string; year: string; count: number }[][] {
    const posts = getAllPosts()
    const countries = ['Казахстан', 'Узбекистан', 'Китай', 'США', 'Таджикистан', 'Россия', 'Турция']
    return countries.map(country => {
      return YEARS.map(year => {
        const count = posts.filter(p => p.date?.startsWith(year) && p.countries.includes(country)).length
        return { country, year, count }
      })
    })
  }

  // Person heatmap
  function getPersonHeatmap(): { person: string; year: string; count: number }[][] {
    const posts = getAllPosts()
    const persons = ['Жапаров', 'Путин', 'Ташиев', 'Эрдоган', 'Токаев', 'Чингисхан']
    return persons.map(person => {
      return YEARS.map(year => {
        const count = posts.filter(p => p.date?.startsWith(year) && p.persons.includes(person)).length
        return { person, year, count }
      })
    })
  }

  function intensity(val: number, max: number): number {
    return max > 0 ? val / max : 0
  }

  import { getTheme } from '../lib/store.svelte'

  function heatColor(t: number): string {
    if (getTheme() === 'light') {
      // Light: cream → warm amber/brown
      const r = Math.round(245 - t * 100)
      const g = Math.round(240 - t * 120)
      const b = Math.round(230 - t * 150)
      return `rgb(${r}, ${g}, ${b})`
    }
    // Dark: deep navy → amber
    const r = Math.round(10 + t * 219)
    const g = Math.round(14 + t * 147)
    const b = Math.round(26 + t * 62)
    return `rgb(${r}, ${g}, ${b})`
  }
</script>

<div class="flex flex-1 flex-col overflow-y-auto">
  <div class="border-b border-[var(--color-border)] px-4 py-2">
    <h2 class="text-xs font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">{t('heatmap.title')}</h2>
    <p class="mt-0.5 text-[11px] text-[var(--color-text-muted)]">{t('heatmap.desc')}</p>
  </div>

  <div class="flex-1 space-y-8 p-6">
    <!-- Topic × Year: Average Views -->
    <section>
      <h3 class="mb-3 text-sm font-medium text-[var(--color-text)]">{t('heatmap.topic_year')}</h3>
      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr>
              <th class="w-32 pb-2 text-left text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]"></th>
              {#each YEARS as year}
                <th class="pb-2 text-center text-xs text-[var(--color-text-muted)]">{year}</th>
              {/each}
            </tr>
          </thead>
          <tbody>
            {#each getHeatmapData() as row, ri}
              <tr>
                <td class="py-1 pr-3 text-sm text-[var(--color-text-secondary)]">
                  <span class="mr-1.5 inline-block h-2 w-2 rounded-full" style="background: {TOPIC_COLORS[TOPICS[ri]]}"></span>
                  {t(`topic.${TOPICS[ri]}`)}
                </td>
                {#each row as cell, ci}
                  <td class="p-1">
                    <div
                      class="flex h-14 cursor-pointer items-center justify-center rounded-md text-center transition-all duration-150 hover:ring-2 hover:ring-[var(--color-amber)]/50"
                      style="background: {heatColor((cell as any).intensity ?? 0)}"
                      onmouseenter={() => hoveredCell = { topic: cell.topic, year: cell.year }}
                      onmouseleave={() => hoveredCell = null}
                      role="button"
                      tabindex="0"
                    >
                      <div>
                        <div class="text-sm font-bold tabular-nums text-[var(--color-text)]">{cell.avgViews.toLocaleString()}</div>
                        <div class="text-[9px] text-[var(--color-text-muted)]">{cell.count} {t('heatmap.posts_count')}</div>
                      </div>
                    </div>
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>

    <!-- Country × Year -->
    <section>
      <h3 class="mb-3 text-sm font-medium text-[var(--color-text)]">{t('heatmap.country_year')}</h3>
      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr>
              <th class="w-32 pb-2 text-left text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]"></th>
              {#each YEARS as year}
                <th class="pb-2 text-center text-xs text-[var(--color-text-muted)]">{year}</th>
              {/each}
            </tr>
          </thead>
          <tbody>
            {#each getCountryHeatmap() as row}
              {@const maxCount = Math.max(...row.map(c => c.count), 1)}
              <tr>
                <td class="py-1 pr-3 text-sm text-[var(--color-text-secondary)]">{row[0].country}</td>
                {#each row as cell}
                  <td class="p-1">
                    <div
                      class="flex h-12 items-center justify-center rounded-md transition-all duration-150 hover:ring-2 hover:ring-[var(--color-lake)]/50"
                      style="background: {heatColor(intensity(cell.count, maxCount) * 0.8)}"
                    >
                      <span class="text-sm font-medium tabular-nums text-[var(--color-text)]">{cell.count}</span>
                    </div>
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>

    <!-- Person × Year -->
    <section>
      <h3 class="mb-3 text-sm font-medium text-[var(--color-text)]">{t('heatmap.person_year')}</h3>
      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr>
              <th class="w-32 pb-2 text-left text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]"></th>
              {#each YEARS as year}
                <th class="pb-2 text-center text-xs text-[var(--color-text-muted)]">{year}</th>
              {/each}
            </tr>
          </thead>
          <tbody>
            {#each getPersonHeatmap() as row}
              {@const maxCount = Math.max(...row.map(c => c.count), 1)}
              <tr>
                <td class="py-1 pr-3 text-sm text-[var(--color-violet)]">{row[0].person}</td>
                {#each row as cell}
                  <td class="p-1">
                    <div
                      class="flex h-12 items-center justify-center rounded-md transition-all duration-150 hover:ring-2 hover:ring-[var(--color-violet)]/50"
                      style="background: {heatColor(intensity(cell.count, maxCount) * 0.7)}"
                    >
                      <span class="text-sm font-medium tabular-nums text-[var(--color-text)]">{cell.count}</span>
                    </div>
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
  </div>
</div>
