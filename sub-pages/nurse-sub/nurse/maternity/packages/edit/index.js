const request = require('../../../../../../utils/request.js').default;
const api = require('../../../../../../config/api.js');
const { keepRawId } = require('../../shared.js');

Page({
  data: {
    id: '',
    name: '',
    price: '',
    days: '',
    description: '',
    sort: '',
    isActive: true
  },

  onLoad(options) {
    if (options.id) {
      wx.setNavigationBarTitle({
        title: '编辑套餐'
      });
      wx.showLoading({ title: '加载中' });
      request.get(api.nannyPackageDetail, { packageId: keepRawId(options.id) }).then(res => {
        wx.hideLoading();
        if (res.data && (res.data.code === 200 || res.data.code === 0)) {
          const pkg = res.data.data;
          if (pkg) {
            this.setData({
              id: String(pkg.packageId || pkg.id),
              name: pkg.packageName || pkg.name || '',
              price: pkg.price || '',
              days: pkg.serviceDays || pkg.days || '',
              description: pkg.serviceContent || pkg.description || '',
              sort: pkg.sortOrder !== undefined ? pkg.sortOrder : (pkg.sort !== undefined ? pkg.sort : ''),
              isActive: pkg.status === 'ENABLED' || pkg.status === 'enabled' || pkg.status === 'active' || pkg.status === 0 || pkg.status === '0'
            });
          }
        } else {
          wx.showToast({ title: res.data.msg || '获取详情失败', icon: 'none' });
        }
      }).catch(err => {
        wx.hideLoading();
        console.error('获取套餐详情失败:', err);
        wx.showToast({ title: '网络异常，加载失败', icon: 'none' });
      });
    } else {
      wx.setNavigationBarTitle({
        title: '新增套餐'
      });
    }
  },

  onActiveChange(e) {
    this.setData({
      isActive: e.detail.value
    });
  },

  onFormSubmit(e) {
    const val = e.detail.value;
    const name = val.name.trim();
    const priceStr = val.price.trim();
    const daysStr = val.days.trim();
    const description = val.description.trim();
    const sortStr = val.sort.trim();

    if (!name) {
      wx.showToast({ title: '请输入套餐名称', icon: 'none' });
      return;
    }
    if (!priceStr) {
      wx.showToast({ title: '请输入套餐价格', icon: 'none' });
      return;
    }
    if (!daysStr) {
      wx.showToast({ title: '请输入服务天数', icon: 'none' });
      return;
    }

    const price = Number(priceStr);
    const days = Number(daysStr);
    const sort = sortStr ? Number(sortStr) : 99;

    if (isNaN(price)) {
      wx.showToast({ title: '套餐价格须为数字', icon: 'none' });
      return;
    }
    if (isNaN(days)) {
      wx.showToast({ title: '服务天数须为数字', icon: 'none' });
      return;
    }

    const pkgObj = {
      packageId: keepRawId(this.data.id),
      packageName: name,
      price,
      serviceDays: days,
      serviceContent: description,
      sortOrder: sort,
      status: this.data.isActive ? 'ENABLED' : 'DISABLED'
    };

    wx.showLoading({ title: '保存中' });
    const req = this.data.id
      ? request.post(api.nannyPackageUpdate, pkgObj)
      : request.post(api.nannyPackageAdd, pkgObj);

    req.then(res => {
      wx.hideLoading();
      if (res.data && (res.data.code === 200 || res.data.code === 0)) {
        wx.showToast({
          title: this.data.id ? '保存成功' : '新增成功',
          icon: 'success'
        });
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        wx.showToast({ title: res.data.msg || '保存失败', icon: 'none' });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error('保存套餐失败:', err);
      wx.showToast({ title: '网络异常，保存失败', icon: 'none' });
    });
  }
});
