// js/components/app-modal.js
export default {
  name: 'AppModal',
  template: '#tpl-app-modal',
  props: {
    show: { type: Boolean, default: false },
    title: { type: String, default: '' }
  },
  emits: ['close'],
  mounted() {
    if (this.show && this.$el) this.$el.focus?.();
  },
  watch: {
    show(val) {
      if (val && this.$el) this.$el.focus?.();
    }
  }
};
