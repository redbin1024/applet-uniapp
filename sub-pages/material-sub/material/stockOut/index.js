const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');

Page({
  data: {
    statusBarHeight: 20,
    consumeType: 1, // 1=房间消耗, 2=会所消耗
    roomList: [],
    roomIndex: -1,
    selectedRoom: null,

    showRoomPicker: false,
    tempSelectedRoom: null,

    selectedItems: [], // 出库物料明细 { materialId, materialName, spec, unit, quantity, outQty, remark }
    globalRemark: '',

    showMaterialPicker: false,
    pickerSearchKeyword: '',
    allMaterials: [], // 缓存全量可选择的物料 [ { materialId, materialName, spec, unit, quantity, checked } ]
    pickerMaterials: [], // 用于抽屉中搜索过滤和选取的列表
    tempSelectedCount: 0,

    totalQty: 0,
    canSubmit: false,
    submitLoading: false
  },

  onLoad() {
    const sysInfo = wx.getSystemInfoSync();
    this.setData({
      statusBarHeight: sysInfo.statusBarHeight
    });
    this.fetchRoomList();
    this.fetchAllMaterials();
  },

  /** 拉取全量房间列表供Picker使用 */
  fetchRoomList() {
    // 微信小程序使用 /mp/room/list 作为选择源，如果是业务管理系统也可以尝试拉取 roomMplist
    axios.get(api.roomList).then(res => {
      if (res.data.code === 200) {
        this.setData({ roomList: res.data.data || [] });
      }
    }).catch(err => {
      console.error('[MaterialStockOut] 获取房间列表失败:', err);
    });
  },

  /** 预先加载全量启用状态下的物料库，用于抽屉选择 */
  fetchAllMaterials() {
    const params = {
      pageNum: 1,
      pageSize: 1000,
      status: 1 // 仅获取启用状态的物料
    };
    axios.get(api.materialList, params).then(res => {
      if (res.data.code === 200) {
        const rows = res.data.rows || [];
        this.setData({
          allMaterials: rows.map(item => ({
            materialId: item.materialId,
            materialCode: item.materialCode,
            materialName: item.materialName,
            spec: item.spec,
            unit: item.unit,
            quantity: item.quantity || 0,
            checked: false
          }))
        });
      }
    }).catch(err => {
      console.error('[MaterialStockOut] 加载物料库失败:', err);
    });
  },

  /** 切换消耗类型 */
  onConsumeTypeChange(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      consumeType: type
    }, () => {
      this.checkSubmitStatus();
    });
  },

  openRoomPicker() {
    this.setData({ showRoomPicker: true, tempSelectedRoom: this.data.selectedRoom });
  },

  closeRoomPicker() {
    this.setData({ showRoomPicker: false });
  },

  onRoomSelectInDrawer(e) {
    this.setData({ tempSelectedRoom: e.currentTarget.dataset.room });
  },

  confirmRoomSelect() {
    if (!this.data.tempSelectedRoom) {
      wx.showToast({ title: '请先选择一个房间', icon: 'none' });
      return;
    }
    const room = this.data.tempSelectedRoom;
    const index = this.data.roomList.findIndex(r => r.roomId === room.roomId);
    this.setData({
      roomIndex: index,
      selectedRoom: room,
      showRoomPicker: false
    }, () => {
      this.checkSubmitStatus();
    });
  },

  /** 开启物料选择抽屉 */
  openMaterialPicker() {
    // 根据当前 selectedItems 同步 checked 状态
    const selectedIds = this.data.selectedItems.map(item => item.materialId);
    const syncedAll = this.data.allMaterials.map(item => ({
      ...item,
      checked: selectedIds.includes(item.materialId)
    }));

    this.setData({
      allMaterials: syncedAll,
      pickerMaterials: syncedAll,
      pickerSearchKeyword: '',
      showMaterialPicker: true,
      tempSelectedCount: selectedIds.length
    });
  },

  /** 关闭物料选择抽屉 */
  closeMaterialPicker() {
    this.setData({ showMaterialPicker: false });
  },

  /** 阻止事件冒泡 */
  stopBubble() {},

  /** 抽屉内搜索输入 */
  onPickerSearchInput(e) {
    const keyword = e.detail.value;
    this.setData({ pickerSearchKeyword: keyword });
    this.filterPickerMaterials(keyword);
  },

  /** 过滤抽屉列表 */
  filterPickerMaterials(keyword) {
    if (!keyword) {
      this.setData({ pickerMaterials: this.data.allMaterials });
      return;
    }
    const filtered = this.data.allMaterials.filter(item => {
      return (item.materialName && item.materialName.includes(keyword)) || 
             (item.materialCode && item.materialCode.includes(keyword));
    });
    this.setData({ pickerMaterials: filtered });
  },

  /** 选中/取消选中某个物料 */
  toggleMaterialSelect(e) {
    const id = e.currentTarget.dataset.id;
    const all = this.data.allMaterials.map(item => {
      if (item.materialId === id) {
        if (item.quantity <= 0) {
          wx.showToast({ title: '该物料当前无库存，无法出库', icon: 'none' });
          return item;
        }
        return { ...item, checked: !item.checked };
      }
      return item;
    });

    const selectedCount = all.filter(item => item.checked).length;
    this.setData({
      allMaterials: all,
      tempSelectedCount: selectedCount
    }, () => {
      this.filterPickerMaterials(this.data.pickerSearchKeyword);
    });
  },

  /** 确定物料选择，导入到主页面明细列表 */
  confirmMaterialSelect() {
    const checkedItems = this.data.allMaterials.filter(item => item.checked);
    
    // 合并：保留已有物料的 outQty 和 remark
    const newSelectedItems = checkedItems.map(item => {
      const existing = this.data.selectedItems.find(ex => ex.materialId === item.materialId);
      return {
        materialId: item.materialId,
        materialName: item.materialName,
        spec: item.spec,
        unit: item.unit,
        quantity: item.quantity,
        outQty: existing ? existing.outQty : 1,
        remark: existing ? existing.remark : ''
      };
    });

    this.setData({
      selectedItems: newSelectedItems,
      showMaterialPicker: false
    }, () => {
      this.calculateTotal();
    });
  },

  /** 移除明细项 */
  removeItem(e) {
    const index = e.currentTarget.dataset.index;
    const list = this.data.selectedItems;
    list.splice(index, 1);
    this.setData({ selectedItems: list }, () => {
      this.calculateTotal();
    });
  },

  /** 更改出库件数 */
  changeQty(e) {
    const index = e.currentTarget.dataset.index;
    const delta = e.currentTarget.dataset.delta;
    const list = this.data.selectedItems;
    const item = list[index];

    let newQty = item.outQty + delta;
    if (newQty < 1 || newQty > item.quantity) return;

    list[index].outQty = newQty;
    this.setData({ selectedItems: list }, () => {
      this.calculateTotal();
    });
  },

  /** 输入框失去焦点订正 */
  onQtyBlur(e) {
    const index = e.currentTarget.dataset.index;
    let val = parseInt(e.detail.value);
    const list = this.data.selectedItems;
    const maxQty = list[index].quantity;

    if (isNaN(val) || val < 1) {
      val = 1;
    } else if (val > maxQty) {
      wx.showToast({ title: `出库量超出库存，最大可用为 ${maxQty}`, icon: 'none' });
      val = maxQty;
    }

    list[index].outQty = val;
    this.setData({ selectedItems: list }, () => {
      this.calculateTotal();
    });
  },

  /** 输入物料行备注 */
  onItemRemarkInput(e) {
    const index = e.currentTarget.dataset.index;
    const value = e.detail.value;
    const list = this.data.selectedItems;
    list[index].remark = value;
    this.setData({ selectedItems: list });
  },

  /** 输入全局出库备注 */
  onGlobalRemarkInput(e) {
    this.setData({ globalRemark: e.detail.value });
  },

  /** 计算明细总计并刷新按钮状态 */
  calculateTotal() {
    let total = 0;
    this.data.selectedItems.forEach(item => {
      total += item.outQty;
    });
    this.setData({ totalQty: total }, () => {
      this.checkSubmitStatus();
    });
  },

  /** 检查是否符合提交标准 */
  checkSubmitStatus() {
    let isOk = true;

    // 1. 必须有至少一个出库物料
    if (this.data.selectedItems.length === 0) {
      isOk = false;
    }

    // 2. 房间消耗必须选择房间
    if (this.data.consumeType === 1 && !this.data.selectedRoom) {
      isOk = false;
    }

    this.setData({ canSubmit: isOk });
  },

  /** 提交出库 */
  onSubmit() {
    if (!this.data.canSubmit || this.data.submitLoading) return;

    if (this.data.consumeType === 1 && !this.data.selectedRoom) {
      wx.showToast({ title: '房间消耗必须指定目标房间', icon: 'none' });
      return;
    }

    this.setData({ submitLoading: true });

    // 封装 Body
    const params = {
      consumeType: this.data.consumeType,
      roomId: this.data.consumeType === 1 ? this.data.selectedRoom.roomId : null,
      remark: this.data.globalRemark,
      items: this.data.selectedItems.map(item => ({
        materialId: item.materialId,
        quantity: item.outQty,
        remark: item.remark || ''
      }))
    };

    axios.post(api.materialStockOut, params).then(res => {
      this.setData({ submitLoading: false });
      if (res.data.code === 200) {
        wx.showToast({
          title: '物料出库提交成功',
          icon: 'success',
          duration: 1500
        });
        
        // 刷新前页列表，并延迟返回
        setTimeout(() => {
          const pages = getCurrentPages();
          const prevPage = pages[pages.length - 2];
          if (prevPage && typeof prevPage.fetchOverview === 'function') {
            prevPage.fetchOverview();
            prevPage.fetchMaterialList(true);
          }
          wx.navigateBack({ delta: 1 });
        }, 1500);
      } else {
        wx.showToast({ title: res.data.msg || '出库失败，请重试', icon: 'none' });
      }
    }).catch(err => {
      this.setData({ submitLoading: false });
      console.error('[MaterialStockOut] 提交出库异常:', err);
      wx.showToast({ title: '网络超时，请检查网络', icon: 'none' });
    });
  }
});
