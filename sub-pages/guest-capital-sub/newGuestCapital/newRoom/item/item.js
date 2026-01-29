// pages/start/item/item-index.js
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    item: {
      type: Object,
      value: null
    },
    swiperHeight: {
      type: Number,
      value: 0
    }
  },

  /**
   * 组件的初始数据
   */
  data: {

  },
  /**
   * 组件的方法列表
   */
  methods: {
    room(e) {
      //信息
      let roomXX = e.currentTarget.dataset.item
      wx.navigateTo({
        url: '/sub-pages/guest-capital-sub/newGuestCapital/newOrderDetil/orderDetil?customerId=' + roomXX.customerId,
      })
    },
  }
})