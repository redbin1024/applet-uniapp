// sub-pages/partumcare-sub/partumcare/ckend/servicereDetails/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
	listTab:['全部','客户餐单'],
	tabIndex:0,
	currentYear: 2025,
    currentMonth: 6,
	daysArray: [],
	myMenuData:'',
	tabIndex:0,
	forenoonList:['08:00-08:30','08:30-09:00','09:00-09:30','09:30-10:00','10:00-10:30','10:30-11:00','11:00-11:30','11:30-12:00'],
	afternoonList:['14:00-14:30','14:30-15:00','15:00-15:30','15:30-16:00','16:00-16:30','16:30-17:00','17:00-17:30','17:30-18:00'],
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
	this.generateCalendarData();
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
  tab(e){
	  let index = e.currentTarget.dataset.index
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
		const dateStr = `${today.getFullYear()}-${(today.getMonth()+1).toString().padStart(2,'0')}-${today.getDate().toString().padStart(2,'0')}`
		 this.setData({
			date:dateStr,
			'form.menuDate':dateStr
		 })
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
		const date = e.currentTarget.dataset.date
		const daysArray = this.data.daysArray.map((day, i) => ({
		  ...day,
		  isToday: i === index && day.isCurrentMonth
		}))
		this.setData({ daysArray,	date:date,
			'form.menuDate':date })
			if(this.data.tabIndex==0){
				this.getStandardMenu(date)
			}
			if(this.data.tabIndex==1){
				this.getRoomCustomer(date)
			}
	  },
})