Component({
  properties: {
    item: {
      type: Object,
      value: {}
    },
    isButtonAction: {
      type: Boolean,
      value: false
    }
  },
  methods: {
    handleTap(e) {
      this.triggerEvent('action', {
        item: this.properties.item,
        customerid: this.properties.item.customerId
      });
    }
  }
})
