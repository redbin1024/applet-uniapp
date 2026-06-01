const axios = require('../../../../../utils/request.js').default;
const api = require('../../../../../config/api.js');

Page({
  data: {
    content: '',
    historyList: [],
    customerId: ''
  },

  onLoad(options) {
    if (options.id) {
      this.setData({
        customerId: options.id
      });
      this.getFollowLogs();
    }
  },

  getFollowLogs() {
    axios.get(api.getFollowLogs, {
      customerId: this.data.customerId,
    }).then(res => {
      if (res.data.code === 200) {
        const list = res.data.data || [];
        this.setData({
          historyList:list
        });
      }
    }).catch(err => {
      console.error('Failed to fetch logs', err);
    });
  },

  onInput(e) {
    this.setData({
      content: e.detail.value
    });
  },

  onConfirm() {
    if (!this.data.content) {
      wx.showToast({
        title: '请输入跟进内容',
        icon: 'none'
      });
      return;
    }
    
    wx.showLoading({
      title: '提交中...',
    });

    axios.post(api.getAddFollowLogs, {
      customerId: this.data.customerId,
      notes: this.data.content
    }).then(res => {
      wx.hideLoading();
      if (res.data.code === 200) {
        wx.showToast({
          title: '提交成功',
          icon: 'success'
        });
        this.setData({
          content: ''
        });
        // Refresh the list
        wx.navigateBack();
      } else {
        wx.showToast({
          title: res.data.msg || '提交失败',
          icon: 'none'
        });
      }
    }).catch(err => {
      wx.hideLoading();
      wx.showToast({
        title: '请求失败',
        icon: 'none'
      });
    });
  },

  formatDate(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}年${month}月${day}日`;
  }
});