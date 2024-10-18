// pages/newRoom/roomList/roomList.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    floorNumber1:'',
    levelId:'',
    showIndex2:null,
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    tabIndex:-1,
    floorList:[],
    showIndex:null,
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
    ]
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
            })
            if(index==0){
              this.getRoomMplist()
            }else if(index==1){
              this.getsuiteMpList()
            }else if(index==2){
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
        tab(e){
          let index=e.currentTarget.dataset.index
          this.setData({
            tabIndex:index
          })
        },
        addRoom(){//新增房间
          wx.navigateTo({
            url: '/pages/newRoom/addRoom/addRoom',
          })
        },
        updateRoom(e){//修改房间
          let roomId=e.currentTarget.dataset.id
          wx.navigateTo({
            url: '/pages/newRoom/updateRoom/updateRoom?roomId='+roomId,
          })
        },
        addFloor(){
          //打开新增楼层弹窗
          this.setData({
            showIndex:1,
          })
          wx.setPageStyle({
            style: {
              overflow: 'hidden'
            }
          })
        },
        closePopup(){ //关闭新增楼层弹窗
          this.setData({
            showIndex:null,
            floorList:[]
          })
          wx.setPageStyle({
            style: {
              overflow: 'auto'
            }
          })
        },
        addsetMeal(){//新增套餐
          wx.navigateTo({
            url: '/pages/newRoom/addsetMeal/addsetMeal',
          })
        },
        updatesetMeal(){//修改套餐
          wx.navigateTo({
            url: '/pages/newRoom/updatesetMeal/updatesetMeal',
          })
        },
        addHouseType(){//新增房型
wx.navigateTo({
  url: '/pages/newRoom/addHouseType/addHouseType',
})
        },
        updateHouseType(e){//修改房型
          let suiteId=e.currentTarget.dataset.id
          wx.navigateTo({
            url: '/pages/newRoom/updateHouseType/updateHouseType?suiteId='+suiteId,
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
                  addFloors(){//添加楼层
                    console.log(this.data.floorList);
                    let list=this.data.floorList
                    list.push({
                      floorNumber:''
                    })
                    this.setData({
                      floorList:list
                    })
                  },
                  save(){
                    let floorList=this.data.floorList
                    for (let i = 0; i < floorList.length; i++) {
                      if (floorList[i].floorNumber=='') {
                        wx.showToast({
                          title:  '请填写需要添加的楼层',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                    }
                    this.addLevel()
                  },
                  bindInput(e){
                    let index=e.currentTarget.dataset.index
                    let value=e.detail.value
                    this.setData({
                      [`floorList[${index}].floorNumber`]:value,
                    })
                  },
                  addLevel(){//新增楼层
                    let left=this
          axios.put(api.addLevel,left.data.floorList).then(res => {
            if(res.data.code==200){
              wx.showToast({
                title:  '新增成功',
                icon: 'none',
                duration: 2000//持续的时间
              })
              left.getRoomMplist()
              left.setData({
                showIndex:null,
                floorList:[]
              })
              wx.setPageStyle({
                style: {
                  overflow: 'auto'
                }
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
                  del(e){//删除楼层
                    let index=e.currentTarget.dataset.index
                    console.log(index);
                    let floorList=this.data.floorList
                    floorList.splice(index,1)
                    this.setData({
                      floorList:floorList
                    })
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
                  updateFloor(e){//修改楼层
                    let levelId=e.currentTarget.dataset.id
                    this.setData({
                      showIndex2:2,
                      levelId:levelId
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
                  save1(){//修改楼层
                    let left=this
                    if(left.data.floorNumber1==''){
                      wx.showToast({
                        title:'请填写楼层',
                        icon: 'none',
                        duration: 2000//持续的时间
                      })
                      return
                    }
                    let data={
                      levelId:left.data.levelId,
                      floorNumber:left.data.floorNumber1
                    }
                    axios.put(api.updateLevel,data).then(res => {
                      if(res.data.code==200){
                        wx.showToast({
                          title:  '修改成功',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        left.getRoomMplist()
                        left.setData({
                          showIndex2:null,
                          floorNumber1:''
                        })
                        wx.setPageStyle({
                          style: {
                            overflow: 'auto'
                          }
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
                  bindInput1(e){
                    let value=e.detail.value
                    this.setData({
                      floorNumber1:value
                    })
                  },
                  deleteFloor(e){//删除楼层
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
                  
})