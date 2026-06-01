const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');

Page({
  data: {
    statusBarHeight: 20,
    overviewData: {
      totalStockValue: '0.00',
      materialTypeCount: 0,
      lowStockCount: 0,
      monthOutAmount: '0.00',
      monthInAmount: '0.00'
    },
    materialList: [],
    categories: [],
    selectedCategory: '', // 空字符串表示全部，'low'表示低于安全库存，其它表示具体分类
    searchKeyword: '',
    
    pageNum: 1,
    pageSize: 10,
    hasMore: true,
    loading: false,
    refreshing: false
  },

  onLoad() {
    const sysInfo = wx.getSystemInfoSync();
    this.setData({
      statusBarHeight: sysInfo.statusBarHeight
    });
  },

  onShow() {
    this.fetchOverview();
    this.fetchMaterialList(true);
  },

  /** 获取总览看板数据 */
  fetchOverview() {
    axios.get(api.materialStatsOverview).then(res => {
      if (res.data.code === 200) {
        const data = res.data.data || {};
        this.setData({
          overviewData: {
            totalStockValue: this.formatMoney(data.totalStockValue),
            materialTypeCount: data.materialTypeCount || 0,
            lowStockCount: data.lowStockCount || 0,
            monthOutAmount: this.formatMoney(data.monthOutAmount),
            monthInAmount: this.formatMoney(data.monthInAmount)
          }
        });
      }
    }).catch(err => {
      console.error('[MaterialIndex] 获取看板失败:', err);
    });
  },

  /** 获取物料档案与库存列表 */
  fetchMaterialList(isRefresh = false) {
    if (this.data.loading) return;
    
    const pageNum = isRefresh ? 1 : this.data.pageNum;
    this.setData({ loading: true });

    const params = {
      pageNum: pageNum,
      pageSize: this.data.pageSize
    };

    if (this.data.searchKeyword) {
      // 支持编码或名称搜索
      if (/^[a-zA-Z0-9]+$/.test(this.data.searchKeyword)) {
        params.materialCode = this.data.searchKeyword;
      } else {
        params.materialName = this.data.searchKeyword;
      }
    }

    if (this.data.selectedCategory === 'low') {
      params.lowStock = true;
    } else if (this.data.selectedCategory) {
      params.category = this.data.selectedCategory;
    }

    axios.get(api.materialList, params).then(res => {
      this.setData({ loading: false, refreshing: false });
      if (res.data.code === 200) {
        const rows = res.data.rows || [];
        const total = res.data.total || 0;
        
        let newList = isRefresh ? rows : this.data.materialList.concat(rows);
        const hasMore = newList.length < total;

        // 格式化列表中物料的单价
        newList = newList.map(item => ({
          ...item,
          costPrice: parseFloat(item.costPrice || 0).toFixed(2)
        }));

        this.setData({
          materialList: newList,
          pageNum: pageNum + 1,
          hasMore: hasMore
        });

        // 提取全部分类（仅在刷新或首次加载且没有分类数据时执行一次）
        if (isRefresh && this.data.categories.length === 0) {
          this.extractCategories(params.lowStock ? '' : params.category);
        }
      } else {
        wx.showToast({ title: res.data.msg || '获取列表失败', icon: 'none' });
      }
    }).catch(err => {
      this.setData({ loading: false, refreshing: false });
      console.error('[MaterialIndex] 获取物料列表失败:', err);
      wx.showToast({ title: '网络异常，请重试', icon: 'none' });
    });
  },

  /** 提取所有的物料分类供Tab筛选 */
  extractCategories(currentCategory) {
    // 调一次大查询，或者根据已返回的数据提取。由于分页接口，大查询最稳妥。
    // 这里我们请求一页大容量数据，仅用作提取分类
    axios.get(api.materialList, { pageNum: 1, pageSize: 1000 }).then(res => {
      if (res.data.code === 200) {
        const rows = res.data.rows || [];
        const cats = [];
        rows.forEach(item => {
          if (item.category && !cats.includes(item.category)) {
            cats.push(item.category);
          }
        });
        this.setData({ categories: cats });
      }
    });
  },

  /** 搜索输入事件 */
  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value });
  },

  /** 确认搜索 */
  onSearchConfirm() {
    this.fetchMaterialList(true);
  },

  /** 清空搜索 */
  onClearSearch() {
    this.setData({ searchKeyword: '' }, () => {
      this.fetchMaterialList(true);
    });
  },

  /** Tab 类别切换 */
  onTabChange(e) {
    const category = e.currentTarget.dataset.category;
    if (this.data.selectedCategory === category) return;
    this.setData({
      selectedCategory: category
    }, () => {
      this.fetchMaterialList(true);
    });
  },

  /** 下拉刷新 */
  onPullDownRefresh() {
    this.setData({ refreshing: true });
    this.fetchOverview();
    this.fetchMaterialList(true);
  },

  /** 上拉触底加载 */
  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.fetchMaterialList(false);
    }
  },

  /** 格式化金额 */
  formatMoney(num) {
    if (num === null || num === undefined) return '0.00';
    return parseFloat(num).toFixed(2);
  },

  /** 路由跳转 */
  goLowStockList() {
    wx.navigateTo({
      url: '../lowStock/index'
    });
  },

  goRecordList() {
    wx.navigateTo({
      url: '../record/index'
    });
  },

  goStockOut() {
    wx.navigateTo({
      url: '../stockOut/index'
    });
  },

  goMaterialDetail(e) {
    const id = e.currentTarget.dataset.id;
    // 预留查看详情弹窗/或展示详情提示
    const material = this.data.materialList.find(item => item.materialId === id);
    if (!material) return;
    
    wx.showModal({
      title: material.materialName,
      content: `物料编码: ${material.materialCode}\n分类: ${material.category || '--'}\n规格: ${material.spec || '--'}\n品牌: ${material.brand || '--'}\n安全库存: ${material.safetyStock || 0} ${material.unit}\n当前库存: ${material.quantity} ${material.unit}\n成本单价: ¥${material.costPrice}`,
      showCancel: false,
      confirmText: '关闭',
      confirmColor: '#10b981'
    });
  }
});
