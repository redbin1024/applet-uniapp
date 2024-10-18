// pages/newRoom/roomList/roomList.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    typeIf:'',
    label:'',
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
        name:'房间管理'
      },
      {
        name:'房型管理'
      },
      {
        name:'套餐管理'
      },
    ],
    from:{
      //房间
      suiteId:'',
      roomNumber:''
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.getRoomMplist()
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
        this.getRoomMplist()
      }else if(this.data.currentIndex==1){
        this.getsuiteMpList()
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
              pageNum:1
            })
            if(index==0){
              this.getRoomMplist()
            }else if(index==1){
              this.getsuiteMpList()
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
                          console.log('用户点击取消');
                          // 用户点击取消后的逻辑处理
                        }
                      },
                      fail: function (err) {
                        console.error('弹窗失败', err);
                        // 弹窗失败的错误处理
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
               
                  deleteFloor(e){//删除房间
                    let left=this
                    let levelId=e.currentTarget.dataset.id
                    wx.showModal({
                      title: '提示',
                      content: '确认删除该房型吗？',
                      success: function (res) {
                        if (res.confirm) {
                          left.leveDelete(levelId)
                        } else if (res.cancel) {
                          console.log('用户点击取消');
                          // 用户点击取消后的逻辑处理
                        }
                      },
                      fail: function (err) {
                        console.error('弹窗失败', err);
                        // 弹窗失败的错误处理
                      }
                    });
                  },
                  leveDelete(id){//删除楼层
                    let left=this
                    let data={
                      levelId:Number(id)
                    }
          axios.get(api.roomRemove,data).then(res => {
            if(res.data.code==200){
              wx.showToast({
                title:  '删除成功',
                icon: 'none',
                duration: 2000//持续的时间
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

                  //房间
                  addHouseType(e){//新增房间
                    let type=e.currentTarget.dataset.type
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
                    if(currentIndex==0&&typeIf==1){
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

                  },
                  getaddRoom(){//房间新增
                    let left=this
                    axios.put(api.addRoom,left.data.from).then(res => {
                      if(res.data.code==200){
                        wx.showToast({
                          title:  '新增成功',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        left.setData({
                          showIndex2:null,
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
                  
})