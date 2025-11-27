// js/app.js
import StatusBadge from './components/status-badge.js';
import AppModal from './components/app-modal.js';
import StockTable from './components/stock-table.js';
import TrackingDo from './components/tracking-do.js';

const app = Vue.createApp({
  data() {
    return {
      page: 'stok',
      // data diisi dari fetch
      stok: [],
      upbjjList: [],
      kategoriList: [],
      pengirimanList: [],
      paketList: [],
      trackingRaw: [],
      loading: true,
      error: null
    };
  },
  methods: {
    openStockCreate() {
      const ref = this.$refs.stock;
      if (ref && typeof ref.openCreate === 'function') ref.openCreate();
    },
    // stok handlers
    handleCreateStock(item) { this.stok.push(Object.assign({}, item)); },
    handleUpdateStock(item) {
      const idx = this.stok.findIndex(i => i.kode === item.kode);
      if (idx >= 0) this.stok.splice(idx, 1, Object.assign({}, item));
    },
    handleDeleteStock(kode) {
      const idx = this.stok.findIndex(i => i.kode === kode);
      if (idx >= 0) this.stok.splice(idx, 1);
    },
    // tracking handlers
    handleCreateDO(newDo) {
      const obj = {}; obj[newDo.doNo] = {
        nim:newDo.nim, nama:newDo.nama, status:newDo.status,
        ekspedisi:newDo.ekspedisi, tanggalKirim:newDo.tanggalKirim,
        paket:newDo.paket, total:newDo.total, perjalanan:newDo.perjalanan
      };
      this.trackingRaw.push(obj);
    },
    handleUpdateDO(updatedDo) {
      let replaced = false;
      for (let i = 0; i < this.trackingRaw.length; i++) {
        const it = this.trackingRaw[i];
        if (it && typeof it === 'object') {
          const keys = Object.keys(it);
          if (keys.length === 1 && keys[0] === updatedDo.doNo) {
            const newObj = {}; newObj[updatedDo.doNo] = Object.assign({}, updatedDo);
            this.trackingRaw.splice(i, 1, newObj);
            replaced = true; break;
          }
        }
      }
      if (!replaced) {
        const obj = {}; obj[updatedDo.doNo] = Object.assign({}, updatedDo);
        this.trackingRaw.push(obj);
      }
    }
  },
  async created() {
    try {
      const res = await fetch('./data/dataBahanAjar.json');
      if (!res.ok) throw new Error('HTTP '+res.status);
      const json = await res.json();
      this.stok = Array.isArray(json.stok) ? json.stok : [];
      this.upbjjList = Array.isArray(json.upbjjList) ? json.upbjjList : [];
      this.kategoriList = Array.isArray(json.kategoriList) ? json.kategoriList : [];
      this.pengirimanList = Array.isArray(json.pengirimanList) ? json.pengirimanList : [];
      this.paketList = Array.isArray(json.paket) ? json.paket : [];
      this.trackingRaw = json.tracking || [];
      this.loading = false;
    } catch (err) {
      this.error = err.message || String(err);
      this.loading = false;
      console.error(err);
    }
  }
});

app.component('status-badge', StatusBadge);
app.component('app-modal', AppModal);
app.component('stock-table', StockTable);
app.component('tracking-do', TrackingDo);

app.mount('#app');
