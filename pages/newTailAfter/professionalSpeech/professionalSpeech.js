Page({
  data: {
    bgColor: '',
    listData: []
  },
  onLoad(options) {
    this.setData({
      listData: options.listData ? JSON.parse(options.listData) : []
    })
  },
  onPageScroll: function (e) {
    if (e.scrollTop > 0) {
      this.setData({
        bgColor: '#ffffff'
      })
    } else if (e.scrollTop < 2) {
      this.setData({
        bgColor: ''
      })
    }
  },
})
