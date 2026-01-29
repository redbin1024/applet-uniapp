// sub-pages/boss-terminal-sub/bossTerminal/list/list.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    keyword:'',
    followerId:'',
    followerName:'负责人',
    userList:[],
    isAsc:'',
    intentLeve:'',
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    array: ['时间降序','时间升序'],
    index:0,
    bgColor:'',
    currentIndex:1,
    tabList:[
      {
        name:'全部'
      },
      {
        name:'高意向'
      },
      {
        name:'中意向'
      },
      {
        name:'低意向'
      }
    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getList()
    this.userPage()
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
      this.getList()
      }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:''
      })
    }
  },
  search(){//搜索
    this.getList()
  },
        //用户点击tab时调用
        titleClick: function (e) {
          let index= e.currentTarget.dataset.index
          let name= e.currentTarget.dataset.name
            this.setData({
              //拿到当前索引并动态改变
              currentIndex:index,
              intentLeve:name
            })
            this.getList()
        },
        bindPickerChange: function(e) {
          this.setData({
            index: e.detail.value
          })
          this.getList()
        },
        bindUser(e){
            let value=e.detail.value
            this.setData({
              followerId:this.data.userList[value].userId,
              followerName:this.data.userList[value].nickname
            })
            this.getList()
        },
        details(e){
          let customerId=e.currentTarget.dataset.id
          wx.navigateTo({
            url: '/sub-pages/boss-terminal-sub/bossTerminal/listDetails/listDetails?customerId='+customerId,
          })
        },
        getList(){
          wx.showLoading({
            title: '加载中',
            })
          let left=this
          let data={
            pageSize:left.data.pageSize,
            pageNum:left.data.pageNum
          }
          if(left.data.intentLeve){
            data.intentLeve=left.data.intentLeve
          }
          if(left.data.index){
            data.orderByType=left.data.index+1
          }
          if(left.data.followerId){
            data.followerId=left.data.followerId
          }
          if(left.data.keyword){
            data.keyword=left.data.keyword
          }
          axios.get(api.allPage,data).then(res => {
            if(res.data.code==200){
              let data=res.data.rows
              let types =data.length == 10 ? 1 : 2;
              let dtnow;
              if (left.data.pageNum == 1) {
              dtnow = []
              } else {
              dtnow = left.data.myPageList
              }
               data.forEach(item => {
                 item.check=false
               });
                  left.setData({
                    myPageList:dtnow.concat(data),
              types:types
                  })
                  wx.hideLoading()
                }else{
                  wx.showToast({
                    title:  res.data.msg,
                    icon: 'none',
                    duration: 2000//持续的时间
                  })
                }
          })
        },
        bindinput(e){
          let value=e.detail.value
          console.log(value);
          this.setData({
            keyword:value
          })
        },
        userPage(){
          //分页查询销售员列表
          wx.showLoading({
            title: '加载中',
            })
          let left=this
          axios.get(api.userPage).then(res => {
            if(res.data.code==200){
              let data=res.data.rows
              data.unshift({
                nickname:'全部',
                userId:''
              });
              left.setData({
                userList:data
              })
                  wx.hideLoading()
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