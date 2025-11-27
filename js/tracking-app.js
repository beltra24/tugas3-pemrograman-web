// js/tracking-app.js
// Aplikasi Vue untuk halaman tracking.html
new Vue({
  el: '#app',
  data: function() {
    return {
      pengirimanList: dataStore.pengirimanList.slice(),
      paket: dataStore.paket.slice(),
      // salin tracking agar operasi tidak langsung mengubah original dataStore
      tracking: Object.assign({}, dataStore.tracking),
      form: {
        nim: '',
        nama: '',
        ekspedisi: '',
        paket: '',
        tanggalKirim: ''
      },
      // 🔹 properti tambahan untuk fitur tracking status DO
      selectedDO: null,         // data DO yang sedang ditrack
      selectedDOKey: '',        // nomor DO yang dipilih
      newTracking: {            // input untuk menambah riwayat pengiriman
        status: '',
        keterangan: ''
      }
    };
  },

  computed: {
    // generate nomor DO otomatis: DO{Tahun}-{sequence 3-digit}
    nextDoNumber: function() {
      const keys = Object.keys(this.tracking).filter(k => k.startsWith('DO'));
      const year = new Date().getFullYear();
      let maxSeq = 0;
      keys.forEach(k => {
        const m = k.match(/^DO(\d{4})-(\d+)/);
        if (m && Number(m[1]) === year) {
          maxSeq = Math.max(maxSeq, Number(m[2]));
        }
      });
      const seq = (maxSeq + 1).toString().padStart(3, '0');
      return `DO${year}-${seq}`;
    },

    selectedPaket: function() {
      return this.paket.find(p => p.kode === this.form.paket) || null;
    },

    reversedTrackingList: function() {
      // kembalikan objek tracking dengan urutan key terbaru dulu (descending)
      const copy = {};
      Object.keys(this.tracking).sort().reverse().forEach(k => { copy[k] = this.tracking[k]; });
      return copy;
    }
  },

  // watcher untuk memantau perubahan data & interaksi form
  watch: {
    'form.nim': function(newVal, oldVal) {
      if (oldVal !== undefined && newVal !== oldVal) {
        console.log(`Watcher: NIM berubah dari "${oldVal}" ke "${newVal}"`);
      }
    },
    'form.nama': function(newVal, oldVal) {
      if (oldVal !== undefined && newVal !== oldVal) {
        console.log(`Watcher: Nama penerima berubah dari "${oldVal}" ke "${newVal}"`);
      }
    },
    'form.ekspedisi': function(newVal, oldVal) {
      if (newVal) {
        const ekspedisi = this.pengirimanList.find(e => e.kode === newVal);
        console.log(`Watcher: Ekspedisi dipilih -> ${ekspedisi ? ekspedisi.nama : newVal}`);
        alert(`Ekspedisi diubah menjadi: ${ekspedisi ? ekspedisi.nama : newVal}`);
      }
    },
    'form.paket': function(newVal, oldVal) {
      if (newVal) {
        const paketObj = this.paket.find(p => p.kode === newVal);
        console.log(`Watcher: Paket berubah menjadi ${paketObj ? paketObj.nama : newVal}`);
        alert(`Paket yang dipilih: ${paketObj ? paketObj.nama : newVal}`);
      }
    },
    'form.tanggalKirim': function(newVal) {
      if (newVal) console.log(`Watcher: Tanggal kirim diubah ke ${newVal}`);
    },
    // watcher untuk mendeteksi perubahan data tracking
    tracking: {
      deep: true,
      handler: function(val) {
        console.log('Watcher: Data tracking DO diperbarui. Jumlah DO sekarang:', Object.keys(val).length);
      }
    }
  },

  methods: {
    formatNumber: function(n) {
      return (n || 0).toLocaleString('id-ID');
    },

    onPaketChange: function() {
      // computed selectedPaket akan otomatis menampilkan detail paket
    },

    addDO: function() {
      if (!this.form.nim || !this.form.nama || !this.form.ekspedisi || !this.form.paket) {
        return alert('Lengkapi semua field (NIM, Nama, Ekspedisi, Paket).');
      }

      const nomor = this.nextDoNumber;
      const tanggal = this.form.tanggalKirim || new Date().toISOString().slice(0,10);
      const paketObj = this.paket.find(p => p.kode === this.form.paket);
      const total = paketObj ? paketObj.harga : 0;

      // simpan menggunakan Vue.set untuk reaktivitas
      Vue.set(this.tracking, nomor, {
        nim: this.form.nim,
        nama: this.form.nama,
        status: 'Baru',
        ekspedisi: this.form.ekspedisi,
        tanggalKirim: tanggal,
        paket: this.form.paket,
        total: total,
        perjalanan: []
      });

      // reset form
      this.form = { nim: '', nama: '', ekspedisi: '', paket: '', tanggalKirim: '' };
      alert('DO berhasil dibuat: ' + nomor);
    },

    // buka panel tracking untuk DO tertentu
    openTracking: function(key) {
      this.selectedDOKey = key;
      this.selectedDO = this.tracking[key];
      console.log('Tracking dibuka untuk DO:', key);
    },

    // tutup panel tracking
    closeTracking: function() {
      this.selectedDO = null;
      this.selectedDOKey = '';
      this.newTracking = { status: '', keterangan: '' };
      console.log('Panel tracking ditutup');
    },

    // tambah riwayat pengiriman baru
    addTrackingUpdate: function() {
      if (!this.newTracking.status || !this.newTracking.keterangan) {
        return alert('Lengkapi status dan keterangan tracking.');
      }

      const waktu = new Date().toLocaleString('id-ID');
      const entry = { waktu, keterangan: this.newTracking.keterangan };

      // tambahkan ke riwayat perjalanan
      this.selectedDO.perjalanan.push(entry);

      // perbarui status utama DO
      this.selectedDO.status = this.newTracking.status;

      alert('Riwayat tracking baru ditambahkan.');
      console.log(`Status DO ${this.selectedDOKey} diperbarui ke: ${this.newTracking.status}`);

      // reset input tracking baru
      this.newTracking = { status: '', keterangan: '' };
    }
  }
});
