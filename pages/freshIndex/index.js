
// pages/newIndex/index.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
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
    // if(token){
    //   this.loginDetail()
    // }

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
    // let token=wx.getStorageSync('token')
    // if(!token){
		// 	wx.redirectTo({
		// 		url: '/pages/newLogin/login/login',
		// 	})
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
  login(){
		wx.redirectTo({
				url: '/pages/newLogin/login/login',
			})
  },
  loginDetail(){//登录
    let left=this
    axios.get(api.loginDetail).then(res => {
        if(res.data.code==200 && res.data.data){
          // left.setData({
          //   roleCode:res.data.data.roleCode
          //  })
           wx.setStorageSync('phone', res.data.data.phone)
           wx.setStorageSync('tenantId', res.data.data.tenantId)
           wx.setStorageSync('userId', res.data.data.userId)
           wx.setStorageSync('companyName', res.data.data.companyName)
           wx.setStorageSync('roleCode', res.data.data.roleCode)
           left.setData({
            roleCode:wx.getStorageSync('roleCode')
           })
        }else{
          wx.redirectTo({
            url: '/pages/newLogin/login/login',
          })
        }
    })
  },
  room(){//房态管理
    wx.navigateTo({
      url: '/pages/newGuestCapital/newRoom/room',
    })
  },
   capital(e){//订单查看
    let type=e.currentTarget.dataset.type
    if(type==1){
      wx.navigateTo({
              url: '/pages/newGuestCapital/signContract/signContract',
            })
    }else if(type==2){
              wx.navigateTo({
        url: '/pages/salesSection/orderManage/index',
      })
    }
      },
    employeeManagement(){//员工管理
      // wx.navigateTo({
      //   url: '/pages/newsRoom/newEntrance/newEntrance',
      // })
      wx.navigateTo({
        url: '/pages/disposition/index',
      })
      },
      quit(){
        //退出
        wx.showModal({
          title: '提示',
          content: '确定要退出当前账号吗?',
          success: function (res) {
            if (res.confirm) {
              // 用户点击确定后的逻辑处理
              wx.removeStorageSync('phone')
        wx.removeStorageSync('token')
        wx.removeStorageSync('tenantId')
        wx.removeStorageSync('userId')
        wx.removeStorageSync('companyName')
        wx.removeStorageSync('roleCode')
        wx.removeStorageSync('refreshIf')
        wx.redirectTo({
          url: '/pages/newLogin/login/login',
        })
            } else if (res.cancel) {
              // 用户点击取消后的逻辑处理
            }
          },
          fail: function (err) {
            console.error('弹窗失败', err);
            // 弹窗失败的错误处理
          }
        });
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
            url = "/pages/guestCapital/index";
            break;
          case '3':
            // url = "/sub-pages/demos/analysis/index";
            url = "/sub-pages/demos/dataMessageS/dataMessage";
            break;
            case '4':
              // url = "/pages/excellentMom/list/index";
              url = "/pages/backstage/index";
        }
        wx.navigateTo({
          url: url,
        });
      },
      guestCapital(){//客资跟踪
        // wx.navigateTo({
        //   url: '/sub-pages/demos/guestCapital/guestCapital',
        // })
        wx.navigateTo({
          url: '/packageA/pages/salesSection/index',
        })
      },
      room(){//房态管理
        wx.navigateTo({
          url: '/pages/newGuestCapital/newRoom/room',
        })
    
      },
      dataMessage(){//会所数据
        // wx.navigateTo({
        //   url: '/pages/newGuestCapital/indexs/indexs',
        // })
        wx.navigateTo({
          url: '/pages/dataAnalysis/index',
        })
      },
       capital(){//签约管理
        //     wx.navigateTo({
        //       url: '/pages/newGuestCapital/signContract/signContract',
        //     })
        wx.navigateTo({
                      url: "/pages/management/newDataAnalysis/newDataAnalysis",
                    });
          
          },
        clientList(){
          //客户列表
          wx.navigateTo({
            url: '/pages/clientList/list/list',
          })
        },
        employeeManagement(){//员工管理
          //  wx.navigateTo({
          //    url: '/pages/newLogin/employeeManagement/employeeManagement',
          //  })
          // wx.navigateTo({
          //   url: '/pages/newsRoom/entrance/entrance',
          // })
          // wx.navigateTo({
          //   url: '/pages/newsRoom/newEntrance/newEntrance',
          // })
          wx.navigateTo({
            url: '/pages/HTconfiguration/index',
          })
          
          },
          install(){//设置
          wx.navigateTo({
            url: '/pages/install/index',
          })
          },
          nursing(){
            //护理管理
            wx.navigateTo({
              url: '/pages/nurse/index/index',
            })
          }
})