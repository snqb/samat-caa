<script lang="ts">
  import { t } from '../lib/i18n.svelte'
  import * as d3 from 'd3'
  import { getStats, getPersonCountryLinks, getCountryLinks, toggleCountry, togglePerson } from '../lib/store.svelte'

  let svgEl: SVGSVGElement
  let width = $state(800)
  let height = $state(600)
  let container: HTMLDivElement

  interface GNode { id: string; type: 'country' | 'person'; count: number; x?: number; y?: number; fx?: number | null; fy?: number | null }
  interface GLink { source: string | GNode; target: string | GNode; weight: number }

  let simulation: d3.Simulation<GNode, GLink> | null = null

  $effect(() => {
    if (!container) return
    const ro = new ResizeObserver(entries => { for (const e of entries) { width = e.contentRect.width; height = e.contentRect.height } })
    ro.observe(container)
    return () => { ro.disconnect(); simulation?.stop() }
  })

  $effect(() => {
    if (!svgEl || width < 100 || height < 100) return

    const stats = getStats()
    const pcLinks = getPersonCountryLinks()
    const cLinks = getCountryLinks()

    const nodeMap = new Map<string, GNode>()
    const links: GLink[] = []

    for (const [country, count] of Object.entries(stats.countryCounts)) {
      nodeMap.set(country, { id: country, type: 'country', count })
    }
    for (const [person, count] of Object.entries(stats.personCounts)) {
      if (count >= 2) nodeMap.set(person, { id: person, type: 'person', count })
    }
    for (const link of pcLinks) {
      if (nodeMap.has(link.person) && nodeMap.has(link.country) && link.weight >= 3) {
        links.push({ source: link.person, target: link.country, weight: link.weight })
      }
    }
    for (const link of cLinks.slice(0, 15)) {
      if (nodeMap.has(link.source) && nodeMap.has(link.target)) {
        links.push({ source: link.source, target: link.target, weight: link.weight })
      }
    }

    const nodes = [...nodeMap.values()]
    const maxCount = Math.max(...nodes.map(n => n.count), 1)
    const maxWeight = Math.max(...links.map(l => l.weight), 1)

    const svg = d3.select(svgEl)
    svg.selectAll('*').remove()

    const defs = svg.append('defs')
    const filter = defs.append('filter').attr('id', 'glow')
    filter.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'blur')
    filter.append('feMerge').selectAll('feMergeNode').data(['blur', 'SourceGraphic']).enter().append('feMergeNode').attr('in', (d: string) => d)

    const g = svg.append('g')
    svg.call(d3.zoom<SVGSVGElement, unknown>().scaleExtent([0.3, 4]).on('zoom', (e) => g.attr('transform', e.transform)))

    const linkSel = g.append('g').selectAll('line').data(links).join('line')
      .attr('stroke', (d: GLink) => {
        const s = typeof d.source === 'string' ? nodeMap.get(d.source) : d.source
        const t = typeof d.target === 'string' ? nodeMap.get(d.target) : d.target
        return (s?.type === 'person' || t?.type === 'person') ? 'var(--color-violet)' : 'var(--color-lake)'
      })
      .attr('stroke-opacity', 0.2)
      .attr('stroke-width', (d: GLink) => 0.5 + 3 * (d.weight / maxWeight))

    const nodeSel = g.append('g').selectAll<SVGGElement, GNode>('g').data(nodes).join('g')
      .attr('cursor', 'pointer')
      .on('click', (_e: MouseEvent, d: GNode) => { d.type === 'country' ? toggleCountry(d.id) : togglePerson(d.id) })
      .call(d3.drag<SVGGElement, GNode>()
        .on('start', (e, d) => { if (!e.active) simulation?.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y })
        .on('drag', (e, d) => { d.fx = e.x; d.fy = e.y })
        .on('end', (e, d) => { if (!e.active) simulation?.alphaTarget(0); d.fx = null; d.fy = null })
      )

    nodeSel.append('circle')
      .attr('r', (d: GNode) => 8 + 28 * (d.count / maxCount))
      .attr('fill', (d: GNode) => d.type === 'country' ? 'var(--color-bg-card)' : 'var(--color-bg-card)')
      .attr('stroke', (d: GNode) => d.type === 'country' ? 'var(--color-lake)' : 'var(--color-violet)')
      .attr('stroke-width', 1.5)

    nodeSel.append('text')
      .text((d: GNode) => d.id)
      .attr('text-anchor', 'middle')
      .attr('dy', (d: GNode) => -(12 + 28 * (d.count / maxCount)))
      .attr('fill', (d: GNode) => d.type === 'country' ? 'var(--color-lake)' : 'var(--color-violet)')
      .attr('font-size', '11px').attr('font-weight', '500')

    nodeSel.append('text')
      .text((d: GNode) => d.count.toString())
      .attr('text-anchor', 'middle').attr('dy', '4')
      .attr('fill', 'var(--color-text-muted)').attr('font-size', '10px')

    nodeSel
      .on('mouseenter', function(_e: MouseEvent, d: GNode) {
        d3.select(this).select('circle').attr('filter', 'url(#glow)').attr('stroke-width', 2.5)
        linkSel.attr('stroke-opacity', (l: GLink) => {
          const sid = typeof l.source === 'string' ? l.source : l.source.id
          const tid = typeof l.target === 'string' ? l.target : l.target.id
          return (sid === d.id || tid === d.id) ? 0.7 : 0.05
        })
      })
      .on('mouseleave', function() {
        d3.select(this).select('circle').attr('filter', null).attr('stroke-width', 1.5)
        linkSel.attr('stroke-opacity', 0.2)
      })

    simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id((d: any) => d.id).distance(120).strength(0.4))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => 12 + 28 * (d.count / maxCount) + 5))
      .on('tick', () => {
        linkSel.attr('x1', (d: any) => d.source.x).attr('y1', (d: any) => d.source.y).attr('x2', (d: any) => d.target.x).attr('y2', (d: any) => d.target.y)
        nodeSel.attr('transform', (d: GNode) => `translate(${d.x},${d.y})`)
      })
  })
</script>

<div class="flex flex-1 flex-col overflow-hidden">
  <div class="border-b border-[var(--color-border)] px-4 py-2">
    <h2 class="text-xs font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">{t('network.title')}</h2>
    <p class="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
      <span class="text-[var(--color-lake)]">●</span> {t('network.desc_countries')} &nbsp;
      <span class="text-[var(--color-violet)]">●</span> {t('network.desc_persons')} &nbsp;
      · {t('network.desc_actions')}
    </p>
  </div>
  <div bind:this={container} class="relative flex-1" style="min-height: 500px">
    <svg bind:this={svgEl} {width} {height} class="absolute inset-0"></svg>
  </div>
</div>
