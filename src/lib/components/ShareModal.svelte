<script lang="ts">
  import type { Card } from '$lib/types';
  import type { OgState } from '$lib/stores/deckSession.svelte';
  import { browser } from '$app/environment';
  import BaseModal from './BaseModal.svelte';
  import IconClipboard from '@tabler/icons-svelte/icons/clipboard';
  import IconDownload from '@tabler/icons-svelte/icons/download';
  import IconSun from '@tabler/icons-svelte/icons/sun';
  import IconMoon from '@tabler/icons-svelte/icons/moon';
  import {
    generateDeckImage,
    downloadCanvasAsImage,
    copyCanvasToClipboard,
    type DeckImageTheme,
  } from '$lib/utils/deckImageExport';

  interface Props {
    isOpen: boolean;
    onClose: () => void;
    deckName: string;
    mainDeck: Card[];
    lrigDeck: Card[];
    deckId: string | null;
    ownerAtName: string | null;
    currentSlug: string | null;
    isPublic: boolean;
    ogState: OgState;
    isLoggedIn: boolean;
    rotateLandscape: boolean;
    onSetPublic: (next: boolean) => void | Promise<void>;
    onUpdateSlug: (slug: string) => Promise<{ ok: boolean; error?: string; slug?: string }>;
  }

  let {
    isOpen,
    onClose,
    deckName,
    mainDeck,
    lrigDeck,
    deckId,
    ownerAtName,
    currentSlug,
    isPublic,
    ogState,
    isLoggedIn,
    rotateLandscape,
    onSetPublic,
    onUpdateSlug,
  }: Props = $props();

  let isExporting = $state(false);
  let publishing = $state(false);
  let copied = $state(false);

  let savedSlug = $state('');
  let editSlug = $state('');
  let slugSaving = $state(false);
  let slugError = $state('');
  let editingSlug = $state(false);

  $effect(() => {
    const s = currentSlug ?? deckId ?? '';
    savedSlug = s;
    editSlug = s;
    editingSlug = false;
    slugError = '';
  });

  let publicUrl = $derived(
    browser && savedSlug && ownerAtName ? `${location.origin}/@${ownerAtName}/${savedSlug}` : '',
  );

  async function saveSlug() {
    if (slugSaving || editSlug === savedSlug) {
      editingSlug = false;
      return;
    }
    slugSaving = true;
    slugError = '';
    const res = await onUpdateSlug(editSlug);
    if (res.ok) {
      savedSlug = res.slug ?? editSlug;
      editSlug = savedSlug;
      editingSlug = false;
    } else {
      slugError = res.error ?? '変更できませんでした。';
    }
    slugSaving = false;
  }

  async function togglePublish() {
    if (publishing) return;
    publishing = true;
    try {
      await onSetPublic(!isPublic);
    } finally {
      publishing = false;
    }
  }

  async function copyLink() {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      copied = true;
      setTimeout(() => {
        copied = false;
      }, 1500);
    } catch {
      copied = false;
    }
  }

  let imageCols = $state<8 | 10>(8);
  let imageTheme = $state<DeckImageTheme>('dark');

  const imageOptions = () => ({
    rotateLandscape,
    columns: imageCols,
    theme: imageTheme,
  });

  async function handleExportImage(format: 'png' | 'jpg') {
    if (isExporting || mainDeck.length === 0) return;
    isExporting = true;
    try {
      const canvas = await generateDeckImage(deckName, mainDeck, lrigDeck, imageOptions());
      downloadCanvasAsImage(canvas, `${deckName || 'deck'}.${format}`, format);
    } catch (error) {
      console.error('Failed to export image:', error);
      alert('画像のエクスポートに失敗しました。');
    } finally {
      isExporting = false;
    }
  }

  async function handleCopyToClipboard() {
    if (isExporting || mainDeck.length === 0) return;
    isExporting = true;
    try {
      const canvas = await generateDeckImage(deckName, mainDeck, lrigDeck, imageOptions());
      await copyCanvasToClipboard(canvas);
      alert('画像をクリップボードにコピーしました。');
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      alert('クリップボードへのコピーに失敗しました。');
    } finally {
      isExporting = false;
    }
  }
</script>

