<script lang="ts">
  import { getPaginatedPosts, getFilteredPosts, getTotalPages, getCurrentPage, setCurrentPage, getSortBy, setSortBy, getSortDir, setSortDir } from '../lib/store.svelte'
  import PostCard from './PostCard.svelte'
  import StatsStrip from './StatsStrip.svelte'
  import { t } from '../lib/i18n.svelte'

  function toggleSort(field: 'date' | 'views') {
    if (getSortBy() === field) {
      setSortDir(getSortDir() === 'desc' ? 'asc' : 'desc')
    } else {
      setSortBy(field)
      setSortDir('desc')
    }
  }

  function prevPage() { if (getCurrentPage() > 0) setCurrentPage(getCurrentPage() - 1) }
  function nextPage() { if (getCurrentPage() < getTotalPages() - 1) setCurrentPage(getCurrentPage() + 1) }
</script>

<div class="flex min-h-0 flex-1 flex-col">
  <StatsStrip />
  <div class="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-2">
    <span class="text-xs text-[var(--color-text-muted)]">
      <span class="tabular-nums font-medium text-[var(--color-text-secondary)]">{getFilteredPosts().length.toLocaleString()}</span> {t('posts.count')}
    </span>
    <div class="flex items-center gap-2">
      <span class="text-[10px] text-[var(--color-text-muted)]">{t('posts.sort')}</span>
      <button
        onclick={() => toggleSort('date')}
        class="cursor-pointer rounded-md px-2 py-1 text-xs transition-colors {getSortBy() === 'date' ? 'bg-[var(--color-bg-card)] text-[var(--color-text)]' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'}"
      >
        {t('posts.date')} {getSortBy() === 'date' ? (getSortDir() === 'desc' ? '↓' : '↑') : ''}
      </button>
      <button
        onclick={() => toggleSort('views')}
        class="cursor-pointer rounded-md px-2 py-1 text-xs transition-colors {getSortBy() === 'views' ? 'bg-[var(--color-bg-card)] text-[var(--color-text)]' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'}"
      >
        {t('posts.views')} {getSortBy() === 'views' ? (getSortDir() === 'desc' ? '↓' : '↑') : ''}
      </button>
    </div>
  </div>

  <div class="min-h-0 flex-1 overflow-y-auto p-4">
    {#if getPaginatedPosts().length === 0}
      <div class="flex h-64 items-center justify-center text-[var(--color-text-muted)]">
        <div class="text-center">
          <p class="text-lg">{t('posts.empty')}</p>
          <p class="mt-1 text-sm">{t('posts.empty_hint')}</p>
        </div>
      </div>
    {:else}
      <div class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {#each getPaginatedPosts() as post (post.id)}
          <PostCard {post} />
        {/each}
      </div>
    {/if}

    {#if getTotalPages() > 1}
      <div class="mt-6 flex items-center justify-center gap-3">
        <button
          onclick={prevPage}
          disabled={getCurrentPage() === 0}
          class="cursor-pointer rounded-md border border-[var(--color-border)] px-3 py-1.5 text-xs text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-elevated)] disabled:cursor-not-allowed disabled:opacity-30"
        >
          {t('posts.prev')}
        </button>
        <span class="text-xs tabular-nums text-[var(--color-text-muted)]">
          {getCurrentPage() + 1} / {getTotalPages()}
        </span>
        <button
          onclick={nextPage}
          disabled={getCurrentPage() >= getTotalPages() - 1}
          class="cursor-pointer rounded-md border border-[var(--color-border)] px-3 py-1.5 text-xs text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-elevated)] disabled:cursor-not-allowed disabled:opacity-30"
        >
          {t('posts.next')}
        </button>
      </div>
    {/if}
  </div>
</div>
