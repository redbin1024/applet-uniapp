const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
	records: [],
	  unreadCount: 2, // 假设未读消息数量为2
	  archiveGetDetail:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.archiveGetDetail(options.archiveId)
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
			url = "/sub-pages/guest-capital-sub/clientDetails/clientDetails?justsee=1"+'&customerId='+this.data.archiveGetDetail.customerId;
			break;
		  case '2':
			url = "/sub-pages/sales-section-sub/salesSection/signDetails/index?justsee=1"+'&id='+this.data.archiveGetDetail.customerContractId;
			break;
		  case '3':
			url = "/sub-pages/nurse-sub/nurse/bama/bamaList/index?babyType=8&sourceType=2"+'&customerId='+this.data.archiveGetDetail.customerId;
			break;
		  case '4':
			url = "/sub-pages/nurse-sub/nurse/bama/bamaRecord/index?babyType=9&sourceType=2"+'&customerId='+this.data.archiveGetDetail.customerId;
			break;
			case '5':
			  url = "/sub-pages/nurse-sub/nurse/baby/babyDetails/index?customerId="+this.data.archiveGetDetail.customerId+'&name='+this.data.archiveGetDetail.name
			  break;
			  case '6':
			  url = "/sub-pages/nurse-sub/nurse/baby/babyList/index?babyType=2&sourceType=2"+'&customerId='+this.data.archiveGetDetail.customerId
			  break;
			  case '7':
			  url = "/sub-pages/nurse-sub/nurse/baby/babyList/index?babyType=5&sourceType=2"+'&customerId='+this.data.archiveGetDetail.customerId
			  break;
			  case '8':
			  url = "/sub-pages/nurse-sub/nurse/baby/babyList/index?babyType=1&sourceType=2"+'&customerId='+this.data.archiveGetDetail.customerId
			  break;
			  case '9':
			  url = "/sub-pages/nurse-sub/nurse/baby/babyList/index?babyType=4&sourceType=2"+'&customerId='+this.data.archiveGetDetail.customerId
			  break;
			  case '10':
			  url = "/sub-pages/nurse-sub/nurse/baby/babyList/index?babyType=6&sourceType=2"+'&customerId='+this.data.archiveGetDetail.customerId
			  break;
			  case '11':
			  url = "/sub-pages/nurse-sub/nurse/baby/babyList/index?babyType=3&sourceType=2"+'&customerId='+this.data.archiveGetDetail.customerId
			  break;
			  case '12':
			  url = "/sub-pages/nurse-sub/nurse/dataLogging/index?sourceType=2"+'&customerId='+this.data.archiveGetDetail.customerId
			  break;
			  case '13':
			  url = "/sub-pages/nurse-sub/nurse/menuDetails/index?customerId="+this.data.archiveGetDetail.customerId+'&serviceStartDate='+this.data.archiveGetDetail.serviceStartDate
	  }
	  wx.navigateTo({
		url: url,
	  });
	 
  },
  archiveGetDetail(archiveId){//获取客户存档详情
	let left=this
	let data={
		archiveId:archiveId
	}
    axios.get(api.archiveGetDetail,data).then(res => {
			if(res.data.code==200){
               let data=res.data.data
           left.setData({
			archiveGetDetail:data,
			records:data.followUpLogs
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