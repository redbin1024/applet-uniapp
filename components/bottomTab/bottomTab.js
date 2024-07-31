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
    color: "#777777",
    selectedColor: "#3F6FFF",
    backgroundColor: "#ffffff",
    list: [
      {
        pagePath: "/pages/tailAfter/index/index",
        iconPath: "http://cdn.xiaodingdang1.com/2024/07/18/793217e1b8dd4ee993e17de67c58e916.png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/2024/07/18/f5618f0e43c749c0a51e69711cc72c4a.png",
        text: "数据跟踪"
      },
      // {
      //   pagePath: "/pages/tailAfter/dataAnalysis/dataAnalysis",
      //   iconPath: "http://cdn.xiaodingdang1.com/2024/07/18/e74a2ac9c74b434c967bef2eb28e99ca.png",
      //   selectedIconPath: "http://cdn.xiaodingdang1.com/%E6%B8%85%E5%8D%95_%E4%BF%A1%E6%81%AF_%E8%AE%BE%E5%A4%87%E5%9F%BA%E7%A1%80%E4%BF%A1%E6%81%AF_%E5%B7%A5%E5%8D%95%E4%BF%A1%E6%81%AF%201%403x.png",
      //   text: "数据分析"
      // },
      {
        pagePath: "/pages/tailAfter/my/my",
        iconPath: "http://cdn.xiaodingdang1.com/2024/07/18/b1b260c0f21748b284bb108422dee2cd.png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/2024/07/18/617358edcf7b437db62d1146f10a043c.png",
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
