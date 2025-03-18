// pages/newLogin/employeeManagement/employeeManagement.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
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
      getList(){
        let left=this
        let data={
          pageSize:left.data.pageSize,
          pageNum:left.data.pageNum,
        }
        axios.get(api.employeePage,data).then(res => {
          if(res.data.code==200){
            let data=res.data.rows
            let types =data.length == 10 ? 1 : 2;
            let dtnow;
            if (left.data.pageNum == 1) {
            dtnow = []
            } else {
            dtnow = left.data.myPageList
            }
             data.forEach(item => {
               item.check=false
             });
             let dataList=dtnow.concat(data)
                left.setData({
                  hasData: dataList.length==0, // 根据数据是否为空更新hasData
                  myPageList:dataList,
            types:types,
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
  employeeDel(e){//删除
    let left=this
    let id= e.currentTarget.dataset.id
    let disable= e.currentTarget.dataset.disable
    wx.showModal({
      title: '提示',
      content: disable?'确定禁用该服务人员吗?':'确定启用该服务人员吗?',
      success: function (res) {
        if (res.confirm) {
          left.getRemove(id,disable)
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
  getRemove(id,disable){
    let left=this
    let data={
      employeeId:id,
      disable:!disable
    }
    axios.post(api.employeeDisable,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '操作成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        left.getList()
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
  addEmployee(){//新增
    wx.navigateTo({
      url: '/pages/serviceStaff/serviceAdd/index',
    })
  },
  updateEmployee(e){//修改
    let id=e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/serviceStaff/serviceAdd/index?id='+id,
    })
  }

})