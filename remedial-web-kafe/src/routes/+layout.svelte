<script lang="ts">
  import "../app.css";
  import type { Snippet } from "svelte";
  import { sesi } from "#lib/auth.svelte.ts";

  let { children }: { children: Snippet } = $props();
</script>

<header class="navbar">
  <div class="nav-inner">
    <a href="/" class="brand">
      <span class="dot"></span>
      Kafe Kampus
    </a>
    <nav class="nav-links">
      <a href="/">Beranda</a>
      <a href="/menu">Katalog Menu</a>
      <a href="/admin/menu">Admin</a>
      {#if !sesi.token}
        <a href="/register">Daftar</a>
        <a href="/login" class="nav-cta">Masuk</a>
      {/if}
    </nav>
  </div>
</header>

<main class="container">
  {@render children()}
</main>
