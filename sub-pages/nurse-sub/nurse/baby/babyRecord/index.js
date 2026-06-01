const axios = require('../../../../../utils/request.js').default;
const api = require('../../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    iftype:'',
    indexSel:0,
    nameList:[],
    babyname:"",
    minHour: 0,
    maxHour: 24,
    minDate: new Date(1990,1,1).getTime(),
    maxDate: new Date(2099, 12, 31).getTime(),
    currentDate: new Date().getTime(),
    show: false,
    fieldList:[],
    from:{
      babyId:'',
      recordTime:'',
      motherBabySendTime:"",
      motherBabyReceiveTime:"",
      temperature:'',
      height:'',
      weight:'',
      headCircumference:'',
      chestCircumference:'',
      jaundiceValue:'',
      heartRate:"",
      respiratoryRate:'',
      sound:'',
      skinColor:"",
      allergyHistory:'',
      sleepDuration:'',
      shift:'',
      abnormalCondition:'',
      photoList:[],
    },
    soundList:[
      {
        name:"哭声"
      },
      {
        name:"笑声"
      },
    ],
    skinColorList:[
      {
        name:"黑"
      },
      {
        name:"黄"
      },
      {
        name:"白"
      },
    ],
    shiftList:[
      {
        name:"早班"
      },
      {
        name:"晚班"
      },
    ],
    abnormalConditionList:[
      {
        name:"正常"
      },
      {
        name:"异常"
      },
    ],
    imgUrl:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.getDetailByCustomerId(options.customerId)
   this.getField()
   if(options.id){
    this.babyRoutineDetail(options.id)
    this.setData({
      id:options.id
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
  babyRoutineDetail(id){
    let left=this
    let data={
      id:id
    }
    axios.get(api.babyRoutineDetail,data).then(res => {
        if(res.data.code==200){
          let data=res.data.data
          left.setData({
            from:res.data.data,
            babyName:res.data.data.babyName,
            imgUrl:res.data.data.photoList
          })
        }else{
          wx.showToast({
            title:  res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
    })
  },
  getDetailByCustomerId(customerId){
    let left=this
    let data={
      customerId:customerId
    }
    axios.get(api.getDetailByCustomerId,data).then(res => {
        if(res.data.code==200){
          left.setData({
            nameList:res.data.data,
            babyName:res.data.data[0].babyName,
            'from.babyId':res.data.data[0].babyId,
		  })
		  if(res.data.data.length>0){
			  left.getDetails(res.data.data[0].babyId)
		  }
        }else{
          wx.showToast({
            title:  res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
    })
  },
  openPicker(e) {
  let type=e.currentTarget.dataset.iftype
    this.setData({ show: true ,iftype:type})
  },
  onConfirm(e) {
    if(this.data.iftype==1){
      this.setData({ show: false, 'from.recordTime': this.formatDate(new Date(e.detail)) })
    }else if(this.data.iftype==2){
      this.setData({ show: false, 'from.motherBabySendTime': this.formatDate(new Date(e.detail)) })
    }else if(this.data.iftype==3){
      this.setData({ show: false, 'from.motherBabyReceiveTime': this.formatDate(new Date(e.detail)) })
    }
  },
  onClose() {
    this.setData({ show: false })
  },
  onCancel() {
    this.setData({ show: false })
  },
  formatDate(date) {
    let taskStartTime
    if (date.getMonth() < 9) {
      taskStartTime = date.getFullYear() + "-0" + (date.getMonth() + 1) + "-"
    } else {
      taskStartTime = date.getFullYear() + "-" + (date.getMonth() + 1) + "-"
    }
    if (date.getDate() < 10) {
      taskStartTime += "0" + date.getDate()
    } else {
      taskStartTime += date.getDate()
    }
    taskStartTime += " " + date.getHours() + ":" + date.getMinutes()
    this.setData({
      taskStartTime: taskStartTime,
    })
    return taskStartTime;
  },
  getField(){//通过表明获取所有列
    let left=this
    let data={
      tableName:'biz_baby_routine'
    }
          axios.get(api.getField,data).then(res => {
              if(res.data.code==200){
                let data=res.data.data
                    left.setData({
                      fieldList:data,
                    })
              }else{
                wx.showToast({
                  title:  res.data.msg,
                  icon: 'none',
                  duration: 2000//持续的时间
                })
              }
          })
  },
  bindPickerChange(e){//宝宝姓名
    let value=e.detail.value
    this.setData({
      babyName:this.data.nameList[value].babyName,
      'from.babyId':this.data.nameList[value].babyId,
	})
	this.getDetails(this.data.nameList[value].babyId)
  },
  bindPickerChange1(e){//宝宝声音
    let value=e.detail.value
    this.setData({
      'from.sound':this.data.soundList[value].name,
    })
  },
  bindPickerChange2(e){//宝宝肤色
    let value=e.detail.value
    this.setData({
      'from.skinColor':this.data.skinColorList[value].name,
    })
  },
  bindPickerChange3(e){//班次
    let value=e.detail.value
    this.setData({
      'from.shift':this.data.shiftList[value].name,
    })
  },
  bindPickerChange4(e){//异常情况
    let value=e.detail.value
    this.setData({
      'from.abnormalCondition':this.data.abnormalConditionList[value].name,
    })
  },
  bindInput(e){//输入框
    let name=e.currentTarget.dataset.name
    let value=e.detail.value
    this.setData({
      [`${name}`]:value
    })
  },
  // 上传图片
 chooseImg: function (e) { 
  var that = this;
  var photoList = this.data.from.photoList;
  // if (photoList.length >= 6) {
  //   wx.showToast({
  //     icon: 'none',
  //     title: '最多上传6张图片',
  //   })
  //   return false;
  // }
  wx.chooseImage({
    // count: 1, // 默认9
    sizeType: ['compressed'], // 可以指定是原图还是压缩图，默认二者都有
    sourceType: ['album', 'camera'], // 可以指定来源是相册还是相机，默认二者都有
    success: function (res) {
      var tempFilePaths = res.tempFilePaths;
        wx.showLoading({
          title: '图片上传中',
        })
        // console.log(res);
        // photoList.push(tempFilePaths[0]);
          wx.uploadFile({
            filePath: tempFilePaths[0],
            name: 'file',
            url: api.uploadOSS,
            formData: {
            },
            header: {
              "Content-Type": "multipart/form-data",
              "Authorization": "Bearer "+wx.getStorageSync('token'),
              "Accept-Encoding": 'gzip',
              'Clientid': '428a8310cd442757ae699df5d894f051',
            },
            success: function (rests) {
              let data = JSON.parse(rests.data)
              if(data.code==200){
                wx.hideLoading()
                let datas = that.data.imgUrl
                datas.push(data.data.url)
                that.setData({
                  imgUrl: datas,
                })
              }else{
                wx.showToast({
                  icon: 'none',
                  title: data.msg,
                })
              }
            }
          })
      // 返回选定照片的本地文件路径列表，tempFilePath可以作为img标签的src属性显示图片
      // that.setData({
      //   'from.photoList': photoList,
      //   videosShow:false
      // });
    
    }
  });
},
previewImage: function(e) {
  var current = e.currentTarget.dataset.src;
  var url = e.currentTarget.dataset.url;
  wx.previewImage({
    current: current, // 当前显示图片的http链接
    urls: url// 需要预览的图片http链接列表
  })
  },
  del(e){
    console.log(e);
    var index = e.currentTarget.dataset.index
    let imgUrl=this.data.imgUrl
    imgUrl.splice(index,1)
    this.setData({
      imgUrl:imgUrl
    })
  },
  add(){
    //提交
    let left=this
    if(left.data.from.babyId==''){
      wx.showToast({
        title:  '请选择宝宝姓名',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(left.data.from.recordTime==''){
      wx.showToast({
        title:  '请选择记录时间',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    left.setData({
      'from.photoList':left.data.imgUrl
	})
	if (left.data.id) {
		axios.post(api.babyRoutineUpdate,left.data.from).then(res => {
			if(res.data.code==200){
			  wx.showToast({
				title:  '提交成功',
				icon: 'none',
				duration: 2000//持续的时间
			  })
			  setTimeout(()=>{
				wx.navigateBack({
				  delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
				});
			  },2000)
			}else{
			  wx.showToast({
				title:  res.data.msg,
				icon: 'none',
				duration: 2000//持续的时间
			  })
			}
		})
	}else{
		wx.showModal({
			title: '提示',
			content: '提交成功，是否去签字',
			success(res) {
			 if (res.confirm) {
			  wx.navigateTo({
				url: '/sub-pages/sales-section-sub/salesSection/sign/index?Interface=babyRoutineinsert'+'&from='+JSON.stringify(left.data.from),
			  })
			 } else if (res.cancel) {
				axios.post(api.babyRoutineinsert,left.data.from).then(res => {
					if(res.data.code==200){
					  wx.showToast({
						title:  '提交成功',
						icon: 'none',
						duration: 2000//持续的时间
					  })
					  setTimeout(()=>{
						wx.navigateBack({
						  delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
						});
					  },2000)
					}else{
					  wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					  })
					}
				})
			 }
			}
		})
	}

         
  },
  getDetails(babyId){
	let left=this
    let data={
		babyId:babyId
    }
    axios.get(api.getbabyroutine,data).then(res => {
        if(res.data.code==200){
		  let data=res.data.data
		  delete data.createTime;
		  let from={
			babyId:babyId,
			recordTime:'',
			motherBabySendTime:"",
			motherBabyReceiveTime:"",
			temperature:'',
			height:'',
			weight:'',
			headCircumference:'',
			chestCircumference:'',
			jaundiceValue:'',
			heartRate:"",
			respiratoryRate:'',
			sound:'',
			skinColor:"",
			allergyHistory:'',
			sleepDuration:'',
			shift:'',
			abnormalCondition:'',
			photoList:[],
		  }
          left.setData({
            from:data?data:from,
            imgUrl:data?data.photoList:[]
          })
        }else{
          wx.showToast({
            title:  res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
    })
  }
})