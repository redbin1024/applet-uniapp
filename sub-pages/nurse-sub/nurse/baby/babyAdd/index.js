const axios = require('../../../../../utils/request.js').default;
const api = require('../../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    babyInfoList:'',
    fieldList:[],
    items: [
      {value: '正常', name: '正常'},
      {value: '产瘤', name: '产瘤',},
      {value: '头皮血肿', name: '头皮血肿'},
      {value: '破皮', name: '破皮'},
      {value: '其他', name: '其他'},
    ],
    items1: [
      {value: '正常', name: '正常'},
      {value: '膨出', name: '膨出',},
      {value: '凹陷', name: '凹陷'},
      {value: '闭合', name: '闭合'},
      {value: '其他', name: '其他'},
    ],
    items2: [
      {value: '正常', name: '正常'},
      {value: '有分泌物左', name: '有分泌物左',},
      {value: '有分泌物右', name: '有分泌物右'},
      {value: '出血点左', name: '出血点左'},
      {value: '出血点右', name: '出血点右'},
      {value: '其他', name: '其他'},
    ],
    items3: [
      {value: '正常', name: '正常'},
      {value: '有分泌物左', name: '有分泌物左',},
      {value: '有分泌物右', name: '有分泌物右'},
      {value: '耳前痿管左', name: '耳前痿管左'},
      {value: '耳前痿管右', name: '耳前痿管右'},
      {value: '耳前息肉左', name: '耳前息肉左'},
      {value: '耳前息肉右', name: '耳前息肉右'},
      {value: '外伤', name: '外伤'},
      {value: '其他', name: '其他'},
    ],
    items4: [
      {value: '正常', name: '正常'},
      {value: '鹅口疮', name: '鹅口疮',},
      {value: '唇裂', name: '唇裂'},
      {value: '颚裂', name: '颚裂'},
      {value: '舌系带过短', name: '舌系带过短'},
      {value: '珍珠囊肿', name: '珍珠囊肿'},
      {value: '其他', name: '其他'},
    ],
    items5: [
      {value: '正常', name: '正常'},
      {value: '青紫', name: '青紫',},
      {value: '苍白', name: '苍白'},
      {value: '黄染', name: '黄染'},
      {value: '其他', name: '其他'},
    ],
    items6: [
      {value: '正常', name: '正常'},
      {value: '硬块', name: '硬块',},
      {value: '斜颈', name: '斜颈'},
      {value: '锁骨骨折', name: '锁骨骨折'},
      {value: '其他', name: '其他'},
    ],
    items7: [
      {value: '正常', name: '正常'},
      {value: '胀气', name: '胀气',},
      {value: '肝脾肿块', name: '肝脾肿块'},
      {value: '其他', name: '其他'},
    ],
    items8: [
      {value: '脱落', name: '脱落'},
      {value: '未脱落', name: '未脱落',},
      {value: '有分泌物', name: '有分泌物'},
      {value: '脐肉芽', name: '脐肉芽'},
      {value: '其他', name: '其他'},
    ],
    items9: [
      {value: '正常', name: '正常'},
      {value: '睾丸未降', name: '睾丸未降',},
      {value: '阴囊水肿', name: '阴囊水肿'},
      {value: '其他', name: '其他'},
    ],
    items10: [
      {value: '正常', name: '正常'},
      {value: '手断掌左', name: '手断掌左',},
      {value: '手断掌右', name: '手断掌右'},
      {value: '其他', name: '其他'},
    ],
    items11: [
      {value: '正常', name: '正常'},
      {value: '异常', name: '异常'},
    ],
    items12:['手断掌左','其他'],
    from:{
    babyId:'',
    temperature:'',
    jaundiceValue:'',
    height:'',
    weight:'',
    rashLocation:'',
    hemangiomaLocation:'',
    mongolianSpotLocation:'',
    notes:'',
    imageInfo:[],
    head:'',
    fontanelle:'',
    eyes:'',
    nose:'',
    mouth:'',
    face:'',
    neck:'',
    abdomen:'',
    umbilicus:'',
    genitals:'',
    limbs:'',
    muscleTone:'',
    },
    indexSel:'',
    imgUrl:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getDetailByCustomerId(options.customerId)
    this.getField()
    if(options.id){
      this.babyCareDetail(options.id)
      this.babyInfoDetail(options.babyId)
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
  babyCareDetail(id){
    let left=this
    let data={
      id:id
    }
    axios.get(api.babyCareDetail,data).then(res => {
        if(res.data.code==200){
          let data=res.data.data
          let head= data.head.split(',')//头部
          let fontanelle= data.fontanelle.split(',')//囟门情况
          let eyes= data.eyes.split(',')//眼部情况
          let nose= data.nose.split(',')//鼻部情况
          let mouth= data.mouth.split(',')//口腔情况
          let face= data.face.split(',')//面部情况
          let neck= data.neck.split(',')//颈部情况
          let abdomen= data.abdomen.split(',')//腹部情况
          let umbilicus= data.umbilicus.split(',')//脐部情况
          let genitals= data.genitals.split(',')//生殖器情况
          let limbs= data.limbs.split(',')//四肢情况
          let muscleTone= data.muscleTone.split(',')//肌张力    
          left.setData({
            from:res.data.data,
            babyName:res.data.data.babyName,
            imgUrl:res.data.data.imageInfo
          })
          left.setData({
            items: left.data.items.map(item => {
            item.checked =head.includes(item.value); // 根据条件设置checked属性
            return item;
            }),
            items1: left.data.items1.map(item => {
              item.checked =fontanelle.includes(item.value); // 根据条件设置checked属性
              return item;
              }),
              items2: left.data.items2.map(item => {
                item.checked =eyes.includes(item.value); // 根据条件设置checked属性
                return item;
                })
                ,
              items3: left.data.items3.map(item => {
                item.checked =nose.includes(item.value); // 根据条件设置checked属性
                return item;
                })
                ,
                items4: left.data.items4.map(item => {
                  item.checked =mouth.includes(item.value); // 根据条件设置checked属性
                  return item;
                  }),
                  items5: left.data.items5.map(item => {
                    item.checked =face.includes(item.value); // 根据条件设置checked属性
                    return item;
                    }),
                    items6: left.data.items6.map(item => {
                      item.checked =neck.includes(item.value); // 根据条件设置checked属性
                      return item;
                      })
                      ,
                    items7: left.data.items7.map(item => {
                      item.checked =abdomen.includes(item.value); // 根据条件设置checked属性
                      return item;
                      }) ,
                      items8: left.data.items8.map(item => {
                        item.checked =umbilicus.includes(item.value); // 根据条件设置checked属性
                        return item;
                        }),
                        items9: left.data.items9.map(item => {
                          item.checked =genitals.includes(item.value); // 根据条件设置checked属性
                          return item;
                          }),
                          items10: left.data.items10.map(item => {
                            item.checked =limbs.includes(item.value); // 根据条件设置checked属性
                            return item;
                            }),
                            items11: left.data.items11.map(item => {
                              item.checked =muscleTone.includes(item.value); // 根据条件设置checked属性
                              return item;
                              })
    });
        }else{
          wx.showToast({
            title:  res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
    })
  },
  checkboxChange1(e){
    const values = e.detail.value
    this.setData({
      'from.muscleTone':values
    })
  },
  checkboxChange(e) {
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
    console.log(values);
    let head= values.join(',')//头部
    let fontanelle= values.join(',')//囟门情况
    let eyes= values.join(',')//眼部情况
    let nose= values.join(',')//鼻部情况
    let mouth= values.join(',')//口腔情况
    let face= values.join(',')//面部情况
    let neck= values.join(',')//颈部情况
    let abdomen= values.join(',')//腹部情况
    let umbilicus= values.join(',')//脐部情况
    let genitals= values.join(',')//生殖器情况
    let limbs= values.join(',')//四肢情况
    if (type==1) {
      this.setData({
        'from.head':head
      })
    }else if (type==2) {
      this.setData({
        'from.fontanelle':fontanelle
      })
    }else if (type==3) {
      this.setData({
        'from.eyes':eyes
      })
    }
    else if (type==4) {
      this.setData({
        'from.nose':nose
      })
    }
    else if (type==5) {
      this.setData({
        'from.mouth':mouth
      })
    }
    else if (type==6) {
      this.setData({
        'from.face':face
      })
    }
    else if (type==7) {
      this.setData({
        'from.neck':neck
      })
    }
    else if (type==8) {
      this.setData({
        'from.abdomen':abdomen
      })
    }
    else if (type==9) {
      this.setData({
        'from.umbilicus':umbilicus
      })
    }
    else if (type==10) {
      this.setData({
        'from.genitals':genitals
      })
    } else if (type==11) {
      this.setData({
        'from.limbs':limbs
      })
    }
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
  var imageInfo = this.data.from.imageInfo;
  // if (imageInfo.length >= 6) {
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
        // imageInfo.push(tempFilePaths[0]);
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
                  imgUrl:datas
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
      //   'from.imageInfo': imageInfo,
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
    left.setData({
      'from.imageInfo':left.data.imgUrl
	})
	if(left.data.id){
		axios.post(api.babyCareUpdate,left.data.from).then(res => {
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
				url: '/packageA/pages/sign/index?Interface=babyCareInsert'+'&from='+JSON.stringify(left.data.from),
			  })
			 } else if (res.cancel) {
				axios.post(api.babyCareInsert,left.data.from).then(res => {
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
getDetailByCustomerId(customerId){
  let left=this
  let data={
    customerId:customerId
  }
  axios.get(api.getDetailByCustomerId,data).then(res => {
      if(res.data.code==200){
        if (res.data.data.length>0) {
          left.setData({
            nameList:res.data.data,
            babyName:res.data.data[0].babyName,
            'from.babyId':res.data.data[0].babyId,
		  })
		  if(res.data.data.length>0){
			left.getDetails(res.data.data[0].babyId)
		}
		left.babyInfoDetail(res.data.data[0].babyId)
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
bindPickerChange(e){//宝宝姓名
  let value=e.detail.value
  this.setData({
    babyName:this.data.nameList[value].babyName,
    'from.babyId':this.data.nameList[value].babyId,
    indexSel:value
  })
  this.babyInfoDetail(this.data.nameList[value].babyId)
  this.getDetails(this.data.nameList[value].babyId)
},
babyInfoDetail(babyId){//获取宝宝信息
  let left=this
  let data={
    babyId:babyId
  }
        axios.get(api.babyInfoDetail,data).then(res => {
            if(res.data.code==200){
              let data=res.data.data
                  left.setData({
                    babyInfoList:data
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
getField(){//通过表明获取所有列
  let left=this
  let data={
    tableName:'biz_baby_care'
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
getDetails(babyId){
	let left=this
  let data={
    babyId:babyId
  }
        axios.get(api.getbabycare,data).then(res => {
            if(res.data.code==200){
				let data=res.data.data
				delete data.createTime;
				let head
				let fontanelle
				let eyes
				let nose
				let mouth
				let face
				let abdomen
				let umbilicus
				let genitals
				let limbs
				let muscleTone
				let neck
				if(data){
			    head= data.head.split(',')//头部
				fontanelle= data.fontanelle.split(',')//囟门情况
				eyes= data.eyes.split(',')//眼部情况
				nose= data.nose.split(',')//鼻部情况
				mouth= data.mouth.split(',')//口腔情况
				face= data.face.split(',')//面部情况
				neck= data.neck.split(',')//颈部情况
				abdomen= data.abdomen.split(',')//腹部情况
				umbilicus= data.umbilicus.split(',')//脐部情况
				genitals= data.genitals.split(',')//生殖器情况
				limbs= data.limbs.split(',')//四肢情况
				muscleTone= data.muscleTone.split(',')//肌张力   
				}
				let from={
					babyId:babyId,
					temperature:'',
					jaundiceValue:'',
					height:'',
					weight:'',
					rashLocation:'',
					hemangiomaLocation:'',
					mongolianSpotLocation:'',
					notes:'',
					imageInfo:[],
					head:'',
					fontanelle:'',
					eyes:'',
					nose:'',
					mouth:'',
					face:'',
					neck:'',
					abdomen:'',
					umbilicus:'',
					genitals:'',
					limbs:'',
					muscleTone:'',
					} 
				left.setData({
				  from:res.data.data?res.data.data:from,
				  imgUrl:res.data.data?res.data.data.imageInfo:[]
				})
				if(res.data.data){
					left.setData({
						items: left.data.items.map(item => {
						item.checked =head.includes(item.value); // 根据条件设置checked属性
						return item;
						}),
						items1: left.data.items1.map(item => {
						  item.checked =fontanelle.includes(item.value); // 根据条件设置checked属性
						  return item;
						  }),
						  items2: left.data.items2.map(item => {
							item.checked =eyes.includes(item.value); // 根据条件设置checked属性
							return item;
							})
							,
						  items3: left.data.items3.map(item => {
							item.checked =nose.includes(item.value); // 根据条件设置checked属性
							return item;
							})
							,
							items4: left.data.items4.map(item => {
							  item.checked =mouth.includes(item.value); // 根据条件设置checked属性
							  return item;
							  }),
							  items5: left.data.items5.map(item => {
								item.checked =face.includes(item.value); // 根据条件设置checked属性
								return item;
								}),
								items6: left.data.items6.map(item => {
								  item.checked =neck.includes(item.value); // 根据条件设置checked属性
								  return item;
								  })
								  ,
								items7: left.data.items7.map(item => {
								  item.checked =abdomen.includes(item.value); // 根据条件设置checked属性
								  return item;
								  }) ,
								  items8: left.data.items8.map(item => {
									item.checked =umbilicus.includes(item.value); // 根据条件设置checked属性
									return item;
									}),
									items9: left.data.items9.map(item => {
									  item.checked =genitals.includes(item.value); // 根据条件设置checked属性
									  return item;
									  }),
									  items10: left.data.items10.map(item => {
										item.checked =limbs.includes(item.value); // 根据条件设置checked属性
										return item;
										}),
										items11: left.data.items11.map(item => {
										  item.checked =muscleTone.includes(item.value); // 根据条件设置checked属性
										  return item;
										  })
				});
				}else{
					let items=[
						{value: '正常', name: '正常'},
						{value: '产瘤', name: '产瘤',},
						{value: '头皮血肿', name: '头皮血肿'},
						{value: '破皮', name: '破皮'},
						{value: '其他', name: '其他'},
					  ]
					  let items1=[
						{value: '正常', name: '正常'},
						{value: '膨出', name: '膨出',},
						{value: '凹陷', name: '凹陷'},
						{value: '闭合', name: '闭合'},
						{value: '其他', name: '其他'},
					  ]
					  let items2=[
						{value: '正常', name: '正常'},
						{value: '有分泌物左', name: '有分泌物左',},
						{value: '有分泌物右', name: '有分泌物右'},
						{value: '出血点左', name: '出血点左'},
						{value: '出血点右', name: '出血点右'},
						{value: '其他', name: '其他'},
					  ]
					  let items3=[
						{value: '正常', name: '正常'},
						{value: '有分泌物左', name: '有分泌物左',},
						{value: '有分泌物右', name: '有分泌物右'},
						{value: '耳前痿管左', name: '耳前痿管左'},
						{value: '耳前痿管右', name: '耳前痿管右'},
						{value: '耳前息肉左', name: '耳前息肉左'},
						{value: '耳前息肉右', name: '耳前息肉右'},
						{value: '外伤', name: '外伤'},
						{value: '其他', name: '其他'},
					  ]
					  let items4=[
						{value: '正常', name: '正常'},
						{value: '鹅口疮', name: '鹅口疮',},
						{value: '唇裂', name: '唇裂'},
						{value: '颚裂', name: '颚裂'},
						{value: '舌系带过短', name: '舌系带过短'},
						{value: '珍珠囊肿', name: '珍珠囊肿'},
						{value: '其他', name: '其他'},
					  ]
					  let items5=[
						{value: '正常', name: '正常'},
						{value: '青紫', name: '青紫',},
						{value: '苍白', name: '苍白'},
						{value: '黄染', name: '黄染'},
						{value: '其他', name: '其他'},
					  ]
					  let items6=[
						{value: '正常', name: '正常'},
						{value: '硬块', name: '硬块',},
						{value: '斜颈', name: '斜颈'},
						{value: '锁骨骨折', name: '锁骨骨折'},
						{value: '其他', name: '其他'},
					  ]
					 let items7=[
						{value: '正常', name: '正常'},
						{value: '胀气', name: '胀气',},
						{value: '肝脾肿块', name: '肝脾肿块'},
						{value: '其他', name: '其他'},
					  ]
					  let items8=[
						{value: '脱落', name: '脱落'},
						{value: '未脱落', name: '未脱落',},
						{value: '有分泌物', name: '有分泌物'},
						{value: '脐肉芽', name: '脐肉芽'},
						{value: '其他', name: '其他'},
					  ]
					  let items9=[
						{value: '正常', name: '正常'},
						{value: '睾丸未降', name: '睾丸未降',},
						{value: '阴囊水肿', name: '阴囊水肿'},
						{value: '其他', name: '其他'},
					  ]
					  let items10=[
						{value: '正常', name: '正常'},
						{value: '手断掌左', name: '手断掌左',},
						{value: '手断掌右', name: '手断掌右'},
						{value: '其他', name: '其他'},
					  ]
					  let items11=[
						{value: '正常', name: '正常'},
						{value: '异常', name: '异常'},
					  ]
					left.setData({
						items:items,
						items1:items1,
						items2:items2,
						items3:items3,
						items4:items4,
						items5:items5,
						items6:items6,
						items7:items7,
						items8:items8,
						items9:items9,
						items10:items10,
						items11:items11,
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
}
})