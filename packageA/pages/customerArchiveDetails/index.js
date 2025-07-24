// packageA/pages/customerArchiveDetails/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
	records: [
		{ content: '客户不接电话', 		timestamp: '2025-07-21 16:03:31' },
		{ content: '客户主动联系，有意向签约', timestamp: '2025-07-21 16:03:31' },
		{ content: '签约成功', timestamp: '2025-07-21 16:03:31' },
		{ content: '签约成功', timestamp: '2025-07-21 16:03:31' },
		{ content: '签约成功', timestamp: '2025-07-21 16:03:31' }
	  ],
	  unreadCount: 2 // 假设未读消息数量为2
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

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
  nextDetails(e){
	  let key=e.currentTarget.dataset.type
	  let url = "";
	  switch (key) {
		case '1':
			url = "/pages/newGuestCapital/clientDetails/clientDetails?customerId=1941378279991267329"+'&justsee=1';
			break;
		  case '2':
			url = "/packageA/pages/signDetails/index?id=4298"+'&justsee=1';
			break;
		  case '3':
			url = "/pages/nurse/bama/careDetails/index?id=1947907791925096450";
			break;
		  case '4':
			url = "/pages/nurse/bama/roundsDetails/index?id=1947907889518161922";
			break;
			case '5':
			  url = "/pages/backstage/index"
			  break;
			  case '6':
			  url = "/pages/nurse/baby/babyNurseDetails/index?id=1947609052706582530&babyId=1933426107656765442"
			  break;
			  case '7':
			  url = "/pages/nurse/baby/logDetails/index?id=1936337795221618689"
			  break;
			  case '8':
			  url = "/pages/nurse/baby/nurseDetails/index?id=1933426609539854338"
			  break;
			  case '9':
			  url = "/pages/nurse/baby/diaperDetails/indexid=1947901450129059841"
			  break;
			  case '10':
			  url = "/pages/nurse/baby/bathtubDetails/index?id=1947904020323053570"
			  break;
			  case '11':
			  url = "/pages/nurse/baby/pharmacyDetails/index?id=1947900134778548226"
			  break;
			  case '12':
			  url = "/sub-pages/demos/dataLogging/index?customerId=1907414627615031297&sourceType=2"
			  break;
			  case '13':
			  url = "/pages/backstage/index"
	  }
	  wx.navigateTo({
		url: url,
	  });
	 
  },
})