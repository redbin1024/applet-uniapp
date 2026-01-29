Component({

  /**
   * 组件的属性列表
   */
  properties: {

  },

  /**
   * 组件的初始数据
   */
  data: {

  },
  lifetimes:{
  attached:function (params) {
	  this.getjurisdiction()
  }
  },
  /**
   * 组件的方法列表
   */
  methods: {
	getjurisdiction(){
		let roleCode=wx.getStorageSync('roleCode')
		this.setData({
			roleCode:roleCode
		})
	},
	guestCapital(){//客资跟踪
		wx.navigateTo({
		  url: '/sub-pages/packageA-sub/salesSection/index',
		})
	  },
	  room(){//房态管理
		wx.navigateTo({
		  url: '/sub-pages/guest-capital-sub/newGuestCapital/newRoom/room',
		})
	  },
	  nursing(){
		//护理管理
		wx.navigateTo({
		  url: '/sub-pages/nurse-sub/nurse/index/index',
		})
	  },
	  dataMessage(){//会所数据
		wx.navigateTo({
		  url: '/pages/dataAnalysis/index',
		})
	  },
	  employeeManagement(){//员工管理
		wx.navigateTo({
		  url: '/pages/HTconfiguration/index',
		})
		
		},
		onClick(e) {//销售端
			let index = e.currentTarget.dataset.index;
			console.log(index);
			let url = "";
			switch (index) {
			  case '0':
				// url = "/sub-pages/demos/salesSection/salesSection";
				url = "/pages/newSalesSection/index";
				wx.requestSubscribeMessage({
					tmplIds: [wx.getStorageSync('tmplIds')],
					success(res) {
					},
					fail(res) {
					  console.log(res)
					}
				  });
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
break;
case '5':
				  // url = "/pages/excellentMom/list/index";
				  url = "/sub-pages/demos/partumcare/service/index";
break;
case '6':
				  // url = "/pages/excellentMom/list/index";
				  url = "/sub-pages/demos/partumcare/leaveList/index";
break;
case '8':
				  // url = "/pages/excellentMom/list/index";
				  url = "/sub-pages/demos/partumcare/serviceRecord/index";
break;
				  case '7':
				  // url = "/pages/excellentMom/list/index";
				  url = "/sub-pages/demos/partumcare/salesSection/index/index";
			}
			wx.navigateTo({
			  url: url,
			});
		  },
		   capital(){//签约管理
			//     wx.navigateTo({
			//       url: '/sub-pages/guest-capital-sub/newGuestCapital/signContract/signContract',
			//     })
			wx.navigateTo({
			              url: "/pages/management/newDataAnalysis/newDataAnalysis",
			            });
			  
			  },
  },
  
})