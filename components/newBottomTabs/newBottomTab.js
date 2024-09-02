// navbar.js
// 获取应用实例
Component({
  properties: {
    selected:{
      type: Number,
      value: 0
    },
  },
  data:{
    color: "#AAAAAA",
    selectedColor: "#3F6FFF",
    backgroundColor: "#ffffff",
    list: [
      {
        pagePath: "/pages/newGuestCapital/index/index",
        iconPath: "http://cdn.xiaodingdang1.com/2024/08/15/6a0f46d3badc41e58c15a4b6905efe58.png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/2024/08/15/44f68d72734b450b8556eb0baca1fc39.png",
        text: "首页"
      },
      {
        pagePath: "/pages/newGuestCapital/my/my",
        iconPath: "http://cdn.xiaodingdang1.com/2024/08/15/74422d31eb434d6bba7978b868e72563.png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/2024/08/15/713cf3c8b9024f8fa3934eb06aa9c7fe.png",
        text: "我的"
      }
    ],
  },
  methods: {
    nav(e){
      const data = e.currentTarget.dataset
      const url = data.path
      if (url){
        wx.redirectTo({
          url: url,
        })
      }
    }
  }
})
