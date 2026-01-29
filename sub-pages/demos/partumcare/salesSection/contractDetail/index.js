const axios = require('../../../../../utils/request').default;
const api = require('../../../../../config/api');

const date = new Date();
const years = [];
const months = [];
const days = [];
const hours = [];
const minutes = [];
const seconds = [];

for (let i = 2020; i <= date.getFullYear() + 10; i++) {
  years.push("" + i);
}
for (let i = 1; i <= 12; i++) {
  months.push(i < 10 ? "0" + i : "" + i);
}
for (let i = 1; i <= 31; i++) {
  days.push(i < 10 ? "0" + i : "" + i);
}
for (let i = 0; i <= 23; i++) {
  hours.push(i < 10 ? "0" + i : "" + i);
}
for (let i = 0; i <= 59; i++) {
  minutes.push(i < 10 ? "0" + i : "" + i);
}
for (let i = 0; i <= 59; i++) {
  seconds.push(i < 10 ? "0" + i : "" + i);
}

Page({
  data: {
    contact: '',
    packageList: [],
    packageIndex: -1,
    packageName: '',
    price: '',
    signDate: '',
    notes: '',
    id: '',
    selectedItems: [],
    multiArray: [years, months, days, hours, minutes, seconds],
    multiIndex: [0, 0, 0, 0, 0, 0],
    choose_year: '',
    mobile: ''
  },

  onLoad(options) {
    if (options.id) {
        this.setData({ id: options.id });
    }
    let item=JSON.parse(options.mobile)
    this.setData({
        mobile: JSON.parse(options.mobile),
        contact:item.tel
    });
    const eventChannel = this.getOpenerEventChannel();
    if (eventChannel && eventChannel.on) {
        eventChannel.on('acceptDataFromOpenerPage', (data) => {
            const detail = data.data || {};
            this.setData({
                contact: detail.mobile || detail.phone || '',
                notes: detail.remark || detail.notes || ''
                33
            });
        });
    }
    this.getPackageList();
    this.initPicker();
  },

  initPicker() {
      const now = new Date();
      const year = now.getFullYear().toString();
      const month = (now.getMonth() + 1).toString().padStart(2, '0');
      const day = now.getDate().toString().padStart(2, '0');
      const hour = now.getHours().toString().padStart(2, '0');
      const minute = now.getMinutes().toString().padStart(2, '0');
      const second = now.getSeconds().toString().padStart(2, '0');

      const index0 = years.indexOf(year);
      const index1 = months.indexOf(month);
      const index2 = days.indexOf(day);
      const index3 = hours.indexOf(hour);
      const index4 = minutes.indexOf(minute);
      const index5 = seconds.indexOf(second);

      this.setData({
          multiIndex: [
              index0 > -1 ? index0 : 0,
              index1 > -1 ? index1 : 0,
              index2 > -1 ? index2 : 0,
              index3 > -1 ? index3 : 0,
              index4 > -1 ? index4 : 0,
              index5 > -1 ? index5 : 0
          ],
          choose_year: year
      });
      this.checkDays(year, month);
  },

  checkDays(year, month) {
      let daysNum = new Date(year, month, 0).getDate();
      let tempDays = [];
      for (let i = 1; i <= daysNum; i++) {
          tempDays.push(i < 10 ? "0" + i : "" + i);
      }
      let multiArray = this.data.multiArray;
      multiArray[2] = tempDays;
      this.setData({ multiArray });
  },

  bindMultiPickerChange(e) {
      const index = e.detail.value;
      const year = this.data.multiArray[0][index[0]];
      const month = this.data.multiArray[1][index[1]];
      const day = this.data.multiArray[2][index[2]];
      const hour = this.data.multiArray[3][index[3]];
      const minute = this.data.multiArray[4][index[4]];
      const second = this.data.multiArray[5][index[5]];

      this.setData({
          signDate: `${year}-${month}-${day} ${hour}:${minute}:${second}`,
          multiIndex: index
      });
  },

  bindMultiPickerColumnChange(e) {
      const column = e.detail.column;
      const value = e.detail.value;
      const data = {
          multiIndex: this.data.multiIndex,
          multiArray: this.data.multiArray
      };
      
      data.multiIndex[column] = value;

      if (column === 0 || column === 1) {
          const year = data.multiArray[0][data.multiIndex[0]];
          const month = data.multiArray[1][data.multiIndex[1]];
          
          let daysNum = new Date(year, month, 0).getDate();
          let tempDays = [];
          for (let i = 1; i <= daysNum; i++) {
              tempDays.push(i < 10 ? "0" + i : "" + i);
          }
          data.multiArray[2] = tempDays;
          
          if (data.multiIndex[2] >= tempDays.length) {
              data.multiIndex[2] = tempDays.length - 1;
          }
      }
      this.setData(data);
  },

  getPackageList() {
    const params = {
        pageSize: 100,
        pageNum: 1
    };
    axios.get(api.getCardPage, params).then(res => {
        if (res.data.code === 200) {
            const list = res.data.rows || [];
            this.setData({
                packageList: list.map(item => ({
                    name: item.name,
                    id: item.id,
                    price: item.price
                }))
            });
        }
    }).catch(err => {
        console.error(err);
    });
  },

  bindContactInput(e) {
    this.setData({ contact: e.detail.value });
  },

  goPackageList() {
    const that = this;
    wx.navigateTo({
      url: '/sub-pages/demos/partumcare/careprogramPresenter/index',
      success: function(res) {
        // 通过eventChannel向被打开页面传送数据
        res.eventChannel.emit('acceptDataFromOpenerPage', { data: that.data.selectedItems || [] })
      }
    });
  },

  bindPackageChange(e) {
    const index = e.detail.value;
    const list = this.data.packageList;
    if (list && list[index]) {
        const item = list[index];
        this.setData({
            packageIndex: index,
            packageName: item.name,
            price: item.price
        });
    }
  },



  bindNotesInput(e) {
    this.setData({ notes: e.detail.value });
  },

  submit() {
    const { contact, packageName, signDate, notes, selectedItems, id, price } = this.data;
    if (!contact) {
        wx.showToast({ title: '请输入联系方式', icon: 'none' });
        return;
    }
    if (!packageName) {
        wx.showToast({ title: '请选择产康套餐', icon: 'none' });
        return;
    }
    if (!signDate) {
        wx.showToast({ title: '请选择签约时间', icon: 'none' });
        return;
    }

    const details = (selectedItems || []).map(item => {
        const unitPrice = item.packageAmount || item.unitPrice || 0;
        const quantity = item.quantity || 0;
        return {
            ...item,
            unitPrice: unitPrice,
            quantity: quantity,
            totalPrice: (Number(unitPrice) * Number(quantity)).toFixed(2)
        };
    });
    let mobile = this.data.mobile || {};
    const params = {
        customerId: id,
        payTime: signDate,
        notes: notes,
        totalAmount: price,
        items: details,
        customerTel: contact,
        actualAmount: price,
        customerName: mobile.name || ''
    };

    axios.post(api.getCreateFromCustomer, params).then(res => {
        if (res.data.code === 200) {
            wx.showToast({ title: '保存成功', icon: 'success' });
            setTimeout(() => {
                const pages = getCurrentPages();
                const prevPage = pages[pages.length - 2];
                if (prevPage) {
                    prevPage.setData({
                        orderId: res.data.data
                    });
                }
                wx.navigateBack();
            }, 1500);
        } else {
            wx.showToast({ title: res.data.msg || '保存失败', icon: 'none' });
        }
    }).catch(err => {
        console.error(err);
        wx.showToast({ title: '请求失败', icon: 'none' });
    });
  }
});