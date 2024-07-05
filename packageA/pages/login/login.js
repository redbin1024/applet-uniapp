// packageA/pages/login/login.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
const AUTH = require('../../../utils/auth.js');

Page({

  /**
   * 页面的初始数据
   */
  data: {
    identification: '',
    dueDate: '请选择您的预产期',//预产期
    birthDate: '请选择您的出生日期',//出生日期
    tel: '',//手机
    nickname: '',//昵称
    sex: '请选择性别',//性别
    avatar: '',//头像
    pickerShow: false,
    index: '',
    sexList: ['男', '女'],
    imgUrl: [],
    avatars: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let identification = options.identification //1登录没有手机号码 
    this.setData({
      identification: identification
    })
    if (options.userInfo) {
      let userInfo = JSON.parse(options.userInfo)
      console.log(userInfo);
      this.setData({
        index: userInfo.sex,
        sex: userInfo.sex == 0 ? '男' : userInfo.sex == 1 ? '女' : '请选择性别',
        tel: userInfo.tel,
        nickname: userInfo.nickname ? userInfo.nickname : '',
        birthDate: userInfo.birthDate ? userInfo.birthDate : "请选择您的出生日期",
        dueDate: userInfo.dueDate ? userInfo.dueDate : '请选择您的预产期',
        avatar: userInfo.avatar ? userInfo.avatar : ''
      })
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  getLogin() {
    console.log(this.data.avatar);
    let userId = wx.getStorageSync('uid')
    let left = this
    let data = {
      userId: userId
    }
    if (left.data.identification == 4) {
      data.avatar = left.data.avatar
    }
    if (left.data.identification == 1) {
      return AUTH.bindPhone(left.data.tel).then(res => {
        wx.navigateBack();
      });
    }
    if (left.data.identification == 2 || left.data.identification == 3) {
      data.avatar = left.data.avatar
      data.nickname = left.data.nickname
      data.sex = left.data.index
      data.dueDate = left.data.dueDate
      data.birthDate = left.data.birthDate
    }
    axios.post(api.userUpdateInfo, data).then(res => {
      if (res.data.code == 200) {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
        setTimeout(() => {
          wx.navigateBack({
            delta: 1
          });
        }, 2000)

      } else {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
    })
  },
  confirm() {//确定
    let left = this
    if (left.data.identification == 4) {
      if (left.data.avatar == '') {
        wx.showToast({
          title: '请上传头像',
          icon: 'none',
          duration: 2000//持续的时间
        })
        return
      }
      left.getLogin()
    }
    if (left.data.identification == 1) {
      if (left.data.tel === '') {
        wx.showToast({
          title: '请获取手机号码',
          icon: 'none',
          duration: 2000//持续的时间
        })
        return
      }
      left.getLogin()
    }
    if (left.data.identification == 2 || left.data.identification == 3) {
      if (left.data.avatar == '') {
        wx.showToast({
          title: '请上传头像',
          icon: 'none',
          duration: 2000//持续的时间
        })
        return
      }

      if (left.data.nickname == '') {
        wx.showToast({
          title: '请填写名称',
          icon: 'none',
          duration: 2000//持续的时间
        })
        return
      }
      if (left.data.sex == '请选择性别') {
        wx.showToast({
          title: '请选择性别',
          icon: 'none',
          duration: 2000//持续的时间
        })
        return
      }
      if (left.data.birthDate == '请选择您的出生日期') {
        wx.showToast({
          title: '请选择您的出生日期',
          icon: 'none',
          duration: 2000//持续的时间
        })
        return
      }
      if (left.data.dueDate == '请选择您的预产期') {
        wx.showToast({
          title: '请选择您的预产期',
          icon: 'none',
          duration: 2000//持续的时间
        })
        return
      }
      left.getLogin()
    }


  },
  choice(e) {
    let index = e.currentTarget.dataset.index
    this.setData({
      pickerShow: !this.data.pickerShow,
      selIndex: index
    })
  },
  expectedDate: function (e) {//预产期
    console.log('picker发送选择改变，携带值为', e.detail.value)
    this.setData({
      dueDate: e.detail.value
    })
  },
  dateOfDirth: function (e) {//出生日期
    console.log('picker发送选择改变，携带值为', e.detail.value)
    this.setData({
      birthDate: e.detail.value
    })
  },
  bindPickerChange: function (e) {
    console.log(e);
    this.setData({
      index: e.detail.value,
      sex: this.data.sexList[e.detail.value]
    })
  },
  next() {
    wx.navigateBack({
      delta: 1
    });
  },
  // 上传图片
  chooseImg: function (e) {
    var that = this;
    wx.chooseImage({
      // count: 1, // 默认9
      sizeType: ['compressed'], // 可以指定是原图还是压缩图，默认二者都有
      sourceType: ['album', 'camera'], // 可以指定来源是相册还是相机，默认二者都有
      success: function (res) {
        var tempFilePaths = res.tempFilePaths;
        let picNum = tempFilePaths.length
        wx.showLoading({
          title: '图片上传中',
        })
        wx.uploadFile({
          filePath: tempFilePaths[0],
          name: 'file',
          url: api.uploadOSS,
          formData: {

          },
          header: {
            "Content-Type": "multipart/form-data",
            "Authorization": "Bearer " + wx.getStorageSync('token'),
            "Accept-Encoding": 'gzip',
            'Clientid': '428a8310cd442757ae699df5d894f051',
          },
          success: function (rests) {
            let data = JSON.parse(rests.data)
            if (data.code == 200) {
              wx.hideLoading()
              that.setData({
                avatar: data.data.url
              })
            } else {
              wx.showToast({
                title: data.msg,
                icon: 'none',
                duration: 2000//持续的时间
              })
            }

          }
        })
      }
    });
  },
  searchInput(e) {
    let name = e.currentTarget.dataset.name
    let value = e.detail.value
    this.setData({
      [`${name}`]: value
    })
    console.log(this.data.tel);
  },
  userPhone(code) {
    let left = this
    let data = {
      appid: wx.getAccountInfoSync().miniProgram.appId,
      code: code
    }
    axios.get(api.userPhone, data).then(res => {
      left.setData({
        tel: res.data.data.phoneNumber
      })
    }).catch(err => {
      wx.showToast({
        title: "手机号码获取失败",
        icon: 'none',
        duration: 2000//持续的时间
      })
    })
  },
  getPhoneNumber(e) {
    console.log(e);
    this.userPhone(e.detail.code)
  }
})
