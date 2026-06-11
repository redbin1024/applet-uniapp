const request = require('../../../../../../utils/request.js').default;
const api = require('../../../../../../config/api.js');
const { keepRawId } = require('../../shared.js');

Page({
  data: {
    id: '',
    rawDetail: {},
    photos: [],
    videos: [],
    name: '',
    phone: '',
    price: '',
    area: '',
    description: '',
    ratingRange: ['1星', '2星', '3星', '4星', '5星'],
    ratingIndex: 4,
    categoryNames: ['金牌月嫂', '银牌月嫂', '育儿嫂'],
    categoryValues: ['gold', 'silver', 'nanny'],
    categoryIndex: 0,
    serviceTypeNames: ['住家', '白班', '钟点'],
    serviceTypeIndex: 0,
    giftNames: ['无'],
    giftIndex: 0,
    isOnline: true
  },

  onLoad(options) {
    if (options.id) {
      wx.setNavigationBarTitle({ title: '编辑月嫂' });
      this.setData({ id: String(options.id) });
      this.loadDetail(options.id);
    } else {
      wx.setNavigationBarTitle({ title: '新增月嫂' });
    }
  },

  loadDetail(nurseId) {
    wx.showLoading({ title: '加载中' });
    request.get(api.mobileNannyInfo, { nurseId }).then(res => {
      wx.hideLoading();
      const payload = res.data || {};
      if (payload.code === 200 || payload.code === 0) {
        const item = payload.data || {};
        const categoryIndex = Math.max(this.data.categoryValues.indexOf(item.category), 0);
        const serviceTypeIndex = Math.max(this.data.serviceTypeNames.indexOf(item.serviceMode), 0);
        const rating = Math.max(Math.min(Number(item.level) || 5, 5), 1);
        this.setData({
          rawDetail: item,
          photos: item.nursePhotoUrl || [],
          videos: item.videos || [],
          name: item.nurseName || '',
          phone: item.nurseTel || '',
          price: item.price !== undefined ? String(item.price) : '',
          area: item.serviceArea || '',
          description: item.nurseProfile || (Array.isArray(item.description) ? item.description.join('\n') : ''),
          ratingIndex: rating - 1,
          categoryIndex,
          serviceTypeIndex,
          isOnline: item.status === 'ONLINE' || item.status === 'online' || item.status === 'active' || item.status === 0 || item.status === '0'
        });
      } else {
        wx.showToast({ title: payload.msg || '获取月嫂详情失败', icon: 'none' });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error('获取月嫂详情失败:', err);
      wx.showToast({ title: '网络异常，加载失败', icon: 'none' });
    });
  },

  onRatingChange(e) {
    this.setData({ ratingIndex: Number(e.detail.value) });
  },

  onCategoryChange(e) {
    this.setData({ categoryIndex: Number(e.detail.value) });
  },

  onServiceTypeChange(e) {
    this.setData({ serviceTypeIndex: Number(e.detail.value) });
  },

  onGiftChange(e) {
    this.setData({ giftIndex: Number(e.detail.value) });
  },

  onOnlineChange(e) {
    this.setData({ isOnline: !!e.detail.value });
  },

  addPhoto() {
    wx.chooseImage({
      count: 6 - this.data.photos.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.uploadFiles(res.tempFilePaths, '图片').then(urls => {
          this.setData({
            photos: this.data.photos.concat(urls)
          });
        });
      }
    });
  },

  removePhoto(e) {
    const index = e.currentTarget.dataset.index;
    const photos = this.data.photos.slice();
    photos.splice(index, 1);
    this.setData({ photos });
  },

  addVideo() {
    wx.chooseVideo({
      sourceType: ['album', 'camera'],
      compressed: true,
      success: (res) => {
        this.uploadFiles([res.tempFilePath], '视频').then(urls => {
          this.setData({
            videos: this.data.videos.concat(urls)
          });
        });
      }
    });
  },

  removeVideo(e) {
    const index = e.currentTarget.dataset.index;
    const videos = this.data.videos.slice();
    videos.splice(index, 1);
    this.setData({ videos });
  },

  uploadFiles(filePaths, label) {
    wx.showLoading({ title: '上传' + label + '中' });
    return Promise.all(filePaths.map(filePath => this.uploadFile(filePath))).then(urls => {
      wx.hideLoading();
      return urls;
    }).catch(err => {
      wx.hideLoading();
      console.error('上传文件失败:', err);
      wx.showToast({ title: label + '上传失败', icon: 'none' });
      return [];
    });
  },

  uploadFile(filePath) {
    const header = {
      'Content-Type': 'multipart/form-data',
      'Accept-Encoding': 'gzip',
      Clientid: '428a8310cd442757ae699df5d894f051'
    };
    const token = wx.getStorageSync('token');
    if (token) {
      header.Authorization = 'Bearer ' + token;
    }

    return new Promise((resolve, reject) => {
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

  onFormSubmit(e) {
    const val = e.detail.value;
    const name = (val.name || '').trim();
    const phone = (val.phone || '').trim();
    const priceStr = (val.price || '').trim();
    const area = (val.area || '').trim();
    const description = (val.description || '').trim();

    if (!name) {
      wx.showToast({ title: '请输入月嫂姓名', icon: 'none' });
      return;
    }
    if (!phone) {
      wx.showToast({ title: '请输入联系方式', icon: 'none' });
      return;
    }
    if (!priceStr || isNaN(Number(priceStr))) {
      wx.showToast({ title: '请输入正确的参考价格', icon: 'none' });
      return;
    }
    if (this.data.photos.length === 0) {
      wx.showToast({ title: '请至少上传一张月嫂照片', icon: 'none' });
      return;
    }
    if (!description) {
      wx.showToast({ title: '请输入月嫂简介', icon: 'none' });
      return;
    }

    const payload = {
      ...this.data.rawDetail,
      nurseId: keepRawId(this.data.id),
      nurseName: name,
      nurseTel: phone,
      level: this.data.ratingIndex + 1,
      serviceArea: area,
      price: Number(priceStr),
      status: this.data.isOnline ? 'ONLINE' : 'OFFLINE',
      nursePhotoUrl: this.data.photos,
      nurseProfile: description,
      packageName: this.data.rawDetail.packageName || '',
      description: description.split('\n').filter(Boolean),
      videos: this.data.videos,
      category: this.data.categoryValues[this.data.categoryIndex],
      useCount: Number(this.data.rawDetail.useCount) || 0,
      serviceMode: this.data.serviceTypeNames[this.data.serviceTypeIndex],
      contractGiftId: 0,
      highlights: this.data.rawDetail.highlights || [],
      workExperience: this.data.rawDetail.workExperience || [],
      professionalSkills: this.data.rawDetail.professionalSkills || [],
      certificateImages: this.data.rawDetail.certificateImages || [],
      healthImages: this.data.rawDetail.healthImages || [],
      mealImages: this.data.rawDetail.mealImages || []
    };

    wx.showLoading({ title: '保存中' });
    const req = this.data.id
      ? request.post(api.mobileNannyUpdate, payload)
      : request.post(api.mobileNannyAdd, payload);

    req.then(res => {
      wx.hideLoading();
      const body = res.data || {};
      if (body.code === 200 || body.code === 0) {
        wx.showToast({
          title: this.data.id ? '保存成功' : '新增成功',
          icon: 'success'
        });
        setTimeout(() => wx.navigateBack(), 1500);
      } else {
        wx.showToast({ title: body.msg || '保存失败', icon: 'none' });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error('保存月嫂失败:', err);
      wx.showToast({ title: '网络异常，保存失败', icon: 'none' });
    });
  }
});
