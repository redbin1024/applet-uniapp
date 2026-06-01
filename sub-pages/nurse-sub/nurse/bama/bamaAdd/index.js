const axios = require('../../../../../utils/request.js').default;
const api = require('../../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    fieldList:[],
    momInfo:'',
    from:{
      checkinTemperature:'',
      checkinWeight:'',
      systolicPressure:"",
      diastolicPressure:'',
      bloodSugar:'',
      bloodPressure:'',
      sleepCondition:'',
      dietCondition:'',
      appetite:'',
      breastCondition:'',
      milkCondition:'',
      nippleCondition:'',
      moodCondition:'',
      uterineCondition:'',
      lochiaCondition:'',
      lochiaColor:'',
      diastasisRecti:'',
      woundCondition:'',
      hemorrhoids:'',
      lowerLimbEdema:'',
      medication:'',
      notes:'',
      photoList:[],
      customerId:'',
      recordTime:''
    },
    imgUrl:[],
    items: [
      {value: '正常', name: '正常'},
      {value: '一般', name: '一般',},
      {value: '欠佳', name: '欠佳'},
    ],
    items1: [
      {value: '正常', name: '正常'},
      {value: '欠佳', name: '欠佳'},
    ],
    items2: [
      {value: '正常', name: '正常'},
      {value: '欠佳', name: '欠佳'},
    ],
    items3: [
      {value: '充盈', name: '充盈'},
      {value: '软', name: '软'},
      {value: '硬结', name: '硬结'},
    ],
    items4: [
      {value: '多', name: '多'},
      {value: '一般', name: '一般'},
      {value: '少', name: '少'},
    ],
    items5: [
      {value: '正常', name: '正常'},
      {value: '破皮', name: '破皮'},
      {value: '凹陷', name: '凹陷'},
      {value: '水泡', name: '水泡'},
      {value: '白点', name: '白点'},
    ],
    items6: [
      {value: '轻松偷悦', name: '轻松偷悦'},
      {value: '紧张焦虑', name: '紧张焦虑'},
      {value: '沉默寡言', name: '沉默寡言'},
    ],
    items7: [
      {value: '硬', name: '硬'},
      {value: '软', name: '软'},
    ],
    items8: [
      {value: '无', name: '无'},
      {value: '少', name: '少'},
      {value: '中', name: '中'},
      {value: '多', name: '多'},
    ],
    items9: [
      {value: '无', name: '无'},
      {value: '黄白', name: '黄白'},
      {value: '淡红', name: '淡红'},
      {value: '暗红', name: '暗红'},
      {value: '鲜红', name: '鲜红'},
    ],
    items10: [
      {value: '1公分', name: '1公分'},
      {value: '2公分', name: '2公分'},
      {value: '3公分', name: '3公分'},
      {value: '4公分', name: '4公分'},
      {value: '5公分', name: '5公分'},
    ],
    items11: [
      {value: '内缝合', name: '内缝合'},
      {value: '愈合', name: '愈合'},
      {value: '未愈合', name: '未愈合'},
      {value: '红', name: '红'},
      {value: '肿', name: '肿'},
      {value: '痛', name: '痛'},
      {value: '缝线未吸收', name: '缝线未吸收'},
      {value: '拒绝评估', name: '拒绝评估'},
    ],
    items12: [
      {value: '无', name: '无'},
      {value: '有', name: '有'},
    ],
    items13: [
      {value: '无', name: '无'},
      {value: '有', name: '有'},
      {value: '轻', name: '轻'},
      {value: '肿', name: '肿'},
      {value: '重', name: '重'},
    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
 //4. 当前日期时间  YYYY-MM-DD HH:mm:ss    
let recordTime=new Date().toJSON().substring(0, 10) + ' ' + new Date().toTimeString().substring(0,8)
   this.getField()
   this.bamaCareGetMomInfo(options.customerId)
   this.setData({
     'from.customerId':options.customerId,
     'from.recordTime':recordTime,
     id:options.id
   })
   if (options.id) {
      this.bamaCareDetail(options.id)
   }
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
  checkboxChange1(e){
    let type=e.currentTarget.dataset.type
    const items = this.data.items
    const values = e.detail.value
    for (let i = 0, lenI = items.length; i < lenI; ++i) {
      items[i].checked = false
      for (let j = 0, lenJ = values.length; j < lenJ; ++j) {
        if (items[i].value === values[j]) {
          items[i].checked = true
          break
        }
      }
    }
    let breastCondition= values.join(',')//乳房情况
    let nippleCondition= values.join(',')//乳头情况
    let woundCondition= values.join(',')//伤口情况（顺/剖）
    if (type==1) {
      this.setData({
        'from.breastCondition':breastCondition
      })
    }else if (type==2) {
      this.setData({
        'from.nippleCondition':nippleCondition
      })
    }else if (type==3) {
      this.setData({
        'from.woundCondition':woundCondition
      })
    }
  },
  checkboxChange(e) {
    let name=e.currentTarget.dataset.name
    const values = e.detail.value
    this.setData({
      [`${name}`]:values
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
bindInput(e){//输入框
  let name=e.currentTarget.dataset.name
  let value=e.detail.value
  this.setData({
    [`${name}`]:value
  })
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
    left.setData({
      'from.photoList':left.data.imgUrl
	})
	if(left.data.id){
		axios.post(api.bamaCareUpdate,left.data.from).then(res => {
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
	} else {
		// 先提交保存数据，再询问是否签字
		axios.post(api.bamaCareinsert, left.data.from).then(res => {
			if (res.data.code == 200) {
				const recordId = res.data.data; // 返回的记录 id
				wx.showModal({
					title: '提示',
					content: '提交成功，是否去签字',
					success(modal) {
					if (modal.confirm) {
						// 去签字：携带记录 id
						wx.navigateTo({
							url: '/sub-pages/sales-section-sub/salesSection/sign/index?Interface=bamaCareUpdate&id=' + recordId + '&from=' + JSON.stringify(Object.assign({}, left.data.from, { id: recordId })),
						});
						} else if (modal.cancel) {
							// 不签字：直接返回
							wx.navigateBack({ delta: 1 });
						}
					}
				});
			} else {
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000
				});
			}
		});
	}

         
  },
  getField(){//通过表明获取所有列
    let left=this
    let data={
      tableName:'biz_mother_care'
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
  bamaCareDetail(id){//获取记录详情 （宝妈护理）
    let left=this
    let data={
      id:id
    }
          axios.get(api.bamaCareDetail,data).then(res => {
              if(res.data.code==200){
                let data=res.data.data
                let sleepCondition= data.sleepCondition.split(',')//睡眠情况
                let dietCondition= data.dietCondition.split(',')//饮食情况
                let appetite= data.appetite.split(',')//食欲
                let milkCondition= data.milkCondition.split(',')//乳汁情况
                let breastCondition= data.breastCondition.split(',')//乳房情况
                let nippleCondition= data.nippleCondition.split(',')//乳头情况
                let woundCondition= data.woundCondition.split(',')//伤口情况（顺/剖）
                let moodCondition= data.moodCondition.split(',')//情绪情况
                let uterineCondition= data.uterineCondition.split(',')//宫体情况
                let lochiaCondition= data.lochiaCondition.split(',')//恶露情况
                let lochiaColor= data.lochiaColor.split(',')//恶露颜色
                let diastasisRecti= data.diastasisRecti.split(',')//腹直肌分离（单位：厘米）
                let hemorrhoids= data.hemorrhoids.split(',')//痔疮情况
                let lowerLimbEdema= data.lowerLimbEdema.split(',')//下肢水肿情况

                    left.setData({
                      from:data,
                      imgUrl:res.data.data.photoList,
                      items13: left.data.items13.map(item => {
                        item.checked =lowerLimbEdema.includes(item.value); // 根据条件设置checked属性
                        return item;
                        }),
                      items10: left.data.items10.map(item => {
                        item.checked =diastasisRecti.includes(item.value); // 根据条件设置checked属性
                        return item;
                        }),
                      items12: left.data.items12.map(item => {
                        item.checked =hemorrhoids.includes(item.value); // 根据条件设置checked属性
                        return item;
                        }),
                      items9: left.data.items9.map(item => {
                        item.checked =lochiaColor.includes(item.value); // 根据条件设置checked属性
                        return item;
                        }),
                      items8: left.data.items8.map(item => {
                        item.checked =lochiaCondition.includes(item.value); // 根据条件设置checked属性
                        return item;
                        }),
                      items7: left.data.items7.map(item => {
                        item.checked =uterineCondition.includes(item.value); // 根据条件设置checked属性
                        return item;
                        }),
                      items6: left.data.items6.map(item => {
                        item.checked =moodCondition.includes(item.value); // 根据条件设置checked属性
                        return item;
                        }),
                      items: left.data.items.map(item => {
                        item.checked =sleepCondition.includes(item.value); // 根据条件设置checked属性
                        return item;
                        }),
                        items1: left.data.items1.map(item => {
                          item.checked =dietCondition.includes(item.value); // 根据条件设置checked属性
                          return item;
                          }),
                          items2: left.data.items2.map(item => {
                            item.checked =appetite.includes(item.value); // 根据条件设置checked属性
                            return item;
                            }),
                      items3: left.data.items3.map(item => {
                        item.checked =breastCondition.includes(item.value); // 根据条件设置checked属性
                        return item;
                        }),
                        items4: left.data.items4.map(item => {
                          item.checked =milkCondition.includes(item.value); // 根据条件设置checked属性
                          return item;
                          }),
                        items5: left.data.items5.map(item => {
                          item.checked =nippleCondition.includes(item.value); // 根据条件设置checked属性
                          return item;
                          }),
                          items11: left.data.items11.map(item => {
                            item.checked =woundCondition.includes(item.value); // 根据条件设置checked属性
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
	let param = {
		customerId:this.data.from.customerId,
	  };
	  let left=this
	  axios
		.get(api.getmothercare, param)
		.then((res) => {
		  if (res.data.code == 200) {
			let data=res.data.data
			delete data.createTime;
			if(data){
				let sleepCondition= data.sleepCondition.split(',')//睡眠情况
				let dietCondition= data.dietCondition.split(',')//饮食情况
				let appetite= data.appetite.split(',')//食欲
				let milkCondition= data.milkCondition.split(',')//乳汁情况
				let breastCondition= data.breastCondition.split(',')//乳房情况
				let nippleCondition= data.nippleCondition.split(',')//乳头情况
				let woundCondition= data.woundCondition.split(',')//伤口情况（顺/剖）
				let moodCondition= data.moodCondition.split(',')//情绪情况
				let uterineCondition= data.uterineCondition.split(',')//宫体情况
				let lochiaCondition= data.lochiaCondition.split(',')//恶露情况
				let lochiaColor= data.lochiaColor.split(',')//恶露颜色
				let diastasisRecti= data.diastasisRecti.split(',')//腹直肌分离（单位：厘米）
				let hemorrhoids= data.hemorrhoids.split(',')//痔疮情况
				let lowerLimbEdema= data.lowerLimbEdema.split(',')//下肢水肿情况
	
					left.setData({
					  from:data,
					  imgUrl:res.data.data.photoList,
					  items13: left.data.items13.map(item => {
						item.checked =lowerLimbEdema.includes(item.value); // 根据条件设置checked属性
						return item;
						}),
					  items10: left.data.items10.map(item => {
						item.checked =diastasisRecti.includes(item.value); // 根据条件设置checked属性
						return item;
						}),
					  items12: left.data.items12.map(item => {
						item.checked =hemorrhoids.includes(item.value); // 根据条件设置checked属性
						return item;
						}),
					  items9: left.data.items9.map(item => {
						item.checked =lochiaColor.includes(item.value); // 根据条件设置checked属性
						return item;
						}),
					  items8: left.data.items8.map(item => {
						item.checked =lochiaCondition.includes(item.value); // 根据条件设置checked属性
						return item;
						}),
					  items7: left.data.items7.map(item => {
						item.checked =uterineCondition.includes(item.value); // 根据条件设置checked属性
						return item;
						}),
					  items6: left.data.items6.map(item => {
						item.checked =moodCondition.includes(item.value); // 根据条件设置checked属性
						return item;
						}),
					  items: left.data.items.map(item => {
						item.checked =sleepCondition.includes(item.value); // 根据条件设置checked属性
						return item;
						}),
						items1: left.data.items1.map(item => {
						  item.checked =dietCondition.includes(item.value); // 根据条件设置checked属性
						  return item;
						  }),
						  items2: left.data.items2.map(item => {
							item.checked =appetite.includes(item.value); // 根据条件设置checked属性
							return item;
							}),
					  items3: left.data.items3.map(item => {
						item.checked =breastCondition.includes(item.value); // 根据条件设置checked属性
						return item;
						}),
						items4: left.data.items4.map(item => {
						  item.checked =milkCondition.includes(item.value); // 根据条件设置checked属性
						  return item;
						  }),
						items5: left.data.items5.map(item => {
						  item.checked =nippleCondition.includes(item.value); // 根据条件设置checked属性
						  return item;
						  }),
						  items11: left.data.items11.map(item => {
							item.checked =woundCondition.includes(item.value); // 根据条件设置checked属性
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
		});
  }
})