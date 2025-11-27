// js/stok-app.js
// Aplikasi Vue untuk halaman stok.html
new Vue({
  el: '#app',
  data: function() {
    return {
      // ambil data dummy dari dataBahanAjar.js (global: dataStore)
      upbjjList: dataStore.upbjjList.slice(),
      kategoriList: dataStore.kategoriList.slice(),
      stok: JSON.parse(JSON.stringify(dataStore.stok)),

      // state filter & sort
      filters: {
        upbjj: '',
        kategori: '',
        onlyBelowSafety: false,
        onlyZero: false
      },
      sortKey: 'judul',

      // tambah & edit item
      newItem: {
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: ''
      },
      editing: null
    };
  },

  computed: {
    // dependent kategori: hanya kategori dari stok di upbjj yang terpilih
    dependentKategoriOptions: function() {
      if (!this.filters.upbjj) return this.kategoriList;
      const set = new Set();
      this.stok.forEach(s => { if (s.upbjj === this.filters.upbjj) set.add(s.kategori); });
      return Array.from(set);
    },
    // hasil filter + sort
    displayedList: function() {
      let arr = this.stok.filter(item => {
        if (this.filters.upbjj && item.upbjj !== this.filters.upbjj) return false;
        if (this.filters.kategori && item.kategori !== this.filters.kategori) return false;
        if (this.filters.onlyZero && item.qty !== 0) return false;
        if (this.filters.onlyBelowSafety && !(item.qty < item.safety)) return false;
        return true;
      });

      const key = this.sortKey;
      arr.sort((a, b) => {
        if (key === 'judul') return a.judul.localeCompare(b.judul);
        return (a[key] || 0) - (b[key] || 0);
      });
      return arr;
    }
  },

  // Watcher untuk memantau perubahan data
  watch: {
    // memantau perubahan filter UT-Daerah
    'filters.upbjj': function(newVal, oldVal) {
      console.log(`Watcher: Filter UT-Daerah berubah dari "${oldVal}" ke "${newVal}"`);
      // reset kategori setiap kali UT-Daerah berubah
      this.filters.kategori = '';
    },

    // memantau checkbox "qty < safety"
    'filters.onlyBelowSafety': function(val) {
      if (val) {
        console.log('Watcher: Filter hanya menampilkan stok di bawah safety.');
        alert('Menampilkan stok dengan jumlah di bawah safety stock.');
      }
    },

    // memantau checkbox "qty = 0"
    'filters.onlyZero': function(val) {
      if (val) {
        console.log('Watcher: Filter hanya menampilkan stok kosong.');
        alert('Menampilkan stok dengan jumlah = 0 (kosong).');
      }
    },

    // memantau ketika pengguna mulai atau selesai mengedit
    editing: function(newVal, oldVal) {
      if (newVal) {
        console.log('Watcher: Sedang mengedit item', newVal.kode);
      } else if (oldVal) {
        console.log('Watcher: Selesai mengedit item', oldVal.kode);
      }
    },

    // memantau perubahan sortKey
    sortKey: function(val) {
      console.log('Watcher: Data diurutkan berdasarkan', val);
    }
  },

  methods: {
    formatNumber: function(n) {
      return (n || 0).toLocaleString('id-ID');
    },
    statusText: function(item) {
      if (item.qty === 0) return 'Kosong';
      if (item.qty < item.safety) return 'Menipis';
      return 'Aman';
    },
    statusClass: function(item) {
      if (item.qty === 0) return 'status-kosong';
      if (item.qty < item.safety) return 'status-menipis';
      return 'status-aman';
    },
    resetFilters: function() {
      this.filters.upbjj = '';
      this.filters.kategori = '';
      this.filters.onlyBelowSafety = false;
      this.filters.onlyZero = false;
      this.sortKey = 'judul';
    },
    onUpbjjChange: function() {
      this.filters.kategori = '';
    },
    openEdit: function(item) {
      this.editing = JSON.parse(JSON.stringify(item));
    },
    cancelEdit: function() {
      this.editing = null;
    },
    saveEdit: function() {
      if (!this.editing || !this.editing.kode || !this.editing.judul) {
        return alert('Lengkapi data edit (kode & judul wajib).');
      }
      const idx = this.stok.findIndex(s => s.kode === this.editing.kode);
      if (idx >= 0) {
        Vue.set(this.stok, idx, JSON.parse(JSON.stringify(this.editing)));
      } else {
        this.stok.push(JSON.parse(JSON.stringify(this.editing)));
      }
      this.editing = null;
    },
    addItem: function() {
      if (!this.newItem.kode || !this.newItem.judul) return alert('Isi kode dan judul.');
      if (this.stok.find(s => s.kode === this.newItem.kode)) return alert('Kode sudah ada.');
      this.stok.push(JSON.parse(JSON.stringify(this.newItem)));
      this.newItem = { kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '', harga: 0, qty: 0, safety: 0, catatanHTML: '' };
    }
  }
});
