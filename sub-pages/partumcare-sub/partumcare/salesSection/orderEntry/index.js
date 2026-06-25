// sub-pages/partumcare-sub/partumcare/salesSection/orderEntry/index.js
const axios = require('../../../../../utils/request').default;
const api = require('../../../../../config/api');

Page({

  /**
   * Page initial data
   */
  data: {
    name: '',
    tel: '',
    wechat: '',
    sourceName: '',
    sourceId: '',
    sourceList: [],
    sourceIndex: 0,
    packageName: '',
    price: '', // 套餐价格
    selectedItems: [], // Store selected package items
    actualPayment: '', // 实收
    birthday: '',
    address: '',
    region: [], // For region picker
    notes: '',
    id: '',
    type: '',
    entryTime: ''
  },

  /**
   * Lifecycle function--Called when page load
   */
  onLoad(options) {
    if (options.id) {
        this.setData({
            id: options.id
        });
        this.getOrderDetail(options.id);
    }
    if (options.type) {
        this.setData({
            type: options.type
        });
    }
    this.getSourceList();
  },

  getOrderDetail(id) {
      axios.get(api.getOrderDetailck, { id }).then(res => {
          if (res.data.code === 200) {
              const data = res.data.data || {};
              // 回显套餐 items
              const items = (data.items || []).map(item => ({
                  ...item,
                  packageAmount: item.unitPrice, // Map unitPrice back to packageAmount for consistency if needed
                  quantity: item.quantity
              }));

              this.setData({
                  name: data.customerName || '',
                  tel: data.customerTel || '',
                  wechat: data.customerWechat || '',
                  sourceName: data.customerSource || '',
                  // sourceId needs to be matched from sourceList if needed, or just display sourceName
                  packageName: items.map(item => item.packageName || item.projectName).filter(Boolean).join(','),
                  price: data.totalAmount || '',
                  actualPayment: data.actualAmount || '',
                  birthday: data.birthday || '',
                  address: data.address || '',
                  notes: data.notes || '',
                  selectedItems: items,
                  entryTime: data.entryTime ? data.entryTime.substring(0, 10) : ''
              });
              
              // If sourceId is needed for logic, we might need to find it from sourceList after list is loaded
              // But for display, sourceName is enough.
          }
      });
  },

  getSourceList() {
    const params = {
      pageSize: 100,
      pageNum: 1,
    };
    axios.get(api.channelPage, params).then(res => {
      if (res.data.code == 200) {
        const rows = res.data.rows || [];
        const list = rows.map(item => ({
          name: item.channelName,
          id: item.id
        }));
        this.setData({ sourceList: list });
      }
    }).catch(err => {
      console.error(err);
    });
  },

  bindNameInput(e) {
    this.setData({ name: e.detail.value });
  },

  bindMobileInput(e) {
    this.setData({ tel: e.detail.value });
  },

  bindWechatInput(e) {
    this.setData({ wechat: e.detail.value });
  },

  bindSourceChange(e) {
    const index = e.detail.value;
    const list = this.data.sourceList;
    if (list && list[index]) {
      this.setData({
        sourceIndex: index,
        sourceName: list[index].name,
        sourceId: list[index].id
      });
    }
  },

  goPackageList() {
    if (this.data.type == 2) return;
    const that = this;
    wx.navigateTo({
      url: '/sub-pages/partumcare-sub/partumcare/careprogramPresenter/index',
      success: function(res) {
        // Pass current selected items if any
        res.eventChannel.emit('acceptDataFromOpenerPage', { data: that.data.selectedItems || [] })
      }
    });
  },

  bindActualPaymentInput(e) {
    this.setData({ actualPayment: e.detail.value });
  },

  bindEntryTimeChange(e) {
    this.setData({ entryTime: e.detail.value });
  },

  bindBirthdayChange(e) {
    this.setData({ birthday: e.detail.value });
  },

  bindAddressChange(e) {
    const value = e.detail.value;
    // value is array ["Province", "City", "District"]
    const address = value.join('');
    this.setData({ 
        region: value,
        address: address 
    });
  },

  bindRemarkInput(e) {
    this.setData({ notes: e.detail.value });
  },

  submit() {
    const { name, tel, wechat, sourceId, sourceName, packageName, price, actualPayment, birthday, address, notes, selectedItems, entryTime } = this.data;

    if (!name) {
      wx.showToast({ title: '请输入客户姓名', icon: 'none' });
      return;
    }
    if (!tel && !wechat) {
      wx.showToast({ title: '请输入联系方式', icon: 'none' });
      return;
    }
    if (!sourceName) {
      wx.showToast({ title: '请选择线索来源', icon: 'none' });
      return;
    }
    if (!packageName) {
      wx.showToast({ title: '请选择产康套餐', icon: 'none' });
      return;
    }
    // price can be 0, so check empty string
    if (price === '') {
        wx.showToast({ title: '套餐价格不能为空', icon: 'none' });
        return;
    }
    if (!actualPayment) {
      wx.showToast({ title: '请输入实收金额', icon: 'none' });
      return;
    }

    const items = (selectedItems || []).map(item => {
      const uPrice = item.packageAmount !== undefined ? item.packageAmount : item.unitPrice;
      const quantity = item.quantity || 0;
      const totalPrice = (Number(uPrice || 0) * quantity).toFixed(2);
      return {
        ...item,
        quantity,
        unitPrice: uPrice,
        totalPrice
      };
    });

    const params = {
      customerName: name,
      customerTel: tel,
      customerWechat: wechat,
      customerSource: sourceName,
      items: items,
      totalAmount: price,
      actualAmount: actualPayment, // Assuming actualAmount is the field for 实收
      birthday: birthday,
      address: address,
      notes: notes,
      entryTime: entryTime || undefined
    };

    // Use getOrderAdd API or getOrderUpdateCK API based on id presence
    const request = this.data.id ? axios.post(api.getOrderUpdateCK, { ...params, id: this.data.id }) : axios.post(api.getOrderAdd, params);

    request.then(res => {
      if (res.data.code == 200) {
        wx.showToast({ title: '保存成功', icon: 'success' });
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        wx.showToast({ title: res.data.msg || '保存失败', icon: 'none' });
      }
    }).catch(err => {
      console.error(err);
      wx.showToast({ title: '系统错误', icon: 'none' });
    });
  }
})
