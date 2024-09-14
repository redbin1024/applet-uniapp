// pages/roomDetails/roomDetails.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const point = require('../../utils/basePoint.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    projectId:'',
    signingShow:false,
    imgList:[]
,    infoList:'',
    reviewList:[],
    questionList:[],
    recoveryList:[],
    tagList:['天然精油','专业按摩师','个性化方案'],
 // banner 轮播图 
 banner_list: [
  // { type: 1, video: "http://cdn.xiaodingdang1.com/2024/04/24/e8c8ae4071884810b8ac0ef33fcfe86fmp4", img: "../../images/icon/Video_fill@2x.png" },
  // { type: 0, url: "../../images/icon/Rectangle 34624276@2x.png" },
  // { type: 0, url: "../../images/icon/Rectangle 34624276@2x.png" },
  // { type: 0, url: "../../images/icon/Rectangle 34624276@2x.png" },
  // { type: 0, url: "../../images/icon/Rectangle 34624276@2x.png" }
],
indicatorDots: true,
autoplay: false, // 自动播放
interval: 5000, //轮播时间
duration: 300, // 滑动速度越大越慢
circular: true, //是否循环
beforeColor: "lightgray", //指示点颜色
afterColor: "red", //当前选中的指示点颜色
// 轮播数据 + 效果 E
controls: false,
SessionFrom:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.suiteInfo(options.projectId)
    this.setData({
      projectId:options.projectId,
      SessionFrom:wx.getStorageSync('tenantId')+','+wx.getStorageSync('userInfo').nickname+','+'产后康复'
    })
    this.reviewList()
    this.questionList()
    this.recoveryRecommendation()
    var newDateTime = Date.parse(new Date())
    let data={
     eventType:'PAGE_VIEW',
     pageUrl:'pages/postpartumDetails/postpartumDetails',
     module:'recovery',
     eventTime:newDateTime,
     pageTitle:'产后康复'
    }
    point.basePoint(data)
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

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    var newDateTime = Date.parse(new Date())
    let data={
      eventId:wx.getStorageSync('eventId'),
      leaveTime:newDateTime
    }
    point.reportEnd(data)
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

//预览图片
previewImage: function(e) {
  console.log(e.target.dataset.src)
  var current = e.target.dataset.src;

  wx.previewImage({
    current: current, // 当前显示图片的http链接  
    urls: this.data.imgList
    // urls: this.data.imgUrls // 需要预览的图片http链接列表  
  })
},
// 播放
videoPlay: function() {
  console.log("开始播放")
  var videoplay = wx.createVideoContext("video");
  videoplay.play()
  this.setData({
    controls: true,
  })
},
suiteInfo(projectId){//查询产后康复信息
  let left=this
  let data={
    projectId:projectId,
  }
  axios.get(api.postpartumRecoveryInfo,data).then(res => {
      if(res.data.code==200){
        let data=res.data.data
        let slideshow=[]
        if(data.videos){
          if(data.videos.length>0){
            data.videos.forEach(item => {
              let list={
                type:1,
                video:item
              }
              slideshow.push(list)
            });
          }
        }
       
        if(data.displayPhotos.length>0){
          data.displayPhotos.forEach(item => {
            let list={
              type:0,
              url:item
            }
            slideshow.push(list)
          });
        }
        left.setData({
          infoList:data,
          banner_list:slideshow,
          imgList:data.displayPhotos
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
reviewList(){//查询商家总体评价列表
  let left=this
  let data={
    pageSize:3,
    pageNum:1,
    reviewType:'recovery'
  }
  axios.get(api.reviewPage,data).then(res => {
      if(res.data.code==200){
        left.setData({
          reviewList:res.data.rows,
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
recoveryRecommendation(){//查询套房热门推荐列表
  let left=this
  let data={
    limit:2
  }
        axios.get(api.suiteRrecommendation,data).then(res => {
            if(res.data.code==200){
              left.setData({
                recoveryList:res.data.data,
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
questionList(){//查询问题列表
  let left=this
  let data={
    pageSize:1000,
    pageNum:1,
    category:'recovery'
  }
        axios.get(api.questionList,data).then(res => {
            if(res.data.code==200){
              left.setData({
                questionList:res.data.data,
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
next(){
  wx.navigateBack({
    delta: 1
  });
},
nextDetails(e){
  let suiteId=e.currentTarget.dataset.suiteid
  wx.navigateTo({
    url: '/pages/roomDetails/roomDetails?suiteId='+suiteId,
  })
},
more(){//更多
  wx.navigateTo({
    url: '/pages/starmie/Starmie',
  })
},
claim(e){
  let contractGiftId=e.currentTarget.dataset.contractgiftid
  let isExistContractGift=e.currentTarget.dataset.isexist
  wx.setStorageSync('isExistContractGift', isExistContractGift)
  if(!isExistContractGift){
    this.signing(contractGiftId)
  }else{
    this.setData({
      signingShow:true
     })
  }

},
signing(contractGiftId){
  let left=this
  let data={
    contractGiftId:contractGiftId,
  }
        axios.get(api.signing,data).then(res => {
            if(res.data.code==200){
               left.setData({
                signingShow:true
               })
               left.suiteInfo(left.data.projectId)
            }else{
              wx.showToast({
                title:  res.data.msg,
                icon: 'none',
                duration: 2000//持续的时间
              })
            }
        })
},
onChildEvent(event){
  this.setData({
    signingShow:event.detail.signingShow
  })
}
})
