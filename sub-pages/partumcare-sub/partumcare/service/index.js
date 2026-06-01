const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');

Page({
  data: {
    currentYear: 2025,
    currentMonth: 6,
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    days: [],
    selectedDate: '',
    serviceList: []
  },

  onLoad() {
    const now = new Date();
    this.setData({
      currentYear: now.getFullYear(),
      currentMonth: now.getMonth() + 1,
      selectedDate: this.formatDate(now)
    });
    this.generateCalendar();
    this.fetchServiceList(this.data.selectedDate);
  },

  fetchServiceList(date) {
    axios.get(api.CKtodaylist, { appointmentDate: date }).then(res => {
      if (res.data.code === 200) {
        this.setData({
          serviceList: res.data.rows || res.data.data || []
        });
      } else {
        wx.showToast({
          title: res.data.msg || '获取列表失败',
          icon: 'none'
        });
      }
    });
  },

  generateCalendar() {
    const { currentYear, currentMonth } = this.data;
    const days = [];
    
    // First day of the month
    const firstDay = new Date(currentYear, currentMonth - 1, 1);
    const startDayOfWeek = firstDay.getDay(); // 0 (Sun) - 6 (Sat)
    
    // Days in current month
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
    
    // Previous month filler (empty objects or previous dates)
    // Design reference shows empty space, so we use placeholders or visibility:hidden logic
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push({ day: '', isCurrentMonth: false });
    }
    
    const today = new Date();
    const isCurrentMonthActual = today.getFullYear() === currentYear && (today.getMonth() + 1) === currentMonth;
    const todayDate = today.getDate();

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const dateString = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      days.push({
        day: i,
        isCurrentMonth: true,
        isToday: isCurrentMonthActual && i === todayDate,
        isSelected: dateString === this.data.selectedDate,
        dateString: dateString
      });
    }
    
    this.setData({ days });
  },

  prevMonth() {
    let { currentYear, currentMonth } = this.data;
    if (currentMonth === 1) {
      currentYear--;
      currentMonth = 12;
    } else {
      currentMonth--;
    }
    this.setData({ currentYear, currentMonth });
    this.generateCalendar();
  },

  nextMonth() {
    let { currentYear, currentMonth } = this.data;
    if (currentMonth === 12) {
      currentYear++;
      currentMonth = 1;
    } else {
      currentMonth++;
    }
    this.setData({ currentYear, currentMonth });
    this.generateCalendar();
  },

  onDateClick(e) {
    const { date } = e.currentTarget.dataset;
    if (!date || !date.isCurrentMonth) return;
    
    this.setData({ selectedDate: date.dateString });
    this.generateCalendar(); // Re-render to update selection style
    
    // Here you would typically fetch data for the selected date
    this.fetchServiceList(date.dateString);
  },

  onFinishService(e) {
    const { id } = e.currentTarget.dataset;
    wx.showModal({
      title: '提示',
      content: '确认完成该服务吗？',
      success: (res) => {
        if (res.confirm) {
          axios.get(api.completeService, { id }).then(res => {
            if (res.data.code === 200) {
              wx.showToast({
                title: '操作成功',
                icon: 'success'
              });
              // Update local list state
              // const updatedList = this.data.serviceList.filter(item => item.id !== id);
              // this.setData({ serviceList: updatedList });
              this.fetchServiceList(this.data.selectedDate);
            } else {
              wx.showToast({
                title: res.data.msg || '操作失败',
                icon: 'none'
              });
            }
          });
        }
      }
    });
  },

  formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  /** 新增预约：跳转到客户服务预约列表页 */
  onAddAppointment() {
    wx.navigateTo({
      url: '/sub-pages/partumcare-sub/partumcare/service/serviceReservation/index',
    });
  },
});