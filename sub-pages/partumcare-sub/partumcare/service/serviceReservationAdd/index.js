// sub-pages/partumcare-sub/partumcare/service/serviceReservationAdd/index.js
const axios = require('../../../../../utils/request.js').default;
const api = require('../../../../../config/api.js');

// ─────────────────────────────────────────────
// 辅助：与 service/index.js 保持一致的日历生成逻辑
// ─────────────────────────────────────────────
function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function generateCalendarDays(currentYear, currentMonth, selectedDate) {
  const days = [];

  // 当月第一天是星期几（0=周日）
  const firstDay = new Date(currentYear, currentMonth - 1, 1);
  const startDayOfWeek = firstDay.getDay();

  // 当月总天数（与 service/index.js 完全相同的算法）
  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();

  // 补空格占位（前置空格）
  for (let i = 0; i < startDayOfWeek; i++) {
    days.push({ day: '', isCurrentMonth: false });
  }

  // 判断是否是当前实际月份
  const today = new Date();
  const todayStr = formatDate(today);
  const isCurrentMonthActual =
    today.getFullYear() === currentYear && (today.getMonth() + 1) === currentMonth;
  const todayDate = today.getDate();

  for (let i = 1; i <= daysInMonth; i++) {
    const dateString = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
    days.push({
      day: i,
      isCurrentMonth: true,
      isToday: isCurrentMonthActual && i === todayDate,
      isSelected: dateString === selectedDate,
      isPast: dateString < todayStr,  // 新增：标记过去日期（禁止选择）
      dateString,
    });
  }

  return days;
}

