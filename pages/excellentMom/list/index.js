const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    duration: 500,
    hintShow:true,
    hintList:['http://cdn.xiaodingdang1.com/2025/03/04/d93daa00d63e4ea3b920ed4ed7cc1f68.png','http://cdn.xiaodingdang1.com/2025/03/04/62b2ca26ae204ee99d6bc5b6f7585fb0.png'
      ],
    pageSize: 10,
    pageNum: 1,
    types:'',
    listData:[],
    hasData:false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getRecord()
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
    this.setData({
      pageNum:1
    })
    this.getList()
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
      this.getList()
      }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  add(){
    wx.navigateTo({
      url: '/pages/excellentMom/add/index',
    })
  },
  getList() {
    wx.showLoading({
      title: "加载中",
    });
    let left=this
    const param = {
        pageSize:left.data.pageSize,
        pageNum:left.data.pageNum,
    };
    axios.get(api.diaryMomPage, param)
      .then((res) => {
        if (res.data.code == 200) {
          wx.hideLoading();
          let data=res.data.rows
          let types =data.length == 10 ? 1 : 2;
          let dtnow;
          if (left.data.pageNum == 1) {
          dtnow = []
          } else {
          dtnow = left.data.listData
          }
          let dataList=dtnow.concat(data)
              left.setData({
                hasData: dataList.length==0, // 根据数据是否为空更新hasData
                listData:dataList,
                 types:types,
              })
        }
      });
  },
  details(e){
    //查看
    let id=e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/excellentMom/details/index?id='+id,
    })
  },
  update(e){
    //修改
    let id=e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/excellentMom/update/index?id='+id,
    })
  },
  delete(e){
    //删除
    let left=this
    let id=e.currentTarget.dataset.id
    wx.showModal({
      title: '提示',
      content: '确定删除该优质宝妈吗?',
      success: function (res) {
        if (res.confirm) {
          left.getRemove(id)
          console.log('用户点击确定');
          // 用户点击确定后的逻辑处理
        } else if (res.cancel) {
          console.log('用户点击取消');
          // 用户点击取消后的逻辑处理
        }
      },
      fail: function (err) {
        console.error('弹窗失败', err);
        // 弹窗失败的错误处理
      }
    });
  },
  getRemove(id){//删除
    let left=this
    let data={
      id:id
    }
    axios.get(api.diaryMomDelete, data)
      .then((res) => {
        if (res.data.code == 200) {
          wx.showToast({
            title: '删除成功',
            icon: 'none',
            duration: 2000//持续的时间
          })
          left.setData({
            pageNum:1
          })
          left.getList()
        }else{
          wx.showToast({
            title: res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
      });
  },
  switch1Change(e){
    //是否推荐
    let id=e.currentTarget.dataset.id
    let left=this
    let data={
      id:id
    }
    axios.get(api.diaryMomIsShow, data)
      .then((res) => {
        if (res.data.code == 200) {
          wx.showToast({
            title: '推荐成功',
            icon: 'none',
            duration: 2000//持续的时间
          })
          left.setData({
            pageNum:1
          })
          left.getList()
        }else{
          wx.showToast({
            title: res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
      });
  },
  getRecord(){//指引记录判断
    let left=this
    let data={
      module:'优质宝妈'
    }
    axios.get(api.getRecord,data).then(res => {
      if(res.data.code==200){
           left.setData({
            hintShow:res.data.data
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
  hintClick(){
    this.setData({
      hintShow:false
    })
  },
})