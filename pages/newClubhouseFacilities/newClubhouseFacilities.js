// pages/newClubhouseFacilities/newClubhouseFacilities.js
const axios = require('../../utils/request.js');
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    currentTab:0, //预设当前项的值
    clubInfo:'',
    slideshow:[],
    facilitiesList:[],
    facilities:[],
    recoveryList:[],
    current: 0,
    category:'接待大厅',//菜品类别
    currentIndex:0,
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
       name:'阳光休闲室'
     },
     {
      name:'阳光休闲室1'
    },
    {
      name:'阳光休闲室2'
    },
    {
      name:'阳光休闲室3'
    },
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.facilitiesList()
   this.recoveryRecommendation()
   this.clubInfo()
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
      //用户点击tab时调用
      titleClick: function (e) {
        let index=e.currentTarget.dataset.index;
        this.setData({
          facilitiesList:this.data.facilities[index],
          currentIndex: e.currentTarget.dataset.index,
          category:e.currentTarget.dataset.name
        })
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
              let data=res.data.data
              let slideshow=[]
              //     data.forEach(e => {
              //       if(e.videos){
              //       if(e.videos.length>0){
              //         e.videos.forEach(item => {
              //           let list={
              //             type:0,
              //             url:item
              //           }
              //           slideshow.push(list)
              //     });
              //   }
              // }
              //         });
          // data.forEach(e => {
          //     if(e.facilityPhotos.length>0){
          //       e.facilityPhotos.forEach(item => {
          //         let list={
          //           type:0,
          //           url:item
          //         }
          //         slideshow.push(list)
          //   });
          // }
          //       });
          console.log(data[0]);
              left.setData({
                facilitiesList:data[0],
                facilities:data,
                slideshow:slideshow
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
      recoveryRecommendation(){//查询产后康复热门推荐列表
        let left=this
              axios.get(api.suiteRrecommendation).then(res => {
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
      clubInfo(){//获取当前会所基本信息
        let left=this
              axios.get(api.clubInfo).then(res => {
                  if(res.data.code==200){
                    left.setData({
                      clubInfo:res.data.data,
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
      nextDetails(e){
        let suiteId=e.currentTarget.dataset.suiteid
        wx.navigateTo({
          url: '/pages/roomDetails/roomDetails?suiteId='+suiteId,
        })
      }
})