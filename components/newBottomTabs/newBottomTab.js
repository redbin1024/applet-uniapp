// navbar.js
// 获取应用实例
Component({
  properties: {
    selected: {
      type: Number,
      value: 0
    },
    isSalestion: {
      type: Boolean,
      value: false
    }
  },
  data: {
    color: "#AAAAAA",
    selectedColor: "#3F6FFF",
    backgroundColor: "#ffffff",
    list: [
      {
        pagePath: "/sub-pages/guest-capital-sub/newGuestCapital/index/index",
        iconPath: "http://cdn.xiaodingdang1.com/2024/09/05/a0100ac261dd48239c730abfcbf1e572.png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/2024/09/05/810ec1424b4b4b19a6863e4f5e13593c.png",
        text: "首页"
      },
      {
        pagePath: "/sub-pages/guest-capital-sub/newGuestCapital/my/my",
        iconPath: "http://cdn.xiaodingdang1.com/2024/09/05/492e3e715b4749dd817f1f0a56249026.png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/2024/09/05/4d765774860c49cf852729c998c260b7.png",
        text: "我的"
      }
    ],
  },
  methods: {
    nav(e) {
      const data = e.currentTarget.dataset
      const url = data.path
      if (data.index == 1 && this.data.isSalestion) {

        wx.redirectTo({
          url: "/sub-pages/sales-section-sub/salesSection/person/index"
        })
        return
      }
      if (url) {
        wx.redirectTo({
          url: url,
        })
      }
    }
  }
})
