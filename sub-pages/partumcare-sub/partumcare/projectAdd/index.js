// sub-pages/partumcare-sub/partumcare/projectAdd/index.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    projectId:'',
    detail:{},
    projectName: '',
    unitPrice: '',
    laborCost: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let id=options.id
    if(id){
      this.setData({
        projectId:id
      })
      this.getDetail(id)
    }
  },

  getDetail(id) {
    axios.get(api.getNursingInfo, { projectId: id }).then(res => {
      if (res.data.code == 200) {
        this.setData({
          detail: res.data.data,
          projectName: res.data.data.projectName,
          laborCost: res.data.data.laborCost,
          unitPrice: res.data.data.unitPrice,
          projectId: res.data.data.projectId
        })
      }
    })  
  },

  onAdd() {
    let { projectName, unitPrice, laborCost, projectId } = this.data;
    if (!projectName) {
      wx.showToast({ title: '请输入项目名称', icon: 'none' });
      return;
    }
      if (!unitPrice) {
      wx.showToast({ title: '请输入定价', icon: 'none' });
      return;
    }
    let data = {
      projectName,
      unitPrice,
      laborCost
    }
    if (projectId) {
      data.projectId = projectId
    }
      axios.post(api.getNursingSave, data).then(res => {
        if (res.data.code == 200) {
          wx.showToast({ title: '提交成功', icon: 'none' });
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({ title: res.data.msg, icon: 'none' });
        }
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

  }
})