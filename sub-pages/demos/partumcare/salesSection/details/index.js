const axios = require('../../../../../utils/request').default;
const api = require('../../../../../config/api');
Page({
  data: {
    customerId: '',
    customerDetail: {}
  },
  onLoad(options) {
    if (options && options.id) {
      this.setData({ customerId: options.id });
      this.getCustomerDetail(options.id);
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
    wx.navigateTo({
      url: '/sub-pages/demos/partumcare/salesSection/contractDetail/index?id=' + id
    });
    // const id = this.data.customerId;
    // wx.showModal({
    //   title: '提示',
    //   content: '确定要签约吗？',
    //   success: (res) => {
    //     if (res.confirm) {
    //       axios.post(api.contract, { customerId: id }).then(res => {
    //         if (res.data.code === 200) {
    //           wx.showToast({ title: '签约成功', icon: 'success' });
    //           this.getCustomerDetail(id);
    //         } else {
    //           wx.showToast({ title: res.data.msg || '签约失败', icon: 'none' });
    //         }
    //       }).catch(() => {
    //         wx.showToast({ title: '请求失败', icon: 'none' });
    //       });
    //     }
    //   }
    // });
  },
  update(){
    const id = this.data.customerId;
    wx.navigateTo({
      url: '/sub-pages/demos/partumcare/salesSection/add/index?id=' + id
    });
  }
})
