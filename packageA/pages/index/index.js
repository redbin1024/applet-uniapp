const axios = require('../../../utils/request.js');
const api = require('../../../config/api.js');
const app = getApp();
Page({

    /**
     * 页面的初始数据
     */
    data: {
      scollList:[0,1],
      imgList:[
        {
          img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
        },
        {
          img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
        },
        {
          img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
        },
        {
          img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
        }
      ],
      swHeight:297,
      progressWidth:50,
    indicatorDots: true,
    autoplay: true,
    interval: 4000,
    duration: 1000,
       //轮播图的数组
    backgroundArr: [
      {
        image: 'http://47.106.72.143:9000/tools/files/1746800992419647490/download',
      },
      {
        image: 'http://47.106.72.143:9000/tools/files/1746801092873228289/download',
      },
      {
        image: 'http://47.106.72.143:9000/tools/files/1746801092873228289/download',
      },
      {
        image: 'http://47.106.72.143:9000/tools/files/1746801092873228289/download',
      },
    ],
    //轮播图当前的下标
    current: 0,
      bannrUrl: [{
        image: '../../../images/icon/u38.png',
      },
      {
        image: '../../../images/icon/u39.png',
      },
      ],
      navigationTab:[
        {
          name:'月子套房',
          img:'../../../images/icon/c.png'
        },
        {
          name:'月子套房',
          img:'../../../images/icon/c.png'
        },
        {
          name:'月子套房',
          img:'../../../images/icon/c.png'
        },
        {
          name:'月子套房',
          img:'../../../images/icon/c.png'
        },
        {
          name:'月子套房',
          img:'../../../images/icon/c.png'
        },
        {
          name:'月子套房',
          img:'../../../images/icon/c.png'
        },
        {
          name:'月子套房',
          img:'../../../images/icon/c.png'
        },
        {
          name:'月子套房',
          img:'../../../images/icon/c.png'
        }
      ]
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
      // let that=this
      // var query = wx.createSelectorQuery();
      // query.select('.scoll0').boundingClientRect()		//dong是要计算盒子的高度
      // query.exec(function (res) {
      //   console.log(res);  
      //   console.log(res[0].height);
      //   that.setData({
      //     swHeight:res[0].height //这里拿到的是px
      //   })
      // })
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady: function () {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function () {
    // this.getPartnerList()
    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide: function () {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function () {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh: function () {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function () {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function () {

    },
    getPartnerList() {
        axios.post(api.dilatation_stationList).then(res => {
          
        })
      },
   //监听轮播图的下标
   monitorCurrent: function (e) {
    let current = e.detail.current;
    this.setData({
      current: current
    })
  },
  maternitySuite(){//月子套房
    console.log('1111');
     wx.navigateTo({
       url: '/pages/maternitySuite/maternitySuite',
     })
  },
  monthlyDiet(){//月子膳食
  wx.navigateTo({
    url: '/pages/monthlyDiet/monthlyDiet',
  })
  },
  nurseryTeam(){///护理团队
    wx.navigateTo({
      url: '/pages/nurseryTeam/nurseryTeam',
    })
  },
  comboDetails(){//优惠套餐详情
    wx.navigateTo({
      url: '/pages/discountPackage/discountPackage',
    })

  },
  postbirthRecovery(){//产后康复
    wx.navigateTo({
      url: '/pages/postbirthRecovery/postbirthRecovery',
    })
  },
  clubFacility(){//会所设施
    wx.navigateTo({
      url: '/pages/clubFacility/clubFacility',
    })
  },
  Starmie(){//宝妈评价
    wx.navigateTo({
      url: '/pages/starmie/Starmie',
    })
  },
  distribution(){//配送服务
    wx.navigateTo({
      url: '/pages/distribution/distribution',
    })
  },
  sign(){//签到
    wx.navigateTo({
      url: '/pages/signIn/signIn',
    })
  },
  switchTab(e){
    let that=this
    let current=e.detail.current
    that.setData({
      current:current
    })
    if (current==0) {
      var query = wx.createSelectorQuery();
      query.select('.scoll0').boundingClientRect()		//dong是要计算盒子的高度
      query.exec(function (res) {
        console.log(res);  
        console.log(res[0].height);
        that.setData({
          swHeight:res[0].height   //这里拿到的是px
        })
      })
    }else{
      var query = wx.createSelectorQuery();
      query.select('.scoll1').boundingClientRect()		//dong是要计算盒子的高度
      query.exec(function (res) {
        console.log(res);  
        console.log(res[0].height);
        that.setData({
          swHeight:res[0].height   //这里拿到的是px
        })
      })
    }
  }
})