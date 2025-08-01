const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
	detailsList:'',
	name:'',
	babyNameList: [], // 示例数据，实际应从接口获取
	babyNameIndex: 0,
	babyList:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
	  this.setData({
		  name:options.name
	  })
  this.bamaCareDetail(options.customerId)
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
  bamaCareDetail(id){
    let left=this
    let data={
		customerId:id
    }
    axios.get(api.getDetailByCustomerId,data).then(res => {
        if(res.data.code==200){
		  let data=res.data.data
		  let babyNameList=[]
		  if(res.data.data.length>0){
			  data.forEach(item => {
				babyNameList.push(item.babyName)
			  });
			left.setData({
				detailsList:data[0],
				babyList:data,
				babyNameList:babyNameList
			  })
		  }
          
        }else{
          wx.showToast({
            title:  res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
    })
  },
  previewImage: function(e) {
    var current = e.currentTarget.dataset.src;
    var url = e.currentTarget.dataset.url;
    wx.previewImage({
      current: current, // 当前显示图片的http链接
      urls: url// 需要预览的图片http链接列表
    })
  },
  
  bindBabyNamePickerChange: function(e) {
	  let index=e.detail.value
    this.setData({
	  babyNameIndex:index,
	  detailsList:this.data.babyList[index]
	})
  },
})
