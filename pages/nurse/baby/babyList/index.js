const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    pageSize: 10,
    pageNum: 1,
    types:'',
    list:[],
    customerId:'',
    babyType:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    
    this.setData({
      customerId:options.customerId,
      babyType:options.babyType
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
    // if(this.data.types==1){
    //   this.setData({
    //     pageNum: this.data.pageNum + 1,
    //   })
    //   this.getList()
    //   }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  add(){
    if(this.data.babyType==1){//喂奶记录
      wx.navigateTo({
        url: '/pages/nurse/baby/babyRecordAdd/index?customerId='+this.data.customerId,
      })
    }else if(this.data.babyType==2){//宝宝护理
      wx.navigateTo({
        url: '/pages/nurse/baby/babyAdd/index?customerId='+this.data.customerId,
      })
    }
    
  },
  babyFeedingDelete(e){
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
            .get(left.data.babyType==1?api.babyFeedingDelete:left.data.babyType==2?api.babyCareDelete:'', param)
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
      .get(left.data.babyType==1?api.babyFeedingList:left.data.babyType==2?api.babyCareList:'', param)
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
  next(e){
    let id=e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/nurse/baby/babyRecordAdd/index?id='+id+'&customerId='+this.data.customerId,
    })
  }
})