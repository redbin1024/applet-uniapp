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
      value: ''
    },
    heightCustom:{
      type:Number,
      value:200
    },
    backgroundImg:{
      type: String,
      value: ''
    },
    isFixed:{
      type: Boolean,
      value: true
    }
  },
  data:{
    capsuleTop: '', //胶囊距离屏幕顶部的距离
    capsuleHeight: '', //胶囊高度
    navbarHeight: '' //导航栏高度
  },
  lifetimes: {
    attached: function () {
      this.setData({
        capsuleTop: App.globalData.capsule.top, 
        capsuleHeight: App.globalData.capsule.height, 
        navbarHeight: (App.globalData.capsule.top - App.globalData.system.statusBarHeight) * 2 + App.globalData.capsule.height + App.globalData.system.statusBarHeight, 
      })
     }
  },
  methods: {
    handleGoToBack(){
      wx.navigateBack({
        delta: 1
      })
    }
  }
})
