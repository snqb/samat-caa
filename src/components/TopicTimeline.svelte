<script lang="ts">
  import { t } from '../lib/i18n.svelte'
  import { getTopicTimeline, toggleTopic, getFilters } from '../lib/store.svelte'
  import { TOPIC_COLORS } from '../lib/types'
  import type { Topic } from '../lib/types'

  let container: HTMLDivElement
  let width = $state(800)
  let height = $state(500)

  const TOPICS: Topic[] = ['history', 'geopolitics', 'politics', 'economics', 'identity', 'culture']
  const PAD = { top: 30, right: 20, bottom: 40, left: 44 }

  let hoveredMonth = $state<string | null>(null)

  function buildChart() {
    const data = getTopicTimeline()
    if (!data.length) return null

    const innerW = width - PAD.left - PAD.right
    const innerH = height - PAD.top - PAD.bottom

    const stacked = data.map(([month, counts]) => {
      const cum: number[] = []
      let acc = 0
      for (const t of TOPICS) { acc += counts[t] ?? 0; cum.push(acc) }
      return { month, values: counts, cumulative: cum }
    })

    const yMax = Math.max(...stacked.map(d => d.cumulative[d.cumulative.length - 1] ?? 0), 1)
    const xStep = innerW / Math.max(stacked.length - 1, 1)

    const paths: { topic: Topic; d: string; color: string }[] = []
    for (let ti = TOPICS.length - 1; ti >= 0; ti--) {
      const topic = TOPICS[ti]
      let pathD = ''
      for (let i = 0; i < stacked.length; i++) {
        const x = PAD.left + i * xStep
        const y = PAD.top + innerH - (innerH * (stacked[i].cumulative[ti] / yMax))
        pathD += (i === 0 ? 'M' : 'L') + `${x},${y}`
      }
      for (let i = stacked.length - 1; i >= 0; i--) {
        const x = PAD.left + i * xStep
        const bottomVal = ti > 0 ? stacked[i].cumulative[ti - 1] : 0
        const y = PAD.top + innerH - (innerH * (bottomVal / yMax))
        pathD += `L${x},${y}`
      }
      pathD += 'Z'
      paths.push({ topic, d: pathD, color: TOPIC_COLORS[topic] })
    }

    const xLabels = stacked.filter((_, i) => i % 3 === 0).map(d => ({
      label: d.month, x: PAD.left + stacked.indexOf(d) * xStep, y: height - 8,
    }))

    const yStep = Math.ceil(yMax / 5 / 10) * 10
    const yTicks: { value: number; y: number }[] = []
    for (let v = 0; v <= yMax; v += yStep) {
      yTicks.push({ value: v, y: PAD.top + innerH - (innerH * (v / yMax)) })
    }

    return { paths: paths.reverse(), xLabels, yTicks, stacked, xStep, innerH, yMax }
  }

  function getTooltip(chart: ReturnType<typeof buildChart>) {
    if (!hoveredMonth || !chart?.stacked) return null
    const d = chart.stacked.find(s => s.month === hoveredMonth)
    if (!d) return null
    const idx = chart.stacked.indexOf(d)
    return { month: d.month, values: d.values, x: PAD.left + idx * chart.xStep }
  }

  $effect(() => {
    if (!container) return
    const ro = new ResizeObserver(entries => { for (const e of entries) { width = e.contentRect.width; height = Math.max(e.contentRect.height, 400) } })
    ro.observe(container)
    return () => ro.disconnect()
  })
</script>

<div class="flex flex-1 flex-col overflow-hidden">
  <div class="border-b border-[var(--color-border)] px-4 py-2">
    <h2 class="text-xs font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">{t('timeline.title')}</h2>
    <p class="mt-0.5 text-[11px] text-[var(--color-text-muted)]">{t('timeline.desc')}</p>
  </div>

  <div class="flex flex-wrap items-center gap-3 border-b border-[var(--color-border-subtle)] px-4 py-2">
    {#each TOPICS as t}
      {@const active = getFilters().topics.size === 0 || getFilters().topics.has(t)}
      <button onclick={() => toggleTopic(t)} class="flex cursor-pointer items-center gap-1.5 text-xs transition-opacity {active ? '' : 'opacity-30'}">
        <span class="h-2 w-4 rounded-sm" style="background: {TOPIC_COLORS[t]}"></span>
        <span class="text-[var(--color-text-secondary)]">{t(`topic.${t}`)}</span>
      </button>
    {/each}
  </div>

  <div bind:this={container} class="relative flex-1" style="min-height: 400px">
    {#each [buildChart()].filter(Boolean) as chart}
      {@const tooltip = getTooltip(chart)}
      <svg {width} {height} class="absolute inset-0">
        {#each chart.yTicks as tick}
          <line x1={PAD.left} y1={tick.y} x2={width - PAD.right} y2={tick.y} stroke="var(--color-border-subtle)" stroke-width="1" />
          <text x={PAD.left - 6} y={tick.y} text-anchor="end" dominant-baseline="middle" class="fill-[var(--color-text-muted)] text-[10px] tabular-nums">{tick.value}</text>
        {/each}

        {#each chart.paths as area}
          <path d={area.d} fill={area.color} opacity="0.75" />
        {/each}

        {#each chart.xLabels as label}
          <text x={label.x} y={label.y} text-anchor="middle" class="fill-[var(--color-text-muted)] text-[10px]">{label.label}</text>
        {/each}

        {#each chart.stacked as point, i}
          <rect
            x={PAD.left + i * chart.xStep - chart.xStep / 2} y={PAD.top}
            width={chart.xStep} height={chart.innerH}
            fill="transparent" role="presentation"
            onmouseenter={() => hoveredMonth = point.month}
            onmouseleave={() => hoveredMonth = null}
          />
        {/each}

        {#if tooltip}
          <line x1={tooltip.x} y1={PAD.top} x2={tooltip.x} y2={PAD.top + chart.innerH} stroke="var(--color-text-muted)" stroke-width="1" stroke-dasharray="3,3" />
        {/if}
      </svg>

      {#if tooltip}
        <div class="pointer-events-none absolute rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2 shadow-xl" style="left: {Math.min(tooltip.x + 12, width - 180)}px; top: {PAD.top + 8}px">
          <p class="mb-1 text-xs font-medium text-[var(--color-text)]">{tooltip.month}</p>
          {#each TOPICS as t}
            {@const val = tooltip.values[t] ?? 0}
            {#if val > 0}
              <div class="flex items-center gap-2 text-[11px]">
                <span class="h-1.5 w-1.5 rounded-full" style="background: {TOPIC_COLORS[t]}"></span>
                <span class="text-[var(--color-text-secondary)]">{t(`topic.${t}`)}</span>
                <span class="ml-auto tabular-nums text-[var(--color-text-muted)]">{val}</span>
              </div>
            {/if}
          {/each}
        </div>
      {/if}
    {/each}
  </div>
</div>