<BaseModal {isOpen} {onClose} title="シェア">
  <div data-suisou-layout="stack gap-3">
    <div>
      <h4 data-suisou-text="fs-14 fw-700" class="sec-head">デッキを公開</h4>
      {#if !isLoggedIn}
        <p data-suisou-text="fs-12" data-suisou="note">ログインするとデッキを公開・共有できます。</p>
      {:else if !deckId}
        <p data-suisou-text="fs-12" data-suisou="note">デッキを保存すると公開・共有できます。</p>
      {:else}
        <label data-suisou-layout="row between" data-suisou="note">
          このデッキを公開する
          <input
            type="checkbox"
            checked={isPublic}
            onchange={togglePublish}
            disabled={publishing}
          />
        </label>
        {#if isPublic}
          {#if publicUrl}
            <div class="sec" data-suisou-item="field">
              <input type="text" readonly value={publicUrl} data-suisou-text="fs-12" class="pick-all"/>
              <button type="button" onclick={copyLink} disabled={ogState === 'drawing'} data-suisou-button data-suisou-text="fs-12" class="fix">
                <IconClipboard size={16} />
                {copied ? 'コピー済' : 'コピー'}
              </button>
            </div>

            {#if ogState === 'drawing'}
              <p class="sec-xs" data-suisou-text="fs-12" data-suisou="note">リンクのカードの画像を作っています…</p>
            {:else if ogState === 'failed'}
              <p class="sec-xs" data-suisou-text="fs-12" data-suisou="warning">リンクのカードの画像を作れませんでした。wixdex のロゴの画像で表示されます。</p>
            {/if}

            {#if editingSlug}
              <div class="sec-sm">
                <div data-suisou-item="field">
                  <span data-suisou-text="fs-12">/@{ownerAtName}/</span>
                  <input type="text" bind:value={editSlug} autocapitalize="none" autocomplete="off" spellcheck="false" data-suisou-text="fs-12"/>
                  <button type="button" onclick={saveSlug} disabled={slugSaving} data-suisou-button="outline" data-suisou-text="fs-12" data-suisou="accent" class="fix">
                    {slugSaving ? '...' : '保存'}
                  </button>
                </div>
                {#if slugError}
                  <p class="sec-xs" data-suisou-text="fs-12" data-suisou="error">{slugError}</p>
                {/if}
              </div>
            {:else}
              <div data-suisou-layout="row between" class="sec-xs">
                <p data-suisou-text="fs-12" data-suisou="note">
                  リンクを知っている人がこのデッキを閲覧できます。
                </p>
                <button type="button" onclick={() => (editingSlug = true)} data-suisou-button data-suisou-text="fs-12" class="fix">
                  URLを編集
                </button>
              </div>
            {/if}
          {:else}
            <p class="sec" data-suisou-text="fs-12" data-suisou="warning">
              共有URLを発行するには
              <a href="/settings" data-suisou-text="link">設定</a>でユーザー名を決めてください。
            </p>
          {/if}
        {/if}
      {/if}
    </div>

    <div data-suisou="bd-top" class="sec-block">
      <h4 data-suisou-text="fs-14 fw-700" class="sec-head">画像エクスポート</h4>

      <div data-suisou-layout="row" class="row-gap">
        <div data-suisou-tray data-suisou-layout="row gap-0">
          <button
            type="button"
            data-suisou-button
            data-suisou-layout="grow"
            aria-pressed={imageCols === 8}
            onclick={() => (imageCols = 8)}>8列</button
          >
          <button
            type="button"
            data-suisou-button
            data-suisou-layout="grow"
            aria-pressed={imageCols === 10}
            onclick={() => (imageCols = 10)}>10列</button
          >
        </div>
        <div data-suisou-tray data-suisou-layout="row gap-0">
          <button
            type="button"
            data-suisou-button
            data-suisou-layout="grow"
            aria-pressed={imageTheme === 'dark'}
            onclick={() => (imageTheme = 'dark')}
          >
            <IconMoon size={16} /> ダーク
          </button>
          <button
            type="button"
            data-suisou-button
            data-suisou-layout="grow"
            aria-pressed={imageTheme === 'light'}
            onclick={() => (imageTheme = 'light')}
          >
            <IconSun size={16} /> ライト
          </button>
        </div>
      </div>

      <div data-suisou-tray data-suisou-layout="row gap-0">
        <div data-suisou-layout="row grow middle" data-suisou-text="fw-500">ダウンロード</div>
        <button
          type="button"
          data-suisou-button="icon"
          onclick={handleCopyToClipboard}
          disabled={isExporting || mainDeck.length === 0}
          title="クリップボードにコピー"
        >
          <IconClipboard />
        </button>
        <button
          type="button"
          data-suisou-button="icon"
          onclick={() => handleExportImage('jpg')}
          disabled={isExporting || mainDeck.length === 0}
          title="JPGでダウンロード"
        >
          <IconDownload />
        </button>
      </div>

      {#if mainDeck.length === 0}
        <p class="sec" data-suisou-text="fs-12" data-suisou="warning">※デッキにカードを追加してください</p>
      {/if}
      {#if isExporting}
        <p class="sec" data-suisou-text="fs-12" data-suisou="note">生成中...</p>
      {/if}
    </div>

    <div data-suisou="bd-top" class="sec-block">
      <p data-suisou-text="fs-12" data-suisou="note">リスト式、テキストエクスポートは今後実装予定です。</p>
    </div>
  </div>
</BaseModal>

<style>
  .sec {
    margin-block-start: 12px;
  }
  .sec-sm {
    margin-block-start: var(--suisou-space-2);
  }
  .sec-xs {
    margin-block-start: var(--suisou-space-1);
  }
  .sec-head {
    margin-block-end: var(--suisou-space-2);
  }
  .sec-block {
    padding-block-start: var(--suisou-space-3);
  }
  .row-gap {
    margin-block-end: var(--suisou-space-3);
  }
  .fix {
    flex: none;
  }
  .fix:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .pick-all {
    user-select: all;
  }
</style>
