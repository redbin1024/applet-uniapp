// pages/newClubhouseFacilities/newClubhouseFacilities.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    banner_list:[],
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
    ],
    SessionFrom:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.facilitiesList()
   this.recoveryRecommendation()
   this.clubInfo()
   this.setData({
    SessionFrom:wx.getStorageSync('tenantId')+','+wx.getStorageSync('userInfo').nickname+','+'会所设施'
   })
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
        console.log(index);
        this.setData({
          current:0,
          facilitiesList:this.data.facilities[index],
          currentIndex: e.currentTarget.dataset.index,
          category:e.currentTarget.dataset.name,
        })
    },
      //监听轮播图的下标
      monitorCurrent: function (e) {
        console.log(e.detail.current)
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
              for (let i = 0; i < data.length; i++) {
                data[i].banner_list=[]               
                for (let j = 0; j < data[i].videos.length; j++) {
                  console.log(data);
                  let datas={
                    type:'video',
                    url:data[i].videos[j],
                  }
                  data[i].banner_list.push(datas)
                }
                for (let f = 0; f< data[i].facilityPhotos.length; f++) {
                  let datas={
                    type:'image',
                    url: data[i].facilityPhotos[f],
                  }
                  data[i].banner_list.push(datas)
                }
              }
              left.setData({
                facilitiesList:data[0],
                facilities:data,
                slideshow:slideshow,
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
      },
      preview(event) {
        console.log(event)
        let maparr =  event.currentTarget.dataset.src
        let index = event.currentTarget.dataset.index
        // 既有视频又有图片用这个
        console.log(maparr);
        wx.previewMedia({
          sources: maparr, 
          // 官方文档 : 素材展示列表 是个数组对象 一个url链接 一个type 判断这是视频还是图片
          // 接收image 和 video 所以处理数据时 最好给个type 指定 image 或者 video
          current: index
          // 当前显示的资源序号
        })
      },
      phoneCall(){
        let servicePhone= wx.getStorageSync('servicePhone')
         wx.makePhoneCall({
           phoneNumber:servicePhone,
           success: function () {
           console.log("成功拨打电话")
           },
           })
       },
})
