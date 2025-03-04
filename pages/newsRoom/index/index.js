// pages/newRoom/roomList/roomList.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({ 

  /**
   * 页面的初始数据
   */
  data: {
    duration: 500,
    hintShow:true,
    hintList:['http://cdn.xiaodingdang1.com/2025/03/04/0ac5f9de70db4b2d9d37a05efcb698d1.png','http://cdn.xiaodingdang1.com/2025/03/04/1971094d9e0a4f5f839a687d9168ad04.png'
    ,'http://cdn.xiaodingdang1.com/2025/03/04/a300ad9ad8ac452f84b2b803c9ccd489.png','http://cdn.xiaodingdang1.com/2025/03/04/7533de6ee1f54e3da0984a5f4c066b0c.png'
    ,'http://cdn.xiaodingdang1.com/2025/03/04/83ed9aaeeff848ccb39ee596fb1c7fa5.png','http://cdn.xiaodingdang1.com/2025/03/04/098a99de00bc44c0868cc4b3fd8c5b5a.png'
      ],
    typeIf:'',
    label:'',
    label1:'',
    charIndex:-1,
    charList:[],
    floorNumber1:'',
    levelId:'',
    showIndex2:null,
    tabIndex:-1,
    floorList:[],
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    currentIndex:0,
    tabList:[
      {
        name:'房型录入',
        num:1
      },
      {
        name:'房间搭建',
        num:2
      },
      
      {
        name:'套餐录入',
        num:3
      },
    ],
    from:{
      //房间
      suiteId:'',
      roomNumber:''
    },
    from1:{
      //房型
      roomName:''
    },
    from2:{
      //套餐
      packageName:'',
      packagePrice:'',
      suiteId:''
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getsuiteMpList()
    this.getRecord()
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
    if(this.data.types==1){
      this.setData({
        pageNum: this.data.pageNum + 1,
      })
      if(this.data.currentIndex==0){
        this.getsuiteMpList()
      }else if(this.data.currentIndex==1){
        this.getRoomMplist()
      }else if(this.data.currentIndex==2){
        this.getmpList()
      }
      }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
         //用户点击tab时调用
         titleClick: function (e) {
          let index= e.currentTarget.dataset.index
            this.setData({
              //拿到当前索引并动态改变
              currentIndex:index,
              pageNum:1,
              myPageList:[]
            })
            if(index==0){
              this.getsuiteMpList()
            }else if(index==1){
              this.getRoomMplist()
            }else if(index==2){
              this.getmpList()
            }
        },
        getRoomMplist(){//房间管理 
          let left=this
          let data={
            pageSize:left.data.pageSize,
            pageNum:left.data.pageNum,
          }
          axios.get(api.roomMplist,data).then(res => {
            if(res.data.code==200){
              let data=res.data.data
              let types =data.length == 10 ? 1 : 2;
              let dtnow;
              if (left.data.pageNum == 1) {
              dtnow = []
              } else {
              dtnow = left.data.myPageList
              }
                  left.setData({
                    myPageList:dtnow.concat(data),
                     types:types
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
        getmpList(){//套餐管理 
          let left=this
          let data={
            pageSize:left.data.pageSize,
            pageNum:left.data.pageNum,
          }
          axios.get(api.mpList,data).then(res => {
            if(res.data.code==200){
              let data=res.data.data
              let types =data.length == 10 ? 1 : 2;
              let dtnow;
              if (left.data.pageNum == 1) {
              dtnow = []
              } else {
              dtnow = left.data.myPageList
              }
                  left.setData({
                    myPageList:dtnow.concat(data),
                     types:types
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
        getsuiteMpList(){//房型管理 
          let left=this
          let data={
            pageSize:left.data.pageSize,
            pageNum:left.data.pageNum,
          }
          axios.get(api.suiteMpList,data).then(res => {
            if(res.data.code==200){
              let data=res.data.data
              let types =data.length == 10 ? 1 : 2;
              let dtnow;
              if (left.data.pageNum == 1) {
              dtnow = []
              } else {
              dtnow = left.data.myPageList
              }
                  left.setData({
                    myPageList:dtnow.concat(data),
                     types:types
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
                  deleteHouseType(e){//删除房型
                    let suiteId=e.currentTarget.dataset.id
                    let left=this
                    wx.showModal({
                      title: '提示',
                      content: '确认删除该房型吗？',
                      success: function (res) {
                        if (res.confirm) {
                          left.suiteDelete(suiteId)
                        } else if (res.cancel) {
                        }
                      },
                      fail: function (err) {
                      }
                    });
                    
                  },
                  suiteDelete(id){//删除房型
                    let left=this
                    let data={
                      suiteId:id
                    }
          axios.get(api.suiteDelete,data).then(res => {
            if(res.data.code==200){
              wx.showToast({
                title:  '删除成功',
                icon: 'none',
                duration: 2000//持续的时间
              })
              left.setData({
                pageNum:1
              })
              left.getsuiteMpList()
                }else{
                  wx.showToast({
                    title:  res.data.msg,
                    icon: 'none',
                    duration: 2000//持续的时间
                  })
                }
          })
                  },
               
                  packageRemove(e){//删除套餐
                    let left=this
                    let packageId=e.currentTarget.dataset.id
                    wx.showModal({
                      title: '提示',
                      content: '确认删除该套餐吗？',
                      success: function (res) {
                        if (res.confirm) {
                          left.getpackageRemove(packageId)
                        } else if (res.cancel) {
                        }
                      },
                      fail: function (err) {
                      }
                    });
                  },
                  getpackageRemove(id){//删除套餐
                    let left=this
                    let data={
                      packageId:id
                    }
          axios.get(api.packageRemove,data).then(res => {
            if(res.data.code==200){
              wx.showToast({
                title:  '删除成功',
                icon: 'none',
                duration: 2000//持续的时间
              })
              left.setData({
                pageNum:1
              })
              left.getmpList()
                }else{
                  wx.showToast({
                    title:  res.data.msg,
                    icon: 'none',
                    duration: 2000//持续的时间
                  })
                }
          })
                  },

                  //房间
                  addHouseType(e){//新增
                    let type=e.currentTarget.dataset.type
                    let item=e.currentTarget.dataset.item
                    if(type==3){//新增套餐
                      this.setData({
                        'from2.packageName':'',
                        'from2.packagePrice':'',
                        'from2.suiteId':'',
                        label1:'',
                        'from2.packageId':''
                      })
                    }
                    if(type==2){//新增房型
                      this.setData({
                        'from1.roomName':'',
                        'from1.suiteId':''
                      })
                    }
                    if(type==1){//新增房间
                      this.setData({
                        'from.roomId':'',
                        'from.roomNumber':'',
                         label:'',
                        'from.suiteId':''
                      })
                    }
                    if(type==6){//套餐
                      this.setData({
                        'from2.packageName':item.packageName,
                        'from2.packagePrice':item.packagePrice,
                        'from2.suiteId':item.suiteId,
                        label1:item.suiteName,
                        'from2.packageId':item.packageId
                      })
                    }
                    if(type==5){//房型修改
                      this.setData({
                        'from1.roomName':item.roomName,
                        'from1.suiteId':item.suiteId
                      })
                    }
                    if(type==4){//房间修改
                      this.setData({
                        'from.roomId':item.roomId,
                        'from.roomNumber':item.roomNumber,
                         label:item.suiteName,
                        'from.suiteId':item.suiteId
                      })
                    }
                    this.getsuiteOptions()
                    this.setData({
                      showIndex2:2,
                      typeIf:type
                    })
                    wx.setPageStyle({
                      style: {
                        overflow: 'hidden'
                      }
                    })
                  },
                  closePopup1(){//取消
                    this.setData({
                      showIndex2:null,
                    })
                    wx.setPageStyle({
                      style: {
                        overflow: 'auto'
                      }
                    })
                  },
                  bindPickerChanges(e) {//房型
                    let value=e.detail.value
                    this.setData({
                      charIndex:value ,
                      'from.suiteId':this.data.charList[value].value,
                      label:this.data.charList[value].label,
                  })
                  
                  },
                  bindPickerChanges1(e) {//房型
                    let value=e.detail.value
                    this.setData({
                      charIndex:value ,
                      'from2.suiteId':this.data.charList[value].value,
                      label1:this.data.charList[value].label,
                  })
                  
                  },
                  getsuiteOptions(){//获取房型列表
                    let left=this
                    axios.get(api.suiteOptions).then(res => {
                      if(res.data.code==200){
                        let data=res.data.data
                            left.setData({
                              charList:data,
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
                  bindInput(e){//输入框
                    let name=e.currentTarget.dataset.name
                    let value=e.detail.value
                    this.setData({
                      [`${name}`]:value
                    })
                  },
                  save(){
                    let currentIndex=this.data.currentIndex
                    let typeIf=this.data.typeIf
                    let from=this.data.from
                    let from1=this.data.from1
                    let from2=this.data.from2
                    if(currentIndex==1&&typeIf==1||currentIndex==1&&typeIf==4){
                      //房间新增
                      if(from.roomNumber==''){
                        wx.showToast({
                          title:  '请填写房间号',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                      if(from.suiteId==''){
                        wx.showToast({
                          title:  '请选择房型',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                      this.getaddRoom()
                    }
                    if(currentIndex==0&&typeIf==2||currentIndex==0&&typeIf==5){
                      //房间新增
                      if(from1.roomName==''){
                        wx.showToast({
                          title:  '请填写房型名称',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                      this.getsuiteSave()
                    }
                    if(currentIndex==2&&typeIf==3||currentIndex==2&&typeIf==6){
                      //套餐新增
                      if(from2.packageName==''){
                        wx.showToast({
                          title:  '请填写套餐名称',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                      if(from2.packagePrice==''){
                        wx.showToast({
                          title:  '请填写套餐价格',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                      if(from2.suiteId==''){
                        wx.showToast({
                          title:  '请选择关联房型',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                      this.getpackageSave()
                    }

                  },
                  getaddRoom(){//房间新增
                    let left=this
                    axios.put(api.addRoom,left.data.from).then(res => {
                      if(res.data.code==200){
                        wx.showToast({
                          title:  '操作成功',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        left.setData({
                          showIndex2:null,
                          'from.suiteId':'',
                          'from.roomNumber':'',
                          pageNum:1,
                          label:'',
                        })
                        wx.setPageStyle({
                          style: {
                            overflow: 'auto'
                          }
                        })
                        left.getRoomMplist()
                          }else{
                            wx.showToast({
                              title:  res.data.msg,
                              icon: 'none',
                              duration: 2000//持续的时间
                            })
                          }
                    }) 
                  },
                  getsuiteSave(){//房间房型
                    let left=this
                    axios.put(api.suiteSave,left.data.from1).then(res => {
                      if(res.data.code==200){
                        wx.showToast({
                          title:  '操作成功',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        left.setData({
                          showIndex2:null,
                          'from1.roomName':'',
                          pageNum:1
                        })
                        wx.setPageStyle({
                          style: {
                            overflow: 'auto'
                          }
                        })
                        left.getsuiteMpList()
                          }else{
                            wx.showToast({
                              title:  res.data.msg,
                              icon: 'none',
                              duration: 2000//持续的时间
                            })
                          }
                    }) 
                  },
                  getpackageSave(){//房间套餐
                    let left=this
                    axios.put(api.packageSave,left.data.from2).then(res => {
                      if(res.data.code==200){
                        wx.showToast({
                          title:  '操作成功',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        left.setData({
                          showIndex2:null,
                          'from2.packageName':'',
                          'from2.packagePrice':'',
                          'from2.suiteId':'',
                          label1:'',
                          pageNum:1
                        })
                        wx.setPageStyle({
                          style: {
                            overflow: 'auto'
                          }
                        })
                        left.getmpList()
                          }else{
                            wx.showToast({
                              title:  res.data.msg,
                              icon: 'none',
                              duration: 2000//持续的时间
                            })
                          }
                    }) 
                  },
                  getRecord(){//指引记录判断
                    let left=this
                    let data={
                      module:'房间管理'
                    }
                    axios.get(api.getRecord,data).then(res => {
                      if(res.data.code==200){
                           left.setData({
                            hintShow:res.data.data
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
                  hintClick(){
                    this.setData({
                      hintShow:false
                    })
                  },
                  
})