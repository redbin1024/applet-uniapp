const axios = require('../../../../../utils/request').default;
const api = require('../../../../../config/api');
Page({
  data: {
    customerId: '',
    customerDetail: {},
    orderId: ''
  },
  onLoad(options) {
    if (options && options.id) {
      this.setData({ customerId: options.id });
      this.getCustomerDetail(options.id);
    }
  },
  onShow() {
    if (this.data.orderId) {
        this.getCustomerDetail(this.data.customerId);
    }
  },
  getCustomerDetail(id) {
    const params = { id };
    axios.get(api.getCustomerDetail, params).then(res => {
      if (res.data.code === 200) {
        this.setData({
          customerDetail: res.data.data || {}
        });
      } else {
        wx.showToast({
          title: res.data.msg || '加载失败',
          icon: 'none',
          duration: 2000
        });
      }
    }).catch(() => {
      wx.showToast({
        title: '请求失败',
        icon: 'none',
        duration: 2000
      });
    });
  },
  bindNotes(e){
    this.setData({
      'customerDetail.notes': e.detail.value
    });
  },
  sign(){
     const id = this.data.customerId;
     const that = this;
    wx.navigateTo({
      url: '/sub-pages/partumcare-sub/partumcare/salesSection/contractDetail/index?id=' + id+'&mobile='+JSON.stringify(that.data.customerDetail),
    });
  },
  update(){
    const id = this.data.customerId;
    wx.navigateTo({
      url: '/sub-pages/partumcare-sub/partumcare/salesSection/add/index?id=' + id
    });
  }
})
