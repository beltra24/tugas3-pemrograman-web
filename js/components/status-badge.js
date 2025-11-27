// js/components/status-badge.js
export default {
  name: 'StatusBadge',
  template: '#tpl-status-badge',
  props: {
    qty: { type: Number, default: 0 },
    safety: { type: Number, default: 0 }
  },
  computed: {
    badgeClass() {
      if (this.qty === 0) return 'danger';
      if (this.qty < this.safety) return 'warning';
      return 'safe';
    },
    badgeText() {
      if (this.qty === 0) return 'Kosong';
      if (this.qty < this.safety) return 'Menipis';
      return 'Aman';
    }
  }
};
