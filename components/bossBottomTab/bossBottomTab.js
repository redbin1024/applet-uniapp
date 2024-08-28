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
        pagePath: "/pages/bossTerminal/index/index",
        iconPath: "http://cdn.xiaodingdang1.com/2024/08/15/6a0f46d3badc41e58c15a4b6905efe58.png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/2024/08/15/44f68d72734b450b8556eb0baca1fc39.png",
        text: "首页"
      },
      {
        pagePath: "/pages/bossTerminal/list/list",
        iconPath: "http://cdn.xiaodingdang1.com/2024/08/15/6a0f46d3badc41e58c15a4b6905efe58.png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/2024/08/15/44f68d72734b450b8556eb0baca1fc39.png",
        text: "客资跟踪"
      },
      {
        pagePath: "/pages/bossTerminal/roomManagement/roomManagement",
        iconPath: "http://cdn.xiaodingdang1.com/2024/08/15/c009088bca6c44ed8d58ff0d562e77d2.png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/2024/08/15/2283a52c5078459d813eff524bd30d63.png",
        text: "房间管理"
      },
      {
        pagePath: "/pages/bossTerminal/my/my",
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
