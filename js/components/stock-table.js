// js/components/stock-table.js
export default {
  name: 'StockTable',
  template: '#tpl-stock-table',
  props: {
    items: { type: Array, default: () => [] },
    upbjjList: { type: Array, default: () => [] },
    kategoriList: { type: Array, default: () => [] }
  },
  emits: ['create-item','update-item','delete-item'],
  data() {
    return {
      localItems: [],
      // search
      searchQuery: '',
      // filters
      filterUpbjj: '',
      filterKategori: '',
      filterStok: '', // '', 'menipis', 'kosong'
      sortBy: '', // '', 'judul','stokAsc','stokDesc','hargaAsc','hargaDesc'
      // CRUD modal state
      showEditor: false,
      editingIndex: null,
      form: this.emptyForm(),
      formError: null,
      showDelete: false,
      deletingItem: null
    };
  },
  computed: {
    upbjjListAll() {
      return (this.upbjjList && this.upbjjList.length) ? this.upbjjList : [...new Set(this.items.map(i=>i.upbjj))];
    },
    kategoriListAll() {
      return (this.kategoriList && this.kategoriList.length) ? this.kategoriList : [...new Set(this.items.map(i=>i.kategori))];
    },
    kategoriByUpbjj() {
      if (!this.filterUpbjj) return this.kategoriListAll;
      return [...new Set(this.items.filter(i=>i.upbjj===this.filterUpbjj).map(i=>i.kategori))];
    },
    // 1. filter
    filteredItems() {
      const q = (this.searchQuery || '').toLowerCase().trim();
      return this.localItems.filter(item => {
        if (this.filterUpbjj && item.upbjj !== this.filterUpbjj) return false;
        if (this.filterKategori && item.kategori !== this.filterKategori) return false;
        if (this.filterStok === 'menipis' && !(item.qty < item.safety && item.qty > 0)) return false;
        if (this.filterStok === 'kosong' && item.qty !== 0) return false;
        if (q) {
          return (item.kode||'').toLowerCase().includes(q) || (item.judul||'').toLowerCase().includes(q);
        }
        return true;
      });
    },
    // 2. sort
    sortedItems() {
      let arr = [...this.filteredItems];
      switch (this.sortBy) {
        case 'judul':
          arr.sort((a,b) => (a.judul||'').localeCompare(b.judul||''));
          break;
        case 'stokAsc':
          arr.sort((a,b) => (a.qty||0) - (b.qty||0));
          break;
        case 'stokDesc':
          arr.sort((a,b) => (b.qty||0) - (a.qty||0));
          break;
        case 'hargaAsc':
          arr.sort((a,b) => (a.harga||0) - (b.harga||0));
          break;
        case 'hargaDesc':
          arr.sort((a,b) => (b.harga||0) - (a.harga||0));
          break;
        default:
          // no sort - keep original insertion order
          break;
      }
      return arr;
    },
    // final
    displayed() { return this.sortedItems; }
  },
  watch: {
    items: { immediate:true, handler(n){ this.localItems = n.map(i=>Object.assign({},i)); } }
  },
  methods: {
    emptyForm() { return { kode:'', judul:'', kategori:'', upbjj:'', lokasiRak:'', harga:0, qty:0, safety:0, catatanHTML:'' }; },
    formatRupiah(v){ if (typeof v !== 'number') return v; return 'Rp ' + v.toLocaleString('id-ID'); },
    resetFilters() { this.filterUpbjj=''; this.filterKategori=''; this.filterStok=''; this.sortBy=''; this.searchQuery=''; },

    // create/edit
    openCreate() { this.editingIndex = null; this.form = this.emptyForm(); this.formError=null; this.showEditor=true; },
    openEdit(item) { const idx = this.localItems.findIndex(i=>i.kode===item.kode); this.editingIndex = idx>=0?idx:null; this.form = Object.assign({}, item); this.formError=null; this.showEditor=true; },
    closeEditor(){ this.showEditor=false; this.formError=null; },

    submitEditor() {
      if (!this.form.kode || !this.form.judul || !this.form.kategori || !this.form.upbjj) { this.formError='Kode, Judul, Kategori, UPBJJ wajib diisi.'; return; }
      if (!Number.isFinite(Number(this.form.harga)) || !Number.isFinite(Number(this.form.qty)) || !Number.isFinite(Number(this.form.safety))) { this.formError='Harga, Qty, Safety harus angka.'; return; }
      const exists = this.localItems.some((it,idx) => it.kode === this.form.kode && idx !== this.editingIndex);
      if (exists) { this.formError = 'Kode sudah ada (unik).'; return; }
      const newItem = {
        kode: String(this.form.kode).trim(),
        judul: String(this.form.judul).trim(),
        kategori: String(this.form.kategori).trim(),
        upbjj: String(this.form.upbjj).trim(),
        lokasiRak: String(this.form.lokasiRak||'').trim(),
        harga: Number(this.form.harga) || 0,
        qty: Number(this.form.qty) || 0,
        safety: Number(this.form.safety) || 0,
        catatanHTML: String(this.form.catatanHTML || '')
      };
      if (this.editingIndex === null) {
        this.localItems.push(newItem);
        this.$emit('create-item', newItem);
      } else {
        this.localItems.splice(this.editingIndex, 1, newItem);
        this.$emit('update-item', newItem);
      }
      this.closeEditor();
    },

    // delete
    openDelete(item) { this.deletingItem = item; this.showDelete = true; },
    closeDelete() { this.showDelete = false; this.deletingItem = null; },
    confirmDelete() {
      if (!this.deletingItem) return;
      const kode = this.deletingItem.kode;
      const idx = this.localItems.findIndex(i=>i.kode===kode);
      if (idx>=0) this.localItems.splice(idx,1);
      this.$emit('delete-item', kode);
      this.closeDelete();
    }
  }
};
