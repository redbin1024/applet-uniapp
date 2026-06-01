// sub-pages/partumcare-sub/partumcare/salesSection/add/index.js
const axios = require('../../../../../utils/request').default;
const api = require('../../../../../config/api');

Page({

  /**
   * 页面的初始数据
   */
  data: {
    id: '',
    name: '',
    tel: '',
    wechat: '',
    wechat2: '',
    sourceName: '',
    sourceId: '',
    sourceList: [],
    sourceIndex: 0,
    followUp: '',
    birthday: '',
    address: '',
    notes: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getSourceList().then(() => {
      if (options && options.id) {
        this.setData({ id: options.id });
        this.getCustomerDetail(options.id);
      }
    });
  },

  getSourceList() {
    const params = {
      pageSize: 100,
      pageNum: 1,
    };
    return axios.get(api.channelPage, params).then(res => {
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

  getCustomerDetail(id) {
    axios.get(api.getCustomerDetail, { id }).then(res => {
      if (res.data.code == 200) {
        const data = res.data.data || {};
        const list = this.data.sourceList;
        let sourceIndex = 0;
        let sourceId = '';
        if (data.source) {
          const idx = list.findIndex(item => item.name === data.source);
          if (idx !== -1) {
            sourceIndex = idx;
            sourceId = list[idx].id;
          }
        }

        this.setData({
          name: data.name || '',
          tel: data.tel || '',
          wechat: data.wechat || '',
          wechat2: data.customerWechat || '',
          sourceName: data.source || '',
          sourceIndex: sourceIndex,
          sourceId: sourceId,
          birthday: data.birthday || '',
          address: data.address || '',
          notes: data.notes || ''
        });
      }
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

  bindWechat2Input(e) {
    this.setData({ wechat2: e.detail.value });
  },

  bindSourceChange(e) {
    const index = e.detail.value;
    const list = this.data.sourceList;
    if (list && list[index]) {
      this.setData({
        sourceIndex: index,
        sourceName: list[index].name || list[index], // Handle object or string
        sourceId: list[index].id || ''
      });
    }
  },

  bindFollowUpInput(e) {
    this.setData({ followUp: e.detail.value });
  },

  bindBirthdayChange(e) {
    this.setData({ birthday: e.detail.value });
  },

  bindAddressInput(e) {
    this.setData({ address: e.detail.value });
  },

  bindRemarkInput(e) {
    this.setData({ notes: e.detail.value });
  },

  submit() {
    const { id, name, tel, wechat, wechat2, sourceName, followUp, birthday, address, notes } = this.data;
    // Validation
    if (!name) {
      wx.showToast({ title: '请输入客户姓名', icon: 'none' });
      return;
    }
    if (!tel && !wechat) {
      wx.showToast({ title: '请输入手机号或微信号', icon: 'none' });
      return;
    }
    if (!sourceName) {
      wx.showToast({ title: '请选择线索来源', icon: 'none' });
      return;
    }

    // Construct Payload
    const payload = {
        name,
        tel: tel || wechat, // Prioritize mobile
        wechat: wechat,
        customerWechat: wechat2,
        source: sourceName,
        birthday: birthday,
        address: address,
            notes: notes
    };
    
    let request;
    if (id) {
        payload.id = id;
        request = axios.post(api.getCustomerUpdate, payload);
    } else {
        request = axios.post(api.getCustomerAdd, payload);
    }

    request.then(res => {
      if (res.data.code == 200) {
        wx.showToast({ title: id ? '修改成功' : '新增成功', icon: 'success' });
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        wx.showToast({ title: res.data.msg || (id ? '修改失败' : '新增失败'), icon: 'none' });
      }
    }).catch(err => {
      console.error(err);
      wx.showToast({ title: '请求失败', icon: 'none' });
    });
  }
})
