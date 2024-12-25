// pages/newGuestCapital/index/index.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bgColor:'',
    roleCode:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      roleCode:wx.getStorageSync('roleCode')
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
    let token=wx.getStorageSync('token')
    if(!token){
			wx.redirectTo({
				url: '/pages/newLogin/login/login',
			})
    }
    // if(token){
    //   this.loginDetail()
    // }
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
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:''
      })
    }
  },
  guestCapital(){//客资跟踪
    wx.navigateTo({
      url: '/sub-pages/demos/guestCapital/guestCapital',
    })
  },
  room(){//房态管理
    wx.navigateTo({
      url: '/pages/newGuestCapital/newRoom/room',
    })

  },
  dataMessage(){//会所数据
    wx.navigateTo({
      url: '/pages/newGuestCapital/indexs/indexs',
    })
  },
  employeeManagement(){//员工管理
  //  wx.navigateTo({
  //    url: '/pages/newLogin/employeeManagement/employeeManagement',
  //  })
  // wx.navigateTo({
  //   url: '/pages/newsRoom/entrance/entrance',
  // })
  wx.navigateTo({
    url: '/pages/newsRoom/newEntrance/newEntrance',
  })

  
  },
   capital(){//签约管理
        wx.navigateTo({
          url: '/pages/newGuestCapital/signContract/signContract',
        })
      },
    onClick(e) {//销售端
      let index = e.currentTarget.dataset.index;
      console.log(index);
      let url = "";
      switch (index) {
        case '0':
          url = "/sub-pages/demos/salesSection/salesSection";
          break;
        case '1':
          // url = "/pages/newGuestCapital/room/room?tab=sale";
          url = "/pages/newGuestCapital/newRoom/room";
          break;
        case '2':
          url = "/pages/salesSection/enter/index";
          break;
        case '3':
          // url = "/sub-pages/demos/analysis/index";
          url = "/sub-pages/demos/dataMessageS/dataMessage";
      }
      wx.navigateTo({
        url: url,
      });
    },
    loginDetail(){//登录
      let left=this
      axios.get(api.loginDetail).then(res => {
          if(res.data.code==200 && res.data.data){
            left.setData({
              roleCode:res.data.data.roleCode
             })
             wx.setStorageSync('phone', res.data.data.phone)
             wx.setStorageSync('tenantId', res.data.data.tenantId)
             wx.setStorageSync('userId', res.data.data.userId)
             wx.setStorageSync('companyName', res.data.data.companyName)
          }else{
            wx.redirectTo({
              url: '/pages/newLogin/login/login',
            })
          }
      })
    },
    complaint(e){
      //客户投诉
      let type=e.currentTarget.dataset.type
      wx.navigateTo({
        url: '/pages/complaint/complaintList/complaint?type='+type,
      })
    },
    clientList(){
      //客户列表
      wx.navigateTo({
        url: '/pages/clientList/list/list',
      })
    }
  
})