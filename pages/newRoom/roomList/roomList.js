// pages/newRoom/roomList/roomList.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tabIndex:-1,
    floorList:[
      {
        name:'1楼'
      },
      {
        name:'2楼'
      },
      {
        name:'2楼'
      },
    ],
    showIndex:1,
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
         //用户点击tab时调用
         titleClick: function (e) {
          let index= e.currentTarget.dataset.index
            this.setData({
              //拿到当前索引并动态改变
              currentIndex:index,
            })
            this.getList()
        },
        getList(){
          let left=this
          let data={
            pageSize:left.data.pageSize,
            pageNum:left.data.pageNum,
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
        }
})