const axios = require('../../../../../utils/request.js').default;
const api = require('../../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    from:{
      recordTime:'',
      roomNumber:'',
      deliveryDays:"",
      deliveryMethod:'',
      breastCondition:'',
      checkinWeight:"",
      dietCondition:'',
      lochiaCondition:'',
      lochiaColor:'',
      digestiveSystem:'',
      bodyFeeling:'',
      lumbarSacralCondition:'',
      notes:'',
      photoList:[],
      customerId:''
    },
    imgUrl:[],
    deliveryMethodList:[
      {
        name:'顺产'
      },
      {
        name:'剖宫产'
      },
    ],
    minHour: 0,
    maxHour: 24,
    minDate: new Date(1990,1,1).getTime(),
    maxDate: new Date(2099, 12, 31).getTime(),
    currentDate: new Date().getTime(),
    show: false,
    fieldList:[],
    momInfo:'',
    items: [
      {value: '硬', name: '硬'},
      {value: '软', name: '软',},
    ],
    items1: [
      {value: '无', name: '无'},
      {value: '少', name: '少'},
      {value: '中', name: '中'},
      {value: '多', name: '多'},
    ],
    items2: [
      {value: '无', name: '无'},
      {value: '黄白', name: '黄白'},
      {value: '淡红', name: '淡红'},
      {value: '暗红', name: '暗红'},
      {value: '鲜红', name: '鲜红'},
    ],
    id:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getField()
    this.bamaCareGetMomInfo(options.customerId)
    if(options.id){
      this.bamaRoundsDetail(options.id)
    }
    this.setData({
      'from.customerId':options.customerId,
      id:options.id
	})
	this.getDetails()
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
  checkboxChange(e) {
    let type=e.currentTarget.dataset.type
    const items = this.data.items
    const values = e.detail.value
    if(type==1){
      this.setData({
        'from.dietCondition':values
      })
    }else if(type==2){
      this.setData({
        'from.lochiaCondition':values
      })
    }else if(type==3){
      this.setData({
        'from.lochiaColor':values
      })
    }
    // for (let i = 0, lenI = items.length; i < lenI; ++i) {
    //   items[i].checked = false

    //   for (let j = 0, lenJ = values.length; j < lenJ; ++j) {
    //     if (items[i].value === values[j]) {
    //       items[i].checked = true
    //       break
    //     }
    //   }
    // }
    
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
    if(this.data.from.recordTime==''){
      wx.showToast({
        title:  '请选择记录时间',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    let left=this
    left.setData({
      'from.photoList':left.data.imgUrl
	})
	if (left.data.id) {
		axios.post(api.bamaRoundsUpdate,left.data.from).then(res => {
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
				url: '/sub-pages/sales-section-sub/salesSection/sign/index?Interface=bamaRoundsinsert'+'&from='+JSON.stringify(left.data.from),
			  })
			 } else if (res.cancel) {
				axios.post(api.bamaRoundsinsert,left.data.from).then(res => {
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
getField(){//通过表明获取所有列
  let left=this
  let data={
    tableName:'biz_mother_rounds'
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
bamaCareGetMomInfo(customerId){//获取宝妈基础信息
  let left=this
  let data={
    customerId:customerId
  }
        axios.get(api.bamaCareGetMomInfo,data).then(res => {
            if(res.data.code==200){
              let data=res.data.data
                  left.setData({
                    momInfo:data,
                    'from.roomNumber':data.roomNumber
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
openPicker() {

  this.setData({ show: true })
},
onConfirm(e) {
  this.setData({ show: false, 'from.recordTime': this.formatDate(new Date(e.detail)) })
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
bindPickerChange(e){//宝宝姓名
  let value=e.detail.value
  this.setData({
    'from.deliveryMethod':this.data.deliveryMethodList[value].name,
  })
},
bamaRoundsDetail(id){//获取记录详情 （宝妈查房）
  let left=this
  let data={
    id:id
  }
        axios.get(api.bamaRoundsDetail,data).then(res => {
            if(res.data.code==200){
              let data=res.data.data
              let dietCondition= data.dietCondition.split(',')//饮食情况
              let lochiaCondition= data.lochiaCondition.split(',')//恶露情况
              let lochiaColor= data.lochiaColor.split(',')//恶露颜色

                  left.setData({
                    from:data,
                    imgUrl:res.data.data.photoList,
                    items: left.data.items.map(item => {
                      item.checked =dietCondition.includes(item.value); // 根据条件设置checked属性
                      return item;
                      }),
                    items1: left.data.items1.map(item => {
                      item.checked =lochiaCondition.includes(item.value); // 根据条件设置checked属性
                      return item;
                      }),
                      items2: left.data.items2.map(item => {
                        item.checked =lochiaColor.includes(item.value); // 根据条件设置checked属性
                        return item;
                        }),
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
getDetails(){//获取最新记录
	let left=this
	let data={
		customerId:this.data.from.customerId
	}
		  axios.get(api.getmotherrounds,data).then(res => {
			  if(res.data.code==200){
				let data=res.data.data
				delete data.createTime;
				if(data){
					let dietCondition= data.dietCondition.split(',')//饮食情况
					let lochiaCondition= data.lochiaCondition.split(',')//恶露情况
					let lochiaColor= data.lochiaColor.split(',')//恶露颜色
	  
						left.setData({
						  from:data,
						  imgUrl:res.data.data.photoList,
						  items: left.data.items.map(item => {
							item.checked =dietCondition.includes(item.value); // 根据条件设置checked属性
							return item;
							}),
						  items1: left.data.items1.map(item => {
							item.checked =lochiaCondition.includes(item.value); // 根据条件设置checked属性
							return item;
							}),
							items2: left.data.items2.map(item => {
							  item.checked =lochiaColor.includes(item.value); // 根据条件设置checked属性
							  return item;
							  }),
						})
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
})