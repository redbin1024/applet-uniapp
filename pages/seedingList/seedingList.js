// pages/seedingList/seedingList.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    customerPage:[],
    pageSize:10,
    pageNum:1,
    types:'',
    bgColor:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
this.customerPage()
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
    if(this.data.types==1){
      this.setData({
        pageNum: this.data.pageNum + 1,
      })
      this.customerPage()
      }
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

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  customerPage() {// 宝妈种草
		let left = this
		let data = {
			pageSize: left.data.pageSize,
			pageNum:left.data.pageNum,
			type:'USER'
		}
		axios.get(api.customerPage, data).then(res => {
			if (res.data.code == 200) {
        let data=res.data.rows
        let types =data.length ==10 ? 1 : 2;
        let dtnow;
        if (left.data.pageNum == 1) {
        dtnow = []
        } else {
        dtnow = left.data.customerPage
        }

				left.setData({
          customerPage: dtnow.concat(data),
          types:types
				})
			} else {
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
		})
  },
  next(e){
    let userId = e.currentTarget.dataset.userid
    let postId = e.currentTarget.dataset.postid
    wx.navigateTo({
      url: '/pages/seeding/seeding?userId='+userId+'&postId='+postId,
    })
  }
})