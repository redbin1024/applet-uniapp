const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    customerMenu: '',
    customerNames: ['张三', '李四', '王五'],
    selectedCustomerIndex: -1,
    roomNumber: '',
    phoneNumber: '',
    date: '',
    customerId: '',
    form: {
      id: '',
      breakfast: '',
      morningTea: '', // 新增上午茶
      lunch: '',
      afternoonTea: '',
      dinner: '',
      nightSnack: '',
      menuDate: '',
      isStandard: false,
      customerId: '',
      roomNumber: ''
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      roomNumber: options.roomNumber,
      customerId: options.customerId,
      date: options.date,
      'form.customerId': options.customerId,
      'form.menuDate': options.date
    });
    this.getCustomerMenu(options.customerId, options.date);
  },

  getCustomerMenu(id, date) {
    let left = this;
    let data = {
      customerId: id,
      date: date
    };
    wx.showLoading({ title: '加载中' });
    axios.get(api.getCustomerMenu, data).then(res => {
      wx.hideLoading();
      if (res.data.code == 200) {
        const menu = res.data.data;
        if (menu) {
          left.setData({
            customerMenu: menu,
            'form.id': menu.id,
            'form.breakfast': menu.breakfast || '',
            'form.morningTea': menu.morningTea || '',
            'form.lunch': menu.lunch || '',
            'form.afternoonTea': menu.afternoonTea || '',
            'form.dinner': menu.dinner || '',
            'form.nightSnack': menu.nightSnack || ''
          });
        }
      } else {
        left.showToast(res.data.msg);
      }
    }).catch(() => wx.hideLoading());
  },

  searchInput(e) {
    let name = e.currentTarget.dataset.name;
    let value = e.detail.value;
    this.setData({
      [`${name}`]: value
    });
  },

  save() {
    if (this.data.customerMenu && this.data.customerMenu.id) {
      this.getmenuUpdate();
    } else {
      this.getmenuCreate();
    }
  },

  getmenuCreate() {
    wx.showLoading({ title: '保存中' });
    axios.post(api.menuCreate, this.data.form).then(res => {
      wx.hideLoading();
      if (res.data.code == 200) {
        this.showToast('新增成功', 'success');
        setTimeout(() => wx.navigateBack(), 1500);
      } else {
        this.showToast(res.data.msg);
      }
    }).catch(() => wx.hideLoading());
  },

  getmenuUpdate() {
    wx.showLoading({ title: '更新中' });
    this.setData({
      'form.id': this.data.customerMenu.id
    });
    axios.post(api.menuUpdate, this.data.form).then(res => {
      wx.hideLoading();
      if (res.data.code == 200) {
        this.showToast('修改成功', 'success');
        setTimeout(() => wx.navigateBack(), 1500);
      } else {
        this.showToast(res.data.msg);
      }
    }).catch(() => wx.hideLoading());
  },

  showToast(title, icon = 'none') {
    wx.showToast({
      title,
      icon,
      duration: 2000
    });
  }
});