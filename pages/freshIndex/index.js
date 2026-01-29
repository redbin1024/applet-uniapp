
// pages/newIndex/index.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
	topList:'',
    bgColor:'',
    roleCode:'',
    nurseList:[],
    showBtn:false,
    customerId:"",
    tabIndex:0,
    name:'',
    momName:"",
    startDate:'',
    endDate:'',
    codeType:'',
    showCustomMenu: false,
	selectedCustomer: {},
	scrollViewHeight:0
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    
    // if(token){
    //   this.loginDetail()
	// }


  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
	let left=this
// 	wx.getSystemInfo({
// 		success: function (res) {
// 			const query = wx.createSelectorQuery()
// query.select('#scrollView').boundingClientRect()
// query.selectViewport().scrollOffset()
// query.exec(function(res){
// 	console.log(res);
//   res[0].top       // #the-id节点的上边界坐标
//   res[1].scrollTop // 显示区域的竖直滚动位置
//   console.log(res[0].top ,res[1].scrollTop);
// })
		//   const query = wx.createSelectorQuery().select('#scrollView').in(left);
		//   query
		// 	.boundingClientRect((data) => {
		// 		console.log(data);
		// 		left.setData({
		// 			scrollViewHeight: res.windowHeight - data.top
		// 		})
		// 	})
		// 	.exec();
	// 	},
	//   });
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
    let roleCode=wx.getStorageSync('roleCode')
    let codeType=roleCode=='ADMIN'||roleCode=='APP_SUPER_ADMIN'||roleCode=='BOSS'?1:roleCode=='SALES'||roleCode=='SALES_MANAGER'?2:3
    this.setData({
      roleCode:roleCode,
      codeType:codeType
     })

	this.getNurseList()
	this.getCareTopInfo()
	this.getTemplateByType()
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
  getTemplateByType(){//微信消息推送模板配置相关接口
	let left=this
	let data={
		type:'birthday'
	}
    axios.get(api.getTemplateByType,data).then(res => {
        if(res.data.code==200){
            wx.setStorageSync('tmplIds', res.data.data.templateId)
        }else{
          
        }
    })
  },
  complaint(){
    wx.navigateTo({
      url: '/pages/complaint/complaintList/complaint?ifType='+this.data.codeType,
    })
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
      url: '/sub-pages/guest-capital-sub/newGuestCapital/newRoom/room',
    })
  },
   capital(e){//订单查看
    let type=e.currentTarget.dataset.type
    if(type==1){
      wx.navigateTo({
              url: '/sub-pages/guest-capital-sub/newGuestCapital/signContract/signContract',
            })
    }else if(type==2){
              wx.navigateTo({
        url: '/sub-pages/sales-section-sub/salesSection/orderManage/index',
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
            // url = "/sub-pages/demos/salesSection/salesSection";
            url = "/pages/newSalesSection/index";
            
            break;
          case '1':
            // url = "/sub-pages/guest-capital-sub/newGuestCapital/room/room?tab=sale";
            url = "/sub-pages/guest-capital-sub/newGuestCapital/newRoom/room";
            break;
          case '2':
            url = "/pages/guestCapital/index";
            break;
          case '3':
            // url = "/sub-pages/demos/analysis/index";
            // url = "/sub-pages/demos/dataMessageS/dataMessage";
            url = "/sub-pages/demos/dataAnalysis/index";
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
          url: '/sub-pages/packageA-sub/salesSection/index',
        })
      },
      room(){//房态管理
        wx.navigateTo({
          url: '/sub-pages/guest-capital-sub/newGuestCapital/newRoom/room',
        })
    
      },
      dataMessage(){//会所数据
        // wx.navigateTo({
        //   url: '/sub-pages/guest-capital-sub/newGuestCapital/indexs/indexs',
        // })
        wx.navigateTo({
          url: '/pages/dataAnalysis/index',
        })
      },
       capital(){//签约管理
        //     wx.navigateTo({
        //       url: '/sub-pages/guest-capital-sub/newGuestCapital/signContract/signContract',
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
              url: '/sub-pages/nurse-sub/nurse/index/index',
            })
          },
          getNurseList(){//查询宝妈护理列表
            let left=this
            let data={
              momName:left.data.momName
            }
                  axios.get(api.getNurseList,data).then(res => {
                      if(res.data.code==200){
                        left.setData({
                          nurseList:res.data.data,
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
          bindInput(e){
            let value=e.detail.value
            this.setData({
                  momName:value
            })
            this.getNurseList()
          },
          babyList(e){//宝宝
            let babyType=e.currentTarget.dataset.type
            wx.navigateTo({
              url: '/sub-pages/nurse-sub/nurse/baby/babyList/index?customerId='+this.data.customerId+'&babyType='+babyType+'&sourceType=1',
            })
          },
          bamaList(e){//宝妈
            let babyType=e.currentTarget.dataset.type
            if (babyType==7) {
              wx.navigateTo({
                url: '/sub-pages/demos/dataLogging/index?customerId='+this.data.customerId+'&sourceType=1',
              })
            }else if(babyType==8){
              wx.navigateTo({
                url: '/sub-pages/nurse-sub/nurse/bama/bamaList/index?customerId='+this.data.customerId+'&babyType='+babyType+'&sourceType=1',
              })
            }else if(babyType==9){
              wx.navigateTo({
                url: '/sub-pages/nurse-sub/nurse/bama/bamaRecord/index?customerId='+this.data.customerId+'&babyType='+babyType+'&sourceType=1',
              })
            }
           
          },
          addClick(e){
            let item=e.currentTarget.dataset.item
            wx.navigateTo({
              url: '/sub-pages/nurse-sub/nurse/baby/babyMessage/index?customerId='+item.customerId+'&customerName='+item.customerName, 
            })
          },
          next(e){
            let customerId=e.currentTarget.dataset.id
            let name=e.currentTarget.dataset.name
            let startDate=e.currentTarget.dataset.start
            let endDate=e.currentTarget.dataset.end
            this.setData({
              showBtn:!this.data.showBtn,
              customerId:customerId,
              name:name,
              endDate:endDate,
              startDate:startDate,
              showCustomMenu: true,
              selectedCustomer: {
                customerId: customerId,
                customerName: name,
                endDate: endDate
              }
            })
          },
          showFalse(){
            this.setData({
              showBtn:!this.data.showBtn,
            })
          },
          bama(){
            this.setData({
              tabIndex:1
            })
          },
          baby(){
            this.setData({
              tabIndex:0
            })
          },
            // 隐藏customMenu
  hideCustomMenu(){
    this.setData({
      showCustomMenu: false,
      selectedCustomer: {}
    })
  },
  getCareTopInfo(){//护理端-获取头部统计信息
    let left=this
          axios.get(api.getCareTopInfo).then(res => {
              if(res.data.code==200){
                left.setData({
                  topList:res.data.data,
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
})