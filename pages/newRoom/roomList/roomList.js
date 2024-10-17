// pages/newRoom/roomList/roomList.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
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
        this.getRoomMplist()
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
            // this.getList()
        },
        getRoomMplist(){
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
        updateRoom(){//修改房间
          wx.navigateTo({
            url: '/pages/newRoom/updateRoom/updateRoom',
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
        updateHouseType(){//修改房型
          wx.navigateTo({
            url: '/pages/newRoom/updateHouseType/updateHouseType',
          })
                  },
                  deleteHouseType(){//删除房型
                    wx.showModal({
                      title: '提示',
                      content: '这是一个模态弹窗，需要用户确认操作。',
                      success: function (res) {
                        if (res.confirm) {
                          console.log('用户点击确定');
                          // 用户点击确定后的逻辑处理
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
          axios.post(api.addLevel,left.data.floorList).then(res => {
            if(res.data.code==200){
          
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