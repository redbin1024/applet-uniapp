// packageA/pages/customerMenu/add/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
	listTab:['全部','客户餐单'],
	tabIndex:0,
	currentYear: 2025,
    currentMonth: 6,
    daysArray: []
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
	this.generateCalendarData();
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
  listTab(e){
	  let index=e.currentTarget.dataset.index
	  this.setData({
		tabIndex:index
	  })
  },
   // 生成日历数据
  generateCalendarData() {
    const { currentYear, currentMonth } = this.data;
    const days = [];
    const firstDay = new Date(currentYear, currentMonth - 1, 1);
    const lastDay = new Date(currentYear, currentMonth, 0);
    const startWeekDay = firstDay.getDay();
    const totalDays = lastDay.getDate();
    const today = new Date();

    // 添加上月残余日期
    const prevMonthDays = new Date(currentYear, currentMonth - 1, 0).getDate();
    for (let i = startWeekDay - 1; i >= 0; i--) {
      days.push(this.createDayData(
        prevMonthDays - i,
        false,
        currentYear,
        currentMonth - 1
      ));
    }

    // 添加本月日期
    for (let i = 1; i <= totalDays; i++) {
      days.push(this.createDayData(
        i,
        true,
        currentYear,
        currentMonth,
        currentYear === today.getFullYear() && 
        currentMonth === today.getMonth() + 1 && 
        i === today.getDate()
      ));
    }

    // 添加下月开头日期
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push(this.createDayData(
        i,
        false,
        currentYear,
        currentMonth + 1
      ));
    }

    this.setData({ daysArray: days });
  },

  // 创建单日数据对象
  createDayData(day, isCurrentMonth, year, month, isToday = false) {
    return {
      day,
      isCurrentMonth,
      isToday,
      fullDate: `${year}-${month}-${day}`,
      hasEvent: Math.random() > 0.7 // 模拟事件标记
    };
  },

  // 月份切换
  prevMonth() {
    let { currentYear, currentMonth } = this.data;
    if (currentMonth === 1) {
      currentYear--;
      currentMonth = 12;
    } else {
      currentMonth--;
    }
    this.setData({ currentYear, currentMonth }, this.generateCalendarData);
  },

  nextMonth() {
    let { currentYear, currentMonth } = this.data;
    if (currentMonth === 12) {
      currentYear++;
      currentMonth = 1;
    } else {
      currentMonth++;
    }
    this.setData({ currentYear, currentMonth }, this.generateCalendarData);
  },

  // 日期点击事件
  handleDayTap(e) {
	const index = e.currentTarget.dataset.index
    const daysArray = this.data.daysArray.map((day, i) => ({
      ...day,
      isToday: i === index && day.isCurrentMonth
    }))
    this.setData({ daysArray })
  },
  nextadd(){
	  wx.navigateTo({
		url: '/packageA/pages/customerMenu/save/index',
	  })
  }
})