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
      // console.log(roomXX);
      // this.setData({
      //   popUpShow: !this.data.popUpShow,
      //   roomXX:roomXX
      // });
      wx.navigateTo({
        url: '/pages/newGuestCapital/orderDetil/orderDetil?customerId=' + roomXX.customerId,
      })
    },
  }
})