Page({
  data: {
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],

    // ── 日历 ──
    currentYear: 2025,
    currentMonth: 1,
    selectedDate: '',
    days: [],             // 与 service/index 保持相同的字段名和结构

    // ── 订单信息（从列表页传入）──
    orderId: '',
    customerName: '',
    customerTel: '',

    // ── 订单内的可选项目（从详情接口获取）──
    orderItems: [],
    selectedItemId: '',

    // ── 当前选中项目 ──
    projectId: '',
    projectName: '',

    // ── 产康师 ──
    staffList: [],
    selectedStaffId: '',
    currentStaff: {},

    // ── 时段 ──
    selectedPeriod: 'AM',

    submitting: false,
    loadingItems: false,
  },

  onLoad(options) {
    const now = new Date();
    const todayStr = formatDate(now);

    const decode = (val) => {
      try { return val ? decodeURIComponent(val) : ''; } catch { return val || ''; }
    };

    this.setData({
      currentYear: now.getFullYear(),
      currentMonth: now.getMonth() + 1,
      selectedDate: todayStr,
      orderId: decode(options.orderId),
      customerName: decode(options.customerName),
      customerTel: decode(options.customerTel),
    });

    this.generateCalendar();
    this._fetchStaffList(todayStr);

    if (this.data.orderId) {
      this._fetchOrderItems(this.data.orderId);
    }
  },

  // ─────────────────────────────────────────────
  // 日历（与 service/index.js 保持相同的方法名/结构）
  // ─────────────────────────────────────────────

  generateCalendar() {
    const { currentYear, currentMonth, selectedDate } = this.data;
    this.setData({
      days: generateCalendarDays(currentYear, currentMonth, selectedDate),
    });
  },

  prevMonth() {
    let { currentYear, currentMonth } = this.data;
    if (currentMonth === 1) { currentYear--; currentMonth = 12; }
    else { currentMonth--; }
    this.setData({ currentYear, currentMonth });
    this.generateCalendar();
  },

  nextMonth() {
    let { currentYear, currentMonth } = this.data;
    if (currentMonth === 12) { currentYear++; currentMonth = 1; }
    else { currentMonth++; }
    this.setData({ currentYear, currentMonth });
    this.generateCalendar();
  },

  /** 点击日期（与 service/index 保持相同的参数结构：data-date="{{item}}"）*/
  onDateClick(e) {
    const { date } = e.currentTarget.dataset;
    // 不可选：非当月、空格、过去日期
    if (!date || !date.isCurrentMonth || date.isPast) return;

    this.setData({ selectedDate: date.dateString });
    this.generateCalendar();
    this._fetchStaffList(date.dateString);
  },

  // ─────────────────────────────────────────────
  // 订单项目（从详情接口获取）
  // ─────────────────────────────────────────────

  async _fetchOrderItems(orderId) {
    this.setData({ loadingItems: true });
    try {
      const res = await axios.get(api.getOrderDetailck, { id: orderId });
      if (res.data.code === 200) {
        const detail = res.data.data || {};
        const items = detail.items || [];
        const first = items[0] || {};
        this.setData({
          orderItems: items,
          selectedItemId: first.id || '',
          projectId: first.projectId || '',
          projectName: first.projectName || '',
          loadingItems: false,
        });
      } else {
        wx.showToast({ title: res.data.msg || '获取订单项目失败', icon: 'none' });
        this.setData({ loadingItems: false });
      }
    } catch (err) {
      console.error('[serviceReservationAdd] 获取订单详情失败', err);
      this.setData({ loadingItems: false });
    }
  },

  onSelectItem(e) {
    const item = e.currentTarget.dataset.item;
    this.setData({
      selectedItemId: item.id,
      projectId: item.projectId,
      projectName: item.projectName,
    });
  },

  // ─────────────────────────────────────────────
  // 产康师
  // ─────────────────────────────────────────────

  async _fetchStaffList(date) {
    try {
      const res = await axios.get(api.availableTherapists, { appointmentDate: date });
      if (res.data.code === 200) {
        const seen = new Set();
        const list = (res.data.data || []).filter(s => {
          if (seen.has(s.therapistId)) return false;
          seen.add(s.therapistId);
          return true;
        });
        let { selectedStaffId } = this.data;
        if (!list.find(s => s.therapistId === selectedStaffId)) {
          selectedStaffId = list.length ? list[0].therapistId : '';
        }
        const currentStaff = list.find(s => s.therapistId === selectedStaffId) || {};
        this.setData({ staffList: list, selectedStaffId, currentStaff });
      }
    } catch (err) {
      console.error('[serviceReservationAdd] 获取产康师失败', err);
    }
  },

  onSelectStaff(e) {
    const id = e.currentTarget.dataset.id;
    const currentStaff = this.data.staffList.find(s => s.therapistId === id) || {};
    this.setData({ selectedStaffId: id, currentStaff });
  },

  // ─────────────────────────────────────────────
  // 时段
  // ─────────────────────────────────────────────

  onSelectPeriod(e) {
    this.setData({ selectedPeriod: e.currentTarget.dataset.period });
  },

  // ─────────────────────────────────────────────
  // 提交预约
  // ─────────────────────────────────────────────

  async onSubmit() {
    if (this.data.submitting) return;

    const {
      projectId, projectName, selectedStaffId, selectedPeriod,
      selectedDate, staffList, customerName, customerTel,
      orderId, selectedItemId,
    } = this.data;

    if (!projectId)       return wx.showToast({ title: '请选择预约项目', icon: 'none' });
    if (!selectedStaffId) return wx.showToast({ title: '请选择产康师', icon: 'none' });
    if (!selectedPeriod)  return wx.showToast({ title: '请选择服务时段', icon: 'none' });

    const selectedStaff = staffList.find(s => s.therapistId === selectedStaffId);

    // 日期格式化（与 service/index.js 风格一致，无需 dayjs）
    const params = {
      customerName,
      customerTel,
      orderId,
      orderItemId: selectedItemId,
      projectId,
      projectName,
      therapistId: selectedStaffId,
      therapistName: selectedStaff?.therapistName || '',
      appointmentDate: `${selectedDate} 00:00:00`,
      timeSlot: selectedPeriod === 'AM' ? 'MORNING' : 'AFTERNOON',
    };

    this.setData({ submitting: true });
    try {
      const res = await axios.post(api.CKcreate, params);
      if (res.data.code === 200) {
        wx.showToast({ title: '预约成功', icon: 'success', duration: 1500 });
        setTimeout(() => wx.navigateBack({ delta: 1 }), 1000);
      } else {
        wx.showToast({ title: res.data.msg || '预约失败', icon: 'none' });
      }
    } catch {
      wx.showToast({ title: '网络异常，请稍后重试', icon: 'none' });
    } finally {
      this.setData({ submitting: false });
    }
  },
});
