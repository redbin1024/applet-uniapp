const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    customerId:'',
    listNumber:[],
    itemWidth: 0,
    windowWidth: 0,
    tabIndex: 0,
    sliderLeft: 0,
    sliderOffset: 0,
    sliderOffsets: [],
    startTime:'',
    endTime:'',
    tabIndexs:0,
    tabList:['全部','今日','本月'],
    tabs: [],
    pageSize:10,
    pageNum:1,
    types:'',
    listData:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    if (options.startTime && options.endTime) {
      this.setData({
        startTime: options.startTime,
        endTime: options.endTime
      })
    }
    this.getList()
    this.followedLogsNumber()
    let that = this;
    // 计算
    wx.getSystemInfo({
      success: function(res) {
        // 每个item应占的宽度向上取整，限tab栏不会滑动的情况。
        let windowWidth = res.windowWidth;
        let itemWidth = Math.ceil(windowWidth / that.data.tabs.length);
        // 初始化每个项目的偏移量，存入数组
        let tempArr = [];
        for (let i in that.data.tabs) {
          tempArr.push(itemWidth * i);
        }

        // 32是两个字体（16px）的宽度。tab中字数不同的话需要调整...
        that.setData({
          sliderLeft: (res.windowWidth / that.data.tabs.length - 32) / 2,
          sliderOffsets: tempArr,
          sliderOffset: 0,
          itemWidth: itemWidth,
          windowWidth: windowWidth
        });
      }
    });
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
   // 处理点击tab
   onTabClick(e) {
    let index=e.currentTarget.dataset.index
    let customerId=e.currentTarget.dataset.id
    this.setData({
      tabIndex: index,
      customerId:customerId,
      pageNum:1,
      listData:[]
    })
    this.getList()
  },

  // 处理swiper改变
  swiperChange(e) {
    this.setData({
      sliderOffset: this.data.sliderOffsets[e.detail.current],
      tabIndex: e.detail.current,
    })
  },

  //  处理手动滑动swiper-item.可以进一步对滚动条进行动画优化，但并不推荐。需要的话将注释放开即可
  swiperTran(e){
    console.log("滑动tab中...")
  },

  // 滑动动画完毕后执行的方法(不管滑动是否完成切换)
  animationfinish(e){
    console.log("动画执行完毕触发animationfinish")
  },
  tab(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndexs:index
    })
  },
  bindDateChange(e){
    let value=e.detail.value
    this.setData({
      startTime:value
    })
    if(this.data.startTime&&this.data.endTime){
      this.setData({
        pageNum:1,
        listData:[]
      })
      this.getList()
    }
  },
  bindDateChange1(e){
    let value=e.detail.value
    this.setData({
      endTime:value
    })
    if(this.data.startTime&&this.data.endTime){
      this.setData({
        pageNum:1,
        listData:[]
      })
      this.getList()
    }
  },
  getList(){//列表
    let left=this
    let data={
      pageSize:left.data.pageSize,
      pageNum:left.data.pageNum,
    }
    if(left.data.startTime&&left.data.endTime){
      data.startTime=left.data.startTime
      data.endTime=left.data.endTime
    }
    if (left.data.customerId) {
      data.followId=left.data.customerId
    }
    axios.get(api.followedLogs,data).then(res => {
      if(res.data.code==200){
        let data=res.data.rows
        let types =data.length == 10 ? 1 : 2;
        let dtnow;
        if (left.data.pageNum == 1) {
        dtnow = []
        } else {
        dtnow = left.data.listData
        }
         data.forEach(item => {
           item.check=false
         });
            left.setData({
              listData:dtnow.concat(data),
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
  followedLogsNumber(){//列表
    let left=this
    axios.get(api.followedLogsNumber).then(res => {
      if(res.data.code==200){
        let data=res.data.data
        let sum=0
        let list=[
          {
            name: "全部",
            upNumber: '',
            userId: ""
          }
        ]
        data.forEach(item=>{
          sum += item.upNumber;
          list.push(item)
        })
        list[0].upNumber=sum
            left.setData({
              tabs:list,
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
  remark(e){
    const customerId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/clientDetails/clientDetails?customerId='+customerId,
    })
  }
})