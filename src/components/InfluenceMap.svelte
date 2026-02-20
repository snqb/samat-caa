<script lang="ts">
  import { t } from '../lib/i18n.svelte'
  import { getStats, getCountryLinks, toggleCountry, getFilters } from '../lib/store.svelte'

  let width = $state(800)
  let height = $state(600)
  let container: HTMLDivElement

  const COUNTRY_ANGLES: Record<string, number> = {
    'Казахстан': -60, 'Узбекистан': -130, 'Таджикистан': -170,
    'Туркменистан': 170, 'Россия': -30, 'Китай': 30,
    'Монголия': 60, 'Турция': 150, 'США': 110,
  }

  const COUNTRY_SHORT: Record<string, string> = {
    'Кыргызстан': 'KG', 'Казахстан': 'KZ', 'Узбекистан': 'UZ',
    'Таджикистан': 'TJ', 'Туркменистан': 'TM', 'Россия': 'RU',
    'Китай': 'CN', 'Монголия': 'MN', 'Турция': 'TR', 'США': 'US',
  }

  interface NodeData { name: string; short: string; count: number; x: number; y: number; r: number; isCenter: boolean }

  function getNodes(): NodeData[] {
    const cx = width / 2, cy = height / 2
    const maxRadius = Math.min(width, height) * 0.38
    const counts = getStats().countryCounts
    const maxCount = Math.max(...Object.values(counts), 1)
    const result: NodeData[] = []

    result.push({ name: 'Кыргызстан', short: 'KG', count: counts['Кыргызстан'] ?? 0, x: cx, y: cy, r: 42, isCenter: true })

    for (const [country, angle] of Object.entries(COUNTRY_ANGLES)) {
      const count = counts[country] ?? 0
      if (count === 0) continue
      const rad = (angle * Math.PI) / 180
      const ratio = count / maxCount
      const dist = maxRadius * (0.45 + 0.5 * (1 - ratio))
      const r = Math.max(10, 10 + 26 * Math.sqrt(ratio))
      result.push({ name: country, short: COUNTRY_SHORT[country] ?? country.slice(0, 2), count, x: cx + Math.cos(rad) * dist, y: cy + Math.sin(rad) * dist, r, isCenter: false })
    }
    return result
  }

  function getLinks(nodes: NodeData[]) {
    const nodeMap = new Map(nodes.map(n => [n.name, n]))
    return getCountryLinks()
      .filter(l => nodeMap.has(l.source) && nodeMap.has(l.target))
      .map(l => ({ ...l, x1: nodeMap.get(l.source)!.x, y1: nodeMap.get(l.source)!.y, x2: nodeMap.get(l.target)!.x, y2: nodeMap.get(l.target)!.y }))
  }

  let hoveredCountry = $state<string | null>(null)

  function isHighlighted(name: string, links: ReturnType<typeof getLinks>): boolean {
    if (!hoveredCountry) return true
    if (name === hoveredCountry) return true
    return links.some(l => (l.source === hoveredCountry && l.target === name) || (l.target === hoveredCountry && l.source === name))
  }

  $effect(() => {
    if (!container) return
    const ro = new ResizeObserver(entries => { for (const e of entries) { width = e.contentRect.width; height = e.contentRect.height } })
    ro.observe(container)
    return () => ro.disconnect()
  })
</script>

<div class="flex flex-1 flex-col overflow-hidden">
  <div class="border-b border-[var(--color-border)] px-4 py-2">
    <h2 class="text-xs font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">{t('map.title')}</h2>
    <p class="mt-0.5 text-[11px] text-[var(--color-text-muted)]">{t('map.desc')}</p>
  </div>

  <div bind:this={container} class="relative flex-1" style="min-height: 500px">
    {#if true}
    {@const nodes = getNodes()}
    {@const links = getLinks(nodes)}
    {@const maxLinkWeight = Math.max(...links.map(l => l.weight), 1)}
    <svg {width} {height} class="absolute inset-0">
      {#each [0.25, 0.5, 0.75] as pct}
        <circle cx={width / 2} cy={height / 2} r={Math.min(width, height) * 0.38 * pct} fill="none" stroke="var(--color-border-subtle)" stroke-width="1" stroke-dasharray="4,8" opacity="0.4" />
      {/each}

      {#each links as link}
        {@const op = hoveredCountry ? (isHighlighted(link.source, links) && isHighlighted(link.target, links) ? 0.6 : 0.05) : 0.15 + 0.45 * (link.weight / maxLinkWeight)}
        <line x1={link.x1} y1={link.y1} x2={link.x2} y2={link.y2} stroke="var(--color-lake)" stroke-width={1 + 3 * (link.weight / maxLinkWeight)} opacity={op} />
        {#if link.weight > 20 && (!hoveredCountry || (isHighlighted(link.source, links) && isHighlighted(link.target, links)))}
          <text x={(link.x1 + link.x2) / 2} y={(link.y1 + link.y2) / 2} text-anchor="middle" dominant-baseline="middle" class="fill-[var(--color-text-muted)] text-[9px] tabular-nums" opacity={hoveredCountry ? 0.9 : 0.5}>{link.weight}</text>
        {/if}
      {/each}

      {#each nodes as node}
        {@const highlighted = isHighlighted(node.name, links)}
        {@const active = getFilters().countries.has(node.name)}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <g
          class="cursor-pointer"
          opacity={highlighted ? 1 : 0.15}
          onmouseenter={() => hoveredCountry = node.name}
          onmouseleave={() => hoveredCountry = null}
          onclick={() => toggleCountry(node.name)}
          role="button"
          tabindex="0"
          onkeydown={(e) => { if (e.key === 'Enter') toggleCountry(node.name) }}
        >
          {#if node.isCenter || active}
            <circle cx={node.x} cy={node.y} r={node.r + 8} fill={node.isCenter ? 'var(--color-amber)' : 'var(--color-lake)'} opacity="0.12" />
          {/if}
          <circle cx={node.x} cy={node.y} r={node.r} fill={node.isCenter ? 'var(--color-amber)' : active ? 'var(--color-lake)' : 'var(--color-bg-card)'} stroke={node.isCenter ? 'var(--color-amber)' : active ? 'var(--color-lake)' : 'var(--color-border)'} stroke-width={active ? 2 : 1} class="transition-all duration-200" />
          <text x={node.x} y={node.y - (node.isCenter ? 6 : 2)} text-anchor="middle" dominant-baseline="middle" class="text-[11px] font-bold {node.isCenter ? 'fill-[var(--color-bg)]' : 'fill-[var(--color-text)]'}">{node.short}</text>
          <text x={node.x} y={node.y + 10} text-anchor="middle" dominant-baseline="middle" class="fill-[var(--color-text-muted)] text-[9px] tabular-nums">{node.count}</text>
          {#if hoveredCountry === node.name}
            <text x={node.x} y={node.y - node.r - 8} text-anchor="middle" class="fill-[var(--color-text)] text-xs font-medium">{node.name}</text>
          {/if}
        </g>
      {/each}
    </svg>
    {/if}
  </div>
</div>
