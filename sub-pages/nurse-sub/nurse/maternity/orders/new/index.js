const request = require('../../../../../../utils/request.js').default;
const api = require('../../../../../../config/api.js');
const {
  getPageMeta,
  keepRawId,
  mapMobileNannyItem,
  mapNannyPackageItem,
  mergePageRows
} = require('../../shared.js');

Page({
  data: {
    nurses: [],
    filteredNurses: [],
    packages: [],

    selectedNurse: null,
    selectedPackage: null,

    startDate: '',
    endDate: '',
    amount: '',
    nurseSearch: '',

    showNurseModal: false,
    showPackageModal: false,

    tempNurseId: '',
    tempPackageId: '',
    nursePageNum: 1,
    nursePageSize: 10,
    nurseHasMore: true,
    nurseLoading: false,
    nurseLoadingMore: false
  },

  onLoad() {
    this.loadFormOptions();
  },

  loadFormOptions() {
    wx.showLoading({ title: '加载选项中' });
    Promise.all([
      this.loadNurses(true),
      this.loadPackages()
    ]).finally(() => {
      wx.hideLoading();
    });
  },

  loadNurses(reset) {
    if (this.data.nurseLoading || (!reset && !this.data.nurseHasMore)) {
      return Promise.resolve();
    }

    const pageNum = reset ? 1 : this.data.nursePageNum;
    const { nursePageSize } = this.data;
    this.setData({
      nurseLoading: true,
      nurseLoadingMore: !reset
    });

    return request.get(api.mobileNannyPage, { pageNum, pageSize: nursePageSize }).then(res => {
      const payload = res.data || {};
      if (payload.code === 200 || payload.code === 0) {
        const pageMeta = getPageMeta(payload);
        const incomingRows = pageMeta.rows
          .map(mapMobileNannyItem)
          .filter(item => item.status === 'online');
        const nurses = reset
          ? incomingRows
          : mergePageRows(this.data.nurses, incomingRows, 'id');
        this.setData({
          nurses,
          nursePageNum: pageNum + 1,
          nurseHasMore: pageMeta.hasMore(nursePageSize, pageNum)
        }, () => {
          this.filterNurses();
        });
      }
    }).catch(err => {
      console.error('获取月嫂列表失败:', err);
      wx.showToast({ title: '获取月嫂列表失败', icon: 'none' });
    }).finally(() => {
      this.setData({
        nurseLoading: false,
        nurseLoadingMore: false
      });
    });
  },

  loadPackages() {
    return request.get(api.mobileNannyPackages).then(res => {
      const payload = res.data || {};
      if (payload.code === 200 || payload.code === 0) {
        const packages = (payload.data || [])
          .map(mapNannyPackageItem)
          .filter(item => item.status === 'active')
          .sort((a, b) => a.sort - b.sort);
        this.setData({ packages });
      }
    }).catch(err => {
      console.error('获取套餐列表失败:', err);
      wx.showToast({ title: '获取套餐列表失败', icon: 'none' });
    });
  },

  // 遮罩层防穿透
  preventTouch() {},
  preventBubble() {},

  // 月嫂弹窗
  openNurseModal() {
    this.setData({
      showNurseModal: true,
      tempNurseId: this.data.selectedNurse ? this.data.selectedNurse.id : '',
      nurseSearch: '',
      filteredNurses: this.data.nurses
    });
  },

  closeNurseModal() {
    this.setData({
      showNurseModal: false
    });
  },

  onNurseSearchChange(e) {
    const searchVal = e.detail;
    this.setData({
      nurseSearch: searchVal
    }, () => this.filterNurses());
  },

  onNurseSearchClear() {
    this.setData({
      nurseSearch: ''
    }, () => this.filterNurses());
  },

  filterNurses() {
    const keyword = (this.data.nurseSearch || '').trim();
    const filteredNurses = this.data.nurses.filter(item => {
      return !keyword
        || item.name.indexOf(keyword) !== -1
        || (item.phone && item.phone.indexOf(keyword) !== -1);
    });
    this.setData({ filteredNurses });
  },

  selectNurse(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({
      tempNurseId: id
    });
  },

  confirmNurseSelection() {
    if (!this.data.tempNurseId) {
      wx.showToast({ title: '请选择月嫂', icon: 'none' });
      return;
    }
    const nurse = this.data.nurses.find(n => n.id === this.data.tempNurseId);
    this.setData({
      selectedNurse: nurse,
      showNurseModal: false
    });
  },

  // 套餐弹窗
  openPackageModal() {
    this.setData({
      showPackageModal: true,
      tempPackageId: this.data.selectedPackage ? this.data.selectedPackage.id : ''
    });
  },

  closePackageModal() {
    this.setData({
      showPackageModal: false
    });
  },

  selectPackage(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({
      tempPackageId: id
    });
  },

  confirmPackageSelection() {
    if (!this.data.tempPackageId) {
      wx.showToast({ title: '请选择套餐', icon: 'none' });
      return;
    }
    const pkg = this.data.packages.find(p => p.id === this.data.tempPackageId);
    this.setData({
      selectedPackage: pkg,
      amount: pkg ? String(pkg.price) : '',
      showPackageModal: false
    });
  },

  // 日期
  onStartDateChange(e) {
    this.setData({
      startDate: e.detail.value
    });
  },

  onEndDateChange(e) {
    this.setData({
      endDate: e.detail.value
    });
  },

  onNurseScrollToLower() {
    this.loadNurses(false);
  },

  // 提交订单
  onFormSubmit(e) {
    const val = e.detail.value;
    const customerName = val.customerName.trim();
    const customerPhone = val.customerPhone.trim();
    const address = val.address.trim();
    const amountStr = val.amount.trim();
    const remark = val.remark.trim();

    if (!customerName) {
      wx.showToast({ title: '请输入客户姓名', icon: 'none' });
      return;
    }
    if (!customerPhone) {
      wx.showToast({ title: '请输入联系电话', icon: 'none' });
      return;
    }
    if (!address) {
      wx.showToast({ title: '请输入上门地址', icon: 'none' });
      return;
    }
    if (!this.data.selectedNurse) {
      wx.showToast({ title: '请指派月嫂', icon: 'none' });
      return;
    }
    if (!this.data.selectedPackage) {
      wx.showToast({ title: '请选择套餐', icon: 'none' });
      return;
    }
    if (!this.data.startDate) {
      wx.showToast({ title: '请选择服务开始日期', icon: 'none' });
      return;
    }
    if (!this.data.endDate) {
      wx.showToast({ title: '请选择服务结束日期', icon: 'none' });
      return;
    }
    if (!amountStr) {
      wx.showToast({ title: '请输入订单金额', icon: 'none' });
      return;
    }

    const amount = Number(amountStr);
    if (isNaN(amount)) {
      wx.showToast({ title: '订单金额须为数字', icon: 'none' });
      return;
    }

    const backendVO = {
      customerName,
      customerTel: customerPhone,
      serviceAddress: address,
      nurseId: keepRawId(this.data.selectedNurse.id),
      nurseName: this.data.selectedNurse.name,
      packageId: keepRawId(this.data.selectedPackage.id),
      packageName: this.data.selectedPackage.name,
      serviceStartDate: this.data.startDate + 'T00:00:00Z',
      serviceEndDate: this.data.endDate + 'T00:00:00Z',
      totalAmount: amount,
      orderStatus: 'confirmed',
      source: 'admin',
      notes: remark || ''
    };

    wx.showLoading({ title: '提交中' });
    request.post(api.nannyOrderAdd, backendVO).then(res => {
      wx.hideLoading();
      if (res.data && (res.data.code === 200 || res.data.code === 0)) {
        wx.showToast({ title: '创建成功', icon: 'success' });
        setTimeout(() => wx.navigateBack(), 1500);
      } else {
        wx.showToast({ title: res.data.msg || '创建失败', icon: 'none' });
      }
    }).catch(err => {
      console.error('提交订单接口失败:', err);
      wx.hideLoading();
      wx.showToast({ title: '网络异常，提交失败', icon: 'none' });
    });
  }
});
