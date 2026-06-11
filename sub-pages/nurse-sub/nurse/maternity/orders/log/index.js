const request = require('../../../../../../utils/request.js').default;
const api = require('../../../../../../config/api.js');
const { keepRawId } = require('../../shared.js');

Page({
  data: {
    orderId: '',
    order: null,
    date: '',
    photos: [],
    uploading: false
  },

  onLoad(options) {
    const orderId = options.id || '';
    
    // 获取今日日期 YYYY-MM-DD
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

    this.setData({
      orderId,
      date: todayStr
    });

    this.loadOrderSummary();
  },

  loadOrderSummary() {
    const { orderId } = this.data;
    if (!orderId) return;

    request.get(api.nannyOrderDetail, { orderId: keepRawId(orderId) }).then(res => {
      if (res.data && (res.data.code === 200 || res.data.code === 0)) {
        const detail = res.data.data || {};
        this.setData({
          order: {
            orderNo: detail.orderNo,
            customerName: detail.customerName
          }
        });
      }
    }).catch(err => {
      console.error('获取订单摘要失败:', err);
    });
  },

  onDateChange(e) {
    this.setData({
      date: e.detail.value
    });
  },

  addPhoto() {
    wx.chooseImage({
      count: 9 - this.data.photos.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.uploadImages(res.tempFilePaths);
      }
    });
  },

  uploadImages(filePaths) {
    if (!filePaths || filePaths.length === 0) return;
    this.setData({ uploading: true });
    wx.showLoading({ title: '上传图片中' });

    Promise.all(filePaths.map(filePath => this.uploadFile(filePath))).then(urls => {
      wx.hideLoading();
      this.setData({
        photos: this.data.photos.concat(urls)
      });
    }).catch(err => {
      wx.hideLoading();
      console.error('上传日志图片失败:', err);
      wx.showToast({ title: '图片上传失败', icon: 'none' });
    }).finally(() => {
      this.setData({ uploading: false });
    });
  },

  uploadFile(filePath) {
    return new Promise((resolve, reject) => {
      const header = {
        'Content-Type': 'multipart/form-data',
        'Accept-Encoding': 'gzip',
        Clientid: '428a8310cd442757ae699df5d894f051'
      };
      const token = wx.getStorageSync('token');
      if (token) {
        header.Authorization = 'Bearer ' + token;
      }

      wx.uploadFile({
        filePath,
        name: 'file',
        url: api.uploadOSS,
        header,
        success: (uploadRes) => {
          try {
            const data = JSON.parse(uploadRes.data);
            if (data.code === 200 || data.code === 0) {
              resolve(data.data.url);
            } else {
              reject(new Error(data.msg || '上传失败'));
            }
          } catch (error) {
            reject(error);
          }
        },
        fail: reject
      });
    });
  },

  removePhoto(e) {
    const index = e.currentTarget.dataset.index;
    let photos = this.data.photos;
    photos.splice(index, 1);
    this.setData({ photos });
  },

  onFormSubmit(e) {
    const val = e.detail.value;
    const content = val.content.trim();
    const remark = val.remark.trim();
    const { orderId } = this.data;

    if (!content) {
      wx.showToast({
        title: '请输入服务内容',
        icon: 'none'
      });
      return;
    }
    if (this.data.uploading) {
      wx.showToast({
        title: '图片仍在上传中，请稍候',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({ title: '提交日志中' });
    request.get(api.nannyOrderDetail, { orderId: keepRawId(orderId) }).then(res => {
      if (res.data && (res.data.code === 200 || res.data.code === 0)) {
        const detail = res.data.data || {};

        const newLogVO = {
          serviceDate: this.data.date + 'T12:00:00Z',
          serviceContent: content,
          photos: this.data.photos,
          notes: remark || ''
        };

        const serviceLogs = detail.serviceLogs || [];
        serviceLogs.push(newLogVO);

        const updateVO = {
          ...detail,
          serviceLogs
        };

        request.post(api.nannyOrderUpdate, updateVO).then(updateRes => {
          wx.hideLoading();
          if (updateRes.data && (updateRes.data.code === 200 || updateRes.data.code === 0)) {
            wx.showToast({ title: '日志提交成功', icon: 'success' });
            setTimeout(() => wx.navigateBack(), 1500);
          } else {
            wx.showToast({ title: updateRes.data.msg || '提交失败', icon: 'none' });
          }
        }).catch(err => {
          console.error('更新订单日志失败:', err);
          wx.hideLoading();
          wx.showToast({ title: '网络异常，提交失败', icon: 'none' });
        });
      } else {
        wx.hideLoading();
        wx.showToast({ title: res.data.msg || '获取订单信息失败', icon: 'none' });
      }
    }).catch(err => {
      console.error('拉取订单详情失败:', err);
      wx.hideLoading();
      wx.showToast({ title: '网络异常，提交失败', icon: 'none' });
    });
  }
});
