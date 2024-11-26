// components/roomCS/cs.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    calendarWeek: ["一", "二", "三", "四", "五", "六", "日"],
    currentTime: "",
    nowYear: "",
    nowMonth: "",
    swiperHeight:"",
    calendarPageIndex: 1,
    searchMonthList:[],
    calendarAllList:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      currentTime: `${new Date().getFullYear()}/${new Date().getMonth() + 1}/${new Date().getDate()}`,
      nowYear: new Date().getFullYear(),
      nowMonth: new Date().getMonth() + 1 >9 ? new Date().getMonth() + 1 : '0' + (new Date().getMonth() + 1)
    })
    this.getMonthDate()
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
  getMonthDate() {
    this.getShowMonthList()
  },
  getShowMonthList() {
    const timeArr = this.data.currentTime.split("/")
    let searchMonthList = [`${timeArr[0]}-${timeArr[1]}`]
    if (Number(timeArr[1]) > 1 && Number(timeArr[1]) < 12) {
      const preMonth = Number(timeArr[1]) - 1 < 10 ? `0${Number(timeArr[1]) - 1}` : Number(timeArr[1]) - 1
      const nextMonth = Number(timeArr[1]) + 1 < 10 ? `0${Number(timeArr[1]) + 1}` : Number(timeArr[1]) + 1
      searchMonthList = [`${timeArr[0]}-${preMonth}`, searchMonthList[0], `${timeArr[0]}-${nextMonth}`]
    } 
    else if (Number(timeArr[1]) == 1) {
      const preYear = Number(timeArr[0]) - 1
      searchMonthList = [`${preYear}-12`, searchMonthList[0], `${timeArr[0]}-02`]
    } 
    else if (Number(timeArr[1]) == 12) {
      const nextYear = Number(timeArr[0]) + 1
      searchMonthList = [`${timeArr[0]}-11`, searchMonthList[0], `${nextYear}-01`]
    }
    this.setData({
      searchMonthList:searchMonthList
    })
    searchMonthList.forEach(item=>{
      console.log(item);
      let date=item.split("-")
      this.checkinStatus(date[0],date[1])
    })
    return searchMonthList
  },
  prevMonth(){
    const index = this.data.calendarPageIndex
    let pre = index == 0 ? 2 : index - 1
    this.setData({
      calendarPageIndex: pre
    })
    let year = new Date(this.data.currentTime).getFullYear()
    let month =  new Date(this.data.currentTime).getMonth() - 1
    if (month < 0) {
      month = 11
      year--
    }
    this.initDate(new Date(year, month, 1))
    this.getMonthDate()
  },
  nextMonth(){
    const index = this.data.calendarPageIndex
    let next = index == 2 ? 0: index + 1
    this.setData({
      calendarPageIndex: next
    })
    let year = new Date(this.data.currentTime).getFullYear()
    let month = new Date(this.data.currentTime).getMonth() + 1
    if (month > 11) {
      month = 0
      year++
    }
    this.initDate(new Date(year,month,1))
    this.getMonthDate()
  },
  initDate(date = new Date()) {
    const year = date.getFullYear()
    const month = date.getMonth() <9 ? "0" + (date.getMonth() + 1) : date.getMonth() + 1
    const day = date.getDate() < 10 ? "0" + date.getDate() : date.getDate()
    const currentDate = year + "/" + month + "/" +  day
    this.setData({
      currentTime: currentDate,
      nowYear: year,
      nowMonth: month
    })
    
  },
  changeSwiper(e){
    let index =  this.data.calendarPageIndex
    const diff = e.detail.current - index
    
    if(diff == 1 || diff == -2){// 向右边滑动，显示swiper左边内容
      this.nextMonth()
    }else if(diff == -1 || diff ==2){// 向左边滑动 显示swiper右边内容
      this.prevMonth()
    }
    
  },
  transitionStop(e){
    this.setData({
      calendarPageIndex: e.detail.current
    })
  },
  checkinStatus(nowYear,nowMonth){
    let left=this
    let calendarAllList=left.data.calendarAllList
    let data={
    year:nowYear,
    month:nowMonth
    }
   axios.get(api.checkinStatus,data).then(res => {
     if(res.data.code==200){
       let listData=res.data.data
       listData.forEach(item => {
         item.checkOutDates=item.checkOutDate?item.checkOutDate.slice(5):''
         item.reservationStarts=item.reservationStart?item.reservationStart.slice(5):''
         item.reservationEnds=item.reservationEnd?item.reservationEnd.slice(5):''
       });
      calendarAllList.push({list:listData})
    let allList = []
    const index = this.data.calendarPageIndex
    if(index == 1){
      allList = [calendarAllList[0],calendarAllList[1],calendarAllList[2]]
    }else if(index == 2){
      allList = [calendarAllList[2],calendarAllList[0],calendarAllList[1]]
    }else if(index == 0){
      allList = [calendarAllList[1],calendarAllList[2],calendarAllList[0]]
    }
    console.log(allList);
    this.setData({
      calendarAllList: allList
    })
     }else{
       wx.showToast({
         title: res.data.msg,
         icon: 'none',
         duration: 2000//持续的时间
       })
     } 
  })
   },
})