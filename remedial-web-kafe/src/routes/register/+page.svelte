<script lang="ts">
  import { goto } from "$app/navigation";
  import { registerAkun, ApiError } from "#lib/api.ts";

  let email = $state("");
  let password = $state("");
  let konfirmasi = $state("");
  let pesan = $state("");
  let berhasil = $state(false);
  let mengirim = $state(false);

  async function kirim(event: SubmitEvent) {
    event.preventDefault();
    pesan = "";
    berhasil = false;

    if (!email.trim()) {
      pesan = "Email wajib diisi.";
      return;
    }
    if (password.length < 6) {
      pesan = "Password minimal 6 karakter.";
      return;
    }
    if (password !== konfirmasi) {
      pesan = "Konfirmasi password tidak sama.";
      return;
    }

    mengirim = true;
    try {
      await registerAkun(email, password);
      berhasil = true;
      pesan = "Registrasi berhasil. Mengalihkan ke halaman masuk...";
      setTimeout(() => goto("/login"), 1200);
    } catch (e) {
      pesan = e instanceof ApiError ? e.message : "Terjadi kesalahan tak terduga.";
    } finally {
      mengirim = false;
    }
  }
</script>

<svelte:head>
  <title>Daftar Akun · Kafe Kampus</title>
</svelte:head>

<div class="auth-wrap">
  <div class="auth-card">
    <div class="auth-head">
      <h1>Daftar Akun</h1>
      <p>Buat akun pengelola untuk masuk ke dashboard admin.</p>
    </div>
    <form onsubmit={kirim} novalidate class="form-login">
      <label>
        Email
        <input type="email" bind:value={email} placeholder="nama@kafe.com" />
      </label>
      <label>
        Password
        <input type="password" bind:value={password} placeholder="Minimal 6 karakter" />
      </label>
      <label>
        Ulangi password
        <input type="password" bind:value={konfirmasi} placeholder="Ketik ulang password" />
      </label>
      <button type="submit" class="btn-submit" disabled={mengirim}>
        {mengirim ? "Memproses..." : "Buat akun"}
      </button>
    </form>
    {#if pesan}
      <p class={berhasil ? "sukses" : "galat"}>{pesan}</p>
    {/if}
    <p class="auth-alt">Sudah punya akun? <a href="/login">Masuk</a></p>
  </div>
</div>
