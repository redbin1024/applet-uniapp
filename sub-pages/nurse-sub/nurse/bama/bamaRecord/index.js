const axios = require('../../../../../utils/request.js').default;
const api = require('../../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    list:[],
    customerId:'',
    sourceType:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.setData({
    customerId:options.customerId,
    sourceType:options.sourceType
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
    this.getList(this.data.customerId)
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
  next(e){
    let id=e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/sub-pages/nurse-sub/nurse/bama/bamaAddCF/index?customerId='+this.data.customerId+'&id='+id,
    })
  },
  add(){
    wx.navigateTo({
      url: '/sub-pages/nurse-sub/nurse/bama/bamaAddCF/index?customerId='+this.data.customerId,
    })
  },
  bamaCareDelete(e){
    let id=e.currentTarget.dataset.id
    let left=this
    wx.showModal({
      title: '提示',
      content: '确定删除该记录吗?',
      success: function (res) {
        if (res.confirm) {
          let param = {
            id:id,
          };
          axios
            .get(api.bamaRoundsDelete, param)
            .then((res) => {
              if (res.data.code == 200) {
                wx.showToast({
                  title:  '删除成功',
                  icon: 'none',
                  duration: 2000//持续的时间
                })
                left.getList(left.data.customerId)
              }else{
                wx.showToast({
                  title:  res.data.msg,
                  icon: 'none',
                  duration: 2000//持续的时间
                })
              }
            });
        } else if (res.cancel) {
          
        }
      },
      fail: function (err) {
        console.error('弹窗失败', err);
        // 弹窗失败的错误处理
      }
    });
    
  },
  getList(customerId){
    let left=this
    let param = {
      customerId:customerId,
    };
    axios
      .get(api.bamaRoundsList, param)
      .then((res) => {
        if (res.data.code == 200) {
          left.setData({
                  list:res.data.data
                })
          // let data=res.data.rows
          // let types =data.length == 10 ? 1 : 2;
          // let dtnow;
          // if (left.data.pageNum == 1) {
          // dtnow = []
          // } else {
          // dtnow = left.data.list
          // }
          //     left.setData({
          //       list:dtnow.concat(data),
          //        types:types,
          //     })
        }
      });
  },
  nextDetails(e){
    //详情
    let id=e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/sub-pages/nurse-sub/nurse/bama/roundsDetails/index?id='+id,
    })
  },
  signNext(e){
	let id=e.currentTarget.dataset.id
	let Interface='bamaRoundsDetail'
	wx.navigateTo({
        url: '/sub-pages/sales-section-sub/salesSection/signatureDetails/index?id='+id+'&Interface='+Interface,
      })
  }
})