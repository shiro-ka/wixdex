<script lang="ts">
  import '../app.css';
  import { onMount } from 'svelte';
  import { pwaInfo } from 'virtual:pwa-info';
  import { page } from '$app/state';

  let { children } = $props();

  const webManifestLink = pwaInfo ? pwaInfo.webManifest.linkTag : '';
  let ogImage = $derived(page.data.ogImage ?? 'https://wixdex.cards/og.png');
  let ogImageAlt = $derived(page.data.ogImageAlt ?? 'wixdex — WIXOSS デッキビルダー');

  onMount(async () => {
    const { registerSW } = await import('virtual:pwa-register');
    registerSW({ immediate: true });
  });
</script>

<svelte:head>
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- vite-pwa 生成の信頼済みタグ -->
  {@html webManifestLink}
  <meta property="og:image" content={ogImage} />
  <meta property="og:image:alt" content={ogImageAlt} />
  <meta name="twitter:image" content={ogImage} />
</svelte:head>

{@render children()}
