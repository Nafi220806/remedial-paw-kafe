<script lang="ts">
  import { onMount } from "svelte";
  import {
    listMenu,
    createMenu,
    updateMenu,
    deleteMenu,
    ApiError,
    type Menu,
    type KategoriMenu,
  } from "#lib/api.ts";

  let daftarMenu = $state<Menu[]>([]);
  let memuat = $state(true);
  let mengirim = $state(false);
  let pesan = $state("");
  let pesanGalat = $state(false);
  let galatField = $state<{ field: string; message: string }[]>([]);

  let editId = $state<number | null>(null);
  let nama = $state("");
  let kategori = $state<KategoriMenu>("Kopi");
  let harga = $state(15000);
  let stok = $state(10);

  function tampilkanGalat(e: unknown, cadangan: string) {
    pesanGalat = true;
    if (e instanceof ApiError) {
      pesan = e.message;
      galatField = e.errors;
    } else {
      pesan = cadangan;
    }
  }

  async function muat() {
    memuat = true;
    try {
      daftarMenu = await listMenu();
    } catch (e) {
      tampilkanGalat(e, "Gagal memuat daftar menu.");
    } finally {
      memuat = false;
    }
  }

  onMount(muat);

  function resetForm() {
    editId = null;
    nama = "";
    kategori = "Kopi";
    harga = 15000;
    stok = 10;
    galatField = [];
  }

  function mulaiEdit(item: Menu) {
    editId = item.id;
    nama = item.nama;
    kategori = item.kategori;
    harga = item.harga;
    stok = item.stok;
    pesan = "";
    pesanGalat = false;
    galatField = [];
  }

  async function simpan(event: SubmitEvent) {
    event.preventDefault();
    mengirim = true;
    pesan = "";
    pesanGalat = false;
    galatField = [];

    const payload = {
      nama,
      kategori,
      harga: Number(harga),
      stok: Number(stok),
    };

    try {
      if (editId !== null) {
        await updateMenu(editId, payload);
        pesan = "Menu berhasil diperbarui.";
      } else {
        await createMenu(payload);
        pesan = "Menu baru berhasil ditambahkan.";
      }
      resetForm();
      await muat();
    } catch (e) {
      tampilkanGalat(e, "Terjadi kesalahan tak terduga.");
    } finally {
      mengirim = false;
    }
  }

  async function hapus(id: number) {
    if (!confirm("Yakin ingin menghapus menu ini?")) return;
    pesan = "";
    pesanGalat = false;
    try {
      await deleteMenu(id);
      if (editId === id) resetForm();
      pesan = "Menu berhasil dihapus.";
      await muat();
    } catch (e) {
      tampilkanGalat(e, "Gagal menghapus menu.");
    }
  }

  // Kelola stok cepat: tambah/kurangi stok lewat PUT /api/menu/:id
  async function ubahStok(item: Menu, selisih: number) {
    const stokBaru = Math.max(0, item.stok + selisih);
    if (stokBaru === item.stok) return;
    pesan = "";
    pesanGalat = false;
    galatField = [];
    try {
      await updateMenu(item.id, {
        nama: item.nama,
        kategori: item.kategori,
        harga: item.harga,
        stok: stokBaru,
      });
      if (editId === item.id) stok = stokBaru;
      await muat();
    } catch (e) {
      tampilkanGalat(e, "Gagal memperbarui stok.");
    }
  }
</script>

<svelte:head>
  <title>Kelola Menu · Kafe Kampus</title>
</svelte:head>

<div class="admin-grid">
  <section class="panel form-panel">
    <h2>{editId !== null ? `Edit Menu #${editId}` : "Tambah Menu"}</h2>
    <form onsubmit={simpan} novalidate class="form-menu">
      <label>
        Nama Menu
        <input type="text" bind:value={nama} placeholder="Contoh: Es Kopi Susu" />
      </label>
      <label>
        Kategori
        <select bind:value={kategori}>
          <option value="Kopi">Kopi</option>
          <option value="Non-Kopi">Non-Kopi</option>
          <option value="Makanan">Makanan</option>
        </select>
      </label>
      <div class="row-2">
        <label>
          Harga (Rp)
          <input type="number" bind:value={harga} />
        </label>
        <label>
          Stok
          <input type="number" bind:value={stok} />
        </label>
      </div>
      <div class="aksi-form">
        <button type="submit" class="btn-primary" disabled={mengirim}>
          {#if mengirim}
            Menyimpan...
          {:else if editId !== null}
            Simpan Perubahan
          {:else}
            Tambah Menu
          {/if}
        </button>
        {#if editId !== null}
          <button type="button" class="btn-ghost" onclick={resetForm}>Batal</button>
        {/if}
      </div>
    </form>

    {#if pesan}
      <p class="pesan" class:is-error={pesanGalat}>{pesan}</p>
    {/if}
    {#if galatField.length > 0}
      <ul class="galat">
        {#each galatField as g (g.field + g.message)}
          <li><strong>{g.field}</strong>: {g.message}</li>
        {/each}
      </ul>
    {/if}
  </section>

  <section class="panel table-panel">
    <div class="panel-head">
      <h2>Daftar Menu</h2>
      <span class="count">{daftarMenu.length} item</span>
    </div>

    {#if memuat}
      <p class="muted">Memuat data menu...</p>
    {:else if daftarMenu.length === 0}
      <p class="muted">Belum ada menu di database.</p>
    {:else}
      <div class="table-wrap">
        <table class="tabel-menu">
          <thead>
            <tr>
              <th>Menu</th>
              <th>Harga</th>
              <th>Stok</th>
              <th class="right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {#each daftarMenu as item (item.id)}
              <tr class:editing={editId === item.id}>
                <td>
                  <div class="item-name">{item.nama}</div>
                  <div class="item-cat">{item.kategori}</div>
                </td>
                <td class="nowrap">Rp {item.harga.toLocaleString("id-ID")}</td>
                <td>
                  <div class="stok-ctrl">
                    <button
                      class="btn-stok"
                      aria-label={`Kurangi stok ${item.nama}`}
                      disabled={item.stok === 0}
                      onclick={() => ubahStok(item, -1)}>−</button>
                    <span class="stok-tag" class:habis={item.stok === 0}>{item.stok}</span>
                    <button
                      class="btn-stok"
                      aria-label={`Tambah stok ${item.nama}`}
                      onclick={() => ubahStok(item, 1)}>+</button>
                  </div>
                </td>
                <td class="aksi-kolom">
                  <button class="btn-sm" onclick={() => mulaiEdit(item)}>Edit</button>
                  <button class="btn-sm danger" onclick={() => hapus(item.id)}>Hapus</button>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </section>
</div>
