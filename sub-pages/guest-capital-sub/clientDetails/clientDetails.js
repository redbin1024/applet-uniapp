// sub-pages/guest-capital-sub/clientDetails/clientDetails.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    customerDetail: '',
    justsee: 0,
    isSalesRole: false,
    isExpant: true,
    followList: [],
    recoverList: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const roleCode = wx.getStorageSync('roleCode');
    const isSalesRole = roleCode === 'SALES' || roleCode === 'SALES_MANAGER';

    this.setData({
      isSalesRole: isSalesRole,
    });

    // 兼容两种参数名：customerId 或 id
    const customerId = options.customerId || options.id;
    if (customerId) {
      this.getCustomerDetail(customerId);
    }
    if (options.justsee) {
      this.setData({
        justsee: options.justsee
      });
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {},

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {},

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {},

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {},

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},

  getCustomerDetail(customerId) {
    let left = this;
    let data = {
      customerId: customerId
    };
    axios.get(api.customerDetail, data).then(res => {
      if (res.data.code == 200) {
        const detail = res.data.data;
        left.setData({
          customerDetail: detail,
          followList: detail.followUpLogs || [],
          'customerDetail.followUpLogs': (detail.followUpLogs || []).slice(0, 1),
          recoverList: (detail.followUpLogs || []).slice(0, 1),
        });
        wx.hideLoading();
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000
        });
      }
    });
  },

  // 点击联系方式拨号
  phoneCall() {
    const tel = this.data.customerDetail && this.data.customerDetail.tel;
    if (!tel) {
      wx.showToast({ title: '暂无联系方式', icon: 'none' });
      return;
    }
    wx.makePhoneCall({ phoneNumber: String(tel) });
  },

  // 跟进记录展开/收起
  onClickEx() {
    this.setData({
      isExpant: !this.data.isExpant,
    });
    if (this.data.isExpant) {
      this.setData({
        'customerDetail.followUpLogs': this.data.recoverList,
      });
    } else {
      this.setData({
        'customerDetail.followUpLogs': this.data.followList,
      });
    }
  },

  // 修改
  update() {
    wx.navigateTo({
      url: '/sub-pages/sales-section-sub/salesSection/editCustom/index?id=' + this.data.customerDetail.customerId,
    });
  },

  // 签约
  onJumpSign() {
    console.log('onJumpSign called, customerDetail:', this.data.customerDetail);
    const id = this.data.customerDetail.customerId;
    const tel = this.data.customerDetail.tel || '';
    if (!id) {
      wx.showToast({ title: '客户数据未加载', icon: 'none' });
      return;
    }
    wx.navigateTo({
      url: '/sub-pages/sales-section-sub/salesSection/singingInput/index?customerId=' + id + '&tel=' + tel,
      fail(err) {
        console.error('navigateTo failed:', err);
        wx.showToast({ title: '跳转失败', icon: 'none' });
      }
    });
  },

  // 删除（仅管理员可用）
  delete() {
    let left = this;
    wx.showModal({
      title: '提示',
      content: '确定删除这个客户吗？',
      success: function(res) {
        if (res.confirm) {
          left.getCustomerDelete(left.data.customerDetail.customerId);
        }
      },
      fail: function(err) {
        console.error('弹窗失败', err);
      }
    });
  },

  getCustomerDelete(customerId) {
    let data = {
      customerId: customerId
    };
    axios.get(api.customerTrackDelete, data).then(res => {
      if (res.data.code == 200) {
        wx.showToast({
          title: '删除成功',
          icon: 'none',
          duration: 2000
        });
        wx.navigateBack({
          delta: 1
        });
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000
        });
      }
    });
  },
});