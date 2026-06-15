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
    },
    onJumpTrajectory() {
      const customerId = this.properties.item.customerId;
      wx.navigateTo({
        url: `/sub-pages/sales-section-sub/salesSection/trajectoryDetail/index?customerId=${customerId}`
      });
    }
  }
})
