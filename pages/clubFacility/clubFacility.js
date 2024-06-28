// pages/clubFacility/clubFacility.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    facilitiesList:[],//查询会所设施列表
    backgroundArr: ['http://47.106.72.143:9000/tools/files/1746798282601467906/download', 'http://47.106.72.143:9000/tools/files/1746739786648940546/download', 'blue'],
    //轮播图当前的下标
    current: 0,
    //是否自动播放轮播图
    autoplay: false,
    tabList:[
      {
        name:'接待大厅'
      },
      {
        name:'产康室'
      },
      {
        name:'瑜伽房'
      },
      {
        name:'阳光房'
      },  {
        name:'接待大厅'
      }
    ],
    winHeight:"",//窗口高度
    currentTab:0, //预设当前项的值
    scrollLeft:0, //tab标题的滚动条位置
  },

 // 滚动切换标签样式
//  switchTab:function(e){
//    console.log(e);
//   this.setData({
//       currentTab:e.detail.current
//   });
//   this.checkCor();
// },
// 点击标题切换当前页时改变样式
swichNav:function(e){
  console.log(e);
  var cur=e.target.dataset.current;
  if(this.data.currentTaB==cur){return false;}
  else{
      this.setData({
          currentTab:cur,
          current:0
      })
  }
},
//判断当前滚动超过一屏时，设置tab标题滚动条。
// checkCor:function(){
// if (this.data.currentTab>4){
//   this.setData({
//     scrollLeft:300
//   })
// }else{
//   this.setData({
//     scrollLeft:0
//   })
// }
// },
onLoad: function() {  
  var that = this; 
  //  高度自适应
  wx.getSystemInfo( {  
      success: function( res ) {  
          var clientHeight=res.windowHeight,
              clientWidth=res.windowWidth,
              rpxR=750/clientWidth;
        var  calc=clientHeight*rpxR-180;
          console.log(calc)
          that.setData( {  
              winHeight: calc  
          });  
      }  
  });
},  

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.facilitiesList()//查询会所设施列表
    //开启轮播图
    this.setData({
      autoplay: true
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
  //关闭轮播图
  this.setData({
    autoplay: false
  })
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
 //关闭轮播图
 this.setData({
  autoplay: false
})
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },

    //监听轮播图的下标
    monitorCurrent: function (e) {
      // console.log(e.detail.current)
      let current = e.detail.current;
      this.setData({
        current: current
      })
    },
    facilitiesList(){//查询会所设施列表
      let left=this
      axios.get(api.facilitiesList).then(res => {
          if(res.data.code==200){
            let slideshow=[]
            let data=res.data.data
            left.setData({
              facilitiesList:res.data.data,
            })
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
      })
    },
    previewImage: function (e) {  
      var current=e.currentTarget.dataset.src;
      var url=e.currentTarget.dataset.url;
      wx.previewImage({
        current: current, // 当前显示图片的http链接
        urls:url// 需要预览的图片http链接列表
    })
    
    } 
})
