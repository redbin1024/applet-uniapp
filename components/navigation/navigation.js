// navbar.js


// 获取应用实例
const App = getApp();
Component({
  properties: {
    title:{
      type: String,
      value: '新视界'
    },
    background:{
      type: String,
      value: ''
    },
    isSowArrow:{
      type: Boolean,
      value: true
    },
    color:{
      type: String,
      value: '#ffffff'
    },
    heightCustom:{
      type:Number,
      value:0
    },
    backgroundImg:{
      type: String,
      value: ''
    },
    isFixed:{
      type: Boolean,
      value: true
    },
    nextIcon:{
      type: Boolean,
      value: true
    }
  },
  data:{
    // capsuleTop: '', //胶囊距离屏幕顶部的距离
    // capsuleHeight: '', //胶囊高度
    navbarHeight: '' //导航栏高度
  },
  
  ready(){
    const sysInfo = wx.getSystemInfoSync();
    this.setData({
      navBarHeight: sysInfo.statusBarHeight
    });
  },
  // lifetimes: {
  //   attached: function () {
  //     const sysInfo = wx.getSystemInfoSync();
  //   console.log(sysInfo)

  //     this.setData({
  //       capsuleTop: App.globalData.capsule.top, 
  //       capsuleHeight: App.globalData.capsule.height, 
  //       navbarHeight: (App.globalData.capsule.top - App.globalData.system.statusBarHeight) * 2 + App.globalData.capsule.height + App.globalData.system.statusBarHeight, 
  //     })
  //     console.log(App.globalData.capsule);
  //    }
  // },
  methods: {
    handleGoToBack(){
      wx.navigateBack({
        delta: 1
      })
    }
  }
})
