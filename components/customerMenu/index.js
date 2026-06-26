const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');

Component({
  properties: {},

  data: {
    listTab: ['全部', '客户餐单'],
    tabIndex: 0,
    currentYear: '',
    currentMonth: '',
    daysArray: [],
    myMenuData: null,
    
    // 6个餐次数据
    form: {
      id: '',
      breakfast: '',
      morningTea: '', // 新增上午茶
      lunch: '',
      afternoonTea: '',
      dinner: '',
      nightSnack: '',
      menuDate: '',
      isStandard: true,
      customerId: '',
      roomNumber: '',
      phone: '',
      customerName: '',
      specialRequirements: ''
    },
    date: '', // 当前选中日期 yyyy-MM-dd
    roomList: [], // 入住宝妈列表

    // 交互弹窗控制
    modalType: '', // 'templateList', 'saveAsTemplate', 'applyTemplate', 'batchCopy', 'batchReplace', 'generateCustomer'
    
    // 模板库相关数据
    templateList: [],
    templateFilterType: '', // 筛选类型: '', 'DAY', 'WEEK', 'MONTH'
    templateSearchName: '',
    saveTemplateForm: {
      templateName: '',
      templateType: 'WEEK',
      description: '',
      tags: '',
      startDate: '',
      endDate: ''
    },
    selectedTemplate: null, // 当前选中的模板详情
    applyTemplateForm: {
      startDate: '',
      endDate: '',
      overrideMode: 'SKIP',
      targetCustomerId: ''
    },

    // 批量复制/批量操作相关数据
    isBatchMode: false, // 是否开启批量选择模式
    selectedDates: [], // 选中的日期列表
    batchCopyForm: {
      type: 'range', // 'range' 范围复制, 'weekday' 星期复制
      sourceStartDate: '',
      sourceEndDate: '',
      targetStartDate: '',
      sourceDate: '', // 星期复制用
      targetEndDate: '', // 星期复制用
      overrideMode: 'SKIP',
      fieldMask: ['BREAKFAST', 'MORNING_TEA', 'LUNCH', 'AFTERNOON_TEA', 'DINNER', 'NIGHT_SNACK'] // 默认全部复制
    },
    batchReplaceForm: {
      mealType: 'BREAKFAST',
      content: '',
      createIfMissing: true
    },
    generateCustomerForm: {
      targetCustomerId: '',
      startDate: '',
      endDate: '',
      overrideMode: 'SKIP'
    }
  },

  lifetimes: {
    attached: function () {
      this.initDate();
      this.generateCalendarData();
      this.getStandardMenu(this.data.date);
    }
  },

  methods: {
    // ─────────────────────────────────────────────
    // 初始化与日历
    // ─────────────────────────────────────────────
    initDate() {
      const d = new Date();
      const year = d.getFullYear();
      const month = d.getMonth() + 1;
      const day = d.getDate();
      const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      this.setData({
        currentYear: year,
        currentMonth: month,
        date: dateStr,
        'form.menuDate': dateStr,
        'saveTemplateForm.startDate': dateStr,
        'saveTemplateForm.endDate': dateStr,
        'applyTemplateForm.startDate': dateStr,
        'applyTemplateForm.endDate': dateStr,
        'batchCopyForm.sourceStartDate': dateStr,
        'batchCopyForm.sourceEndDate': dateStr,
        'batchCopyForm.targetStartDate': dateStr,
        'batchCopyForm.sourceDate': dateStr,
        'batchCopyForm.targetEndDate': dateStr,
        'generateCustomerForm.startDate': dateStr,
        'generateCustomerForm.endDate': dateStr
      });
    },

    // 生成日历数据
    generateCalendarData() {
      const { currentYear, currentMonth, date, selectedDates, isBatchMode } = this.data;
      const days = [];
      const firstDay = new Date(currentYear, currentMonth - 1, 1);
      const lastDay = new Date(currentYear, currentMonth, 0);
      const startWeekDay = firstDay.getDay();
      const totalDays = lastDay.getDate();
      const today = new Date();
      const todayStr = `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getDate().toString().padStart(2, '0')}`;

      // 添加上月残余日期
      const prevMonthDays = new Date(currentYear, currentMonth - 1, 0).getDate();
      let prevMonth = currentMonth - 1;
      let prevYear = currentYear;
      if (prevMonth === 0) {
        prevMonth = 12;
        prevYear--;
      }
      for (let i = startWeekDay - 1; i >= 0; i--) {
        days.push(this.createDayData(prevMonthDays - i, false, prevYear, prevMonth, todayStr));
      }

      // 添加本月日期
      for (let i = 1; i <= totalDays; i++) {
        days.push(this.createDayData(i, true, currentYear, currentMonth, todayStr));
      }

      // 添加下月开头日期
      let nextMonth = currentMonth + 1;
      let nextYear = currentYear;
      if (nextMonth === 13) {
        nextMonth = 1;
        nextYear++;
      }
      const remaining = 42 - days.length;
      for (let i = 1; i <= remaining; i++) {
        days.push(this.createDayData(i, false, nextYear, nextMonth, todayStr));
      }

      // 更新选中状态
      const formattedDays = days.map(day => {
        const isSelected = isBatchMode 
          ? selectedDates.includes(day.fullDate)
          : day.fullDate === date;
        return {
          ...day,
          isSelected
        };
      });

      this.setData({ daysArray: formattedDays });
    },

    createDayData(day, isCurrentMonth, year, month, todayStr) {
      const formatMonth = month.toString().padStart(2, '0');
      const formatDay = day.toString().padStart(2, '0');
      const fullDate = `${year}-${formatMonth}-${formatDay}`;
      return {
        day,
        isCurrentMonth,
        isToday: fullDate === todayStr,
        fullDate,
        hasEvent: false // 根据实际需要可以改成查询后端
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
      const date = e.currentTarget.dataset.date;
      const { isBatchMode, selectedDates } = this.data;

      if (isBatchMode) {
        // 批量选择模式：多选
        let list = [...selectedDates];
        const idx = list.indexOf(date);
        if (idx > -1) {
          list.splice(idx, 1);
        } else {
          list.push(date);
        }
        this.setData({ selectedDates: list }, this.generateCalendarData);
      } else {
        // 普通模式：单选
        this.setData({ date, 'form.menuDate': date }, () => {
          this.generateCalendarData();
          if (this.data.tabIndex == 0) {
            this.getStandardMenu(date);
          } else {
            this.getRoomCustomer(date);
          }
        });
      }
    },

    // ─────────────────────────────────────────────
    // 餐单基础 API 请求
    // ─────────────────────────────────────────────
    
    // 查询指定日期标准餐单
    getStandardMenu(date) {
      wx.showLoading({ title: '加载中' });
      axios.get(api.getStandardMenu, { date }).then(res => {
        wx.hideLoading();
        if (res.data.code == 200) {
          const menu = res.data.data;
          if (menu) {
            this.setData({
              myMenuData: menu,
              'form.id': menu.id,
              'form.breakfast': menu.breakfast || '',
              'form.morningTea': menu.morningTea || '',
              'form.lunch': menu.lunch || '',
              'form.afternoonTea': menu.afternoonTea || '',
              'form.dinner': menu.dinner || '',
              'form.nightSnack': menu.nightSnack || '',
              'form.menuDate': date,
              'form.isStandard': true
            });
          } else {
            this.setData({
              myMenuData: null,
              'form.id': '',
              'form.breakfast': '',
              'form.morningTea': '',
              'form.lunch': '',
              'form.afternoonTea': '',
              'form.dinner': '',
              'form.nightSnack': '',
              'form.menuDate': date,
              'form.isStandard': true
            });
          }
        } else {
          this.showToast(res.data.msg);
        }
      }).catch(() => wx.hideLoading());
    },

    // 获取入住宝妈列表
    getRoomCustomer(date) {
      wx.showLoading({ title: '加载中' });
      axios.get(api.getRoomCustomer, { date }).then(res => {
        wx.hideLoading();
        if (res.data.code == 200) {
          this.setData({ roomList: res.data.data || [] });
        } else {
          this.showToast(res.data.msg);
        }
      }).catch(() => wx.hideLoading());
    },

    // 输入绑定
    searchInput(e) {
      const name = e.currentTarget.dataset.name;
      const value = e.detail.value;
      this.setData({
        [`${name}`]: value
      });
    },

    // 保存餐单
    save() {
      const { form, myMenuData } = this.data;
      wx.showLoading({ title: '保存中' });
      const path = myMenuData ? api.menuUpdate : api.menuCreate;
      axios.post(path, form).then(res => {
        wx.hideLoading();
        if (res.data.code == 200) {
          this.showToast(myMenuData ? '修改成功' : '新增成功', 'success');
          this.getStandardMenu(this.data.date);
        } else {
          this.showToast(res.data.msg);
        }
      }).catch(() => wx.hideLoading());
    },

    // 跳转编辑客户专属餐单
    nextadd(e) {
      const id = e.currentTarget.dataset.id;
      const roomNumber = e.currentTarget.dataset.number;
      wx.navigateTo({
        url: `/pages/customerMenu/save/index?customerId=${id}&date=${this.data.date}&roomNumber=${roomNumber}`
      });
    },

    // 清空某一客户当天的定制餐单
    roomDelete(e) {
      const customerId = e.currentTarget.dataset.id;
      const left = this;
      wx.showModal({
        title: '提示',
        content: '确定要清空该客户这天的餐单吗?',
        confirmColor: '#3F6FFF',
        success: (res) => {
          if (res.confirm) {
            wx.showLoading({ title: '清空中' });
            axios.get(api.getCustomerMenuClean, { customerId, date: left.data.date }).then(res => {
              wx.hideLoading();
              if (res.data.code == 200) {
                left.showToast('清空成功', 'success');
                left.getRoomCustomer(left.data.date);
              } else {
                left.showToast(res.data.msg);
              }
            }).catch(() => wx.hideLoading());
          }
        }
      });
    },

    // ─────────────────────────────────────────────
    // Tab 切换与多选模式
    // ─────────────────────────────────────────────
    listTab(e) {
      const index = e.currentTarget.dataset.index;
      this.setData({
        tabIndex: index,
        isBatchMode: false,
        selectedDates: []
      }, () => {
        this.generateCalendarData();
        if (index == 0) {
          this.getStandardMenu(this.data.date);
        } else {
          this.getRoomCustomer(this.data.date);
        }
      });
    },

    // 开启/关闭批量多选模式
    toggleBatchMode() {
      const mode = !this.data.isBatchMode;
      this.setData({
        isBatchMode: mode,
        selectedDates: mode ? [this.data.date] : []
      }, this.generateCalendarData);
    },

    // ─────────────────────────────────────────────
    // 弹窗辅助
    // ─────────────────────────────────────────────
    openModal(e) {
      const type = e.currentTarget.dataset.type;
      this.setData({ modalType: type });
      if (type === 'templateList') {
        this.getTemplateList();
      } else if (type === 'batchCopy') {
        const { selectedDates, date } = this.data;
        if (selectedDates && selectedDates.length > 0) {
          const sortedDates = [...selectedDates].sort((a, b) => new Date(a) - new Date(b));
          const minDate = sortedDates[0];
          const maxDate = sortedDates[sortedDates.length - 1];
          this.setData({
            'batchCopyForm.sourceStartDate': minDate,
            'batchCopyForm.sourceEndDate': maxDate,
            'batchCopyForm.sourceDate': minDate,
          });
        } else {
          this.setData({
            'batchCopyForm.sourceStartDate': date,
            'batchCopyForm.sourceEndDate': date,
            'batchCopyForm.sourceDate': date,
          });
        }
      } else if (type === 'saveAsTemplate') {
        const { selectedDates, date } = this.data;
        if (selectedDates && selectedDates.length > 0) {
          const sortedDates = [...selectedDates].sort((a, b) => new Date(a) - new Date(b));
          const minDate = sortedDates[0];
          const maxDate = sortedDates[sortedDates.length - 1];
          this.setData({
            'saveTemplateForm.startDate': minDate,
            'saveTemplateForm.endDate': maxDate,
          });
        } else {
          this.setData({
            'saveTemplateForm.startDate': date,
            'saveTemplateForm.endDate': date,
          });
        }
      }
    },

    closeModal() {
      this.setData({ modalType: '' });
    },

    // ─────────────────────────────────────────────
    // 模板管理 (BIZ API 对接)
    // ─────────────────────────────────────────────

    // 获取模板列表
    getTemplateList() {
      const { templateFilterType, templateSearchName } = this.data;
      const params = {};
      if (templateFilterType) params.templateType = templateFilterType;
      if (templateSearchName) params.templateName = templateSearchName;

      axios.get(api.mealTemplateList, params).then(res => {
        if (res.data.code === 200) {
          this.setData({ templateList: res.data.data || [] });
        } else {
          this.showToast(res.data.msg);
        }
      });
    },

    // 搜索模板
    onTemplateSearchInput(e) {
      this.setData({ templateSearchName: e.detail.value }, this.getTemplateList);
    },

    // 切换模板筛选类型
    filterTemplateType(e) {
      const type = e.currentTarget.dataset.type;
      this.setData({ templateFilterType: type }, this.getTemplateList);
    },

    // 删除模板
    onDeleteTemplate(e) {
      const templateId = e.currentTarget.dataset.id;
      const name = e.currentTarget.dataset.name;
      wx.showModal({
        title: '删除模板',
        content: `确定要删除模板《${name}》吗？`,
        confirmColor: '#FF4D4F',
        success: (res) => {
          if (res.confirm) {
            wx.showLoading({ title: '删除中' });
            axios.post(`${api.mealTemplateDelete}?templateId=${templateId}`).then(res => {
              wx.hideLoading();
              if (res.data.code === 200) {
                this.showToast('删除成功', 'success');
                this.getTemplateList();
              } else {
                this.showToast(res.data.msg);
              }
            }).catch(() => wx.hideLoading());
          }
        }
      });
    },

    // 另存为模板弹窗数据绑定
    onSaveTemplateFormInput(e) {
      const field = e.currentTarget.dataset.field;
      const val = e.detail.value;
      this.setData({ [`saveTemplateForm.${field}`]: val });
    },

    // 执行另存为模板
    submitSaveAsTemplate() {
      const { saveTemplateForm } = this.data;
      if (!saveTemplateForm.templateName) {
        return this.showToast('请输入模板名称');
      }
      wx.showLoading({ title: '另存中' });

      const tagsArray = saveTemplateForm.tags 
        ? saveTemplateForm.tags.split(/[,，]/).map(t => t.trim()).filter(Boolean)
        : [];

      const body = {
        templateName: saveTemplateForm.templateName,
        templateType: saveTemplateForm.templateType,
        description: saveTemplateForm.description,
        tags: tagsArray,
        startDate: saveTemplateForm.startDate,
        endDate: saveTemplateForm.endDate,
        sourceCustomerId: null // 为空时取标准餐单
      };

      axios.post(api.mealTemplateSaveAs, body).then(res => {
        wx.hideLoading();
        if (res.data.code === 200) {
          this.showToast('模板保存成功', 'success');
          this.closeModal();
        } else {
          this.showToast(res.data.msg);
        }
      }).catch(() => wx.hideLoading());
    },

    // 触发套用模板
    onApplyTemplateClick(e) {
      const item = e.currentTarget.dataset.item;
      this.setData({
        selectedTemplate: item,
        modalType: 'applyTemplate',
        'applyTemplateForm.templateId': item.templateId,
        'applyTemplateForm.targetCustomerId': '', // 默认应用为标准餐单
        'applyTemplateForm.startDate': this.data.date,
        'applyTemplateForm.endDate': this.data.date
      });
    },

    // 套用模板参数绑定
    onApplyTemplateFormInput(e) {
      const field = e.currentTarget.dataset.field;
      const val = e.detail.value;
      this.setData({ [`applyTemplateForm.${field}`]: val });
    },

    // 选择套用策略
    selectApplyOverrideMode(e) {
      const mode = e.currentTarget.dataset.mode;
      this.setData({ 'applyTemplateForm.overrideMode': mode });
    },

    // 执行套用模板
    submitApplyTemplate() {
      const { applyTemplateForm, selectedTemplate } = this.data;
      if (!applyTemplateForm.startDate || !applyTemplateForm.endDate) {
        return this.showToast('请选择日期范围');
      }

      wx.showLoading({ title: '套用中' });
      const body = {
        templateId: selectedTemplate.templateId,
        startDate: applyTemplateForm.startDate,
        endDate: applyTemplateForm.endDate,
        overrideMode: applyTemplateForm.overrideMode,
        targetCustomerId: applyTemplateForm.targetCustomerId ? parseInt(applyTemplateForm.targetCustomerId) : null
      };

      axios.post(api.mealTemplateApply, body).then(res => {
        wx.hideLoading();
        if (res.data.code === 200) {
          this.showToast(`套用成功，写入 ${res.data.data} 条餐单`, 'success');
          this.closeModal();
          this.getStandardMenu(this.data.date);
        } else {
          this.showToast(res.data.msg);
        }
      }).catch(() => wx.hideLoading());
    },

    // ─────────────────────────────────────────────
    // 批量复制与批量操作 API 对接
    // ─────────────────────────────────────────────

    // 批量复制表单输入
    onBatchCopyInput(e) {
      const field = e.currentTarget.dataset.field;
      const val = e.detail.value;
      this.setData({ [`batchCopyForm.${field}`]: val });
    },

    // 选择复制的餐次字段遮罩
    toggleFieldMask(e) {
      const field = e.currentTarget.dataset.field;
      let mask = [...this.data.batchCopyForm.fieldMask];
      const idx = mask.indexOf(field);
      if (idx > -1) {
        mask.splice(idx, 1);
      } else {
        mask.push(field);
      }
      this.setData({ 'batchCopyForm.fieldMask': mask });
    },

    // 执行批量复制
    submitBatchCopy() {
      const { batchCopyForm } = this.data;
      wx.showLoading({ title: '复制中' });

      if (batchCopyForm.type === 'range') {
        // 场景 1：通用范围复制
        const body = {
          sourceStartDate: batchCopyForm.sourceStartDate,
          sourceEndDate: batchCopyForm.sourceEndDate,
          targetStartDate: batchCopyForm.targetStartDate,
          sourceCustomerId: null,
          targetCustomerId: null,
          overrideMode: batchCopyForm.overrideMode,
          fieldMask: batchCopyForm.fieldMask.length === 6 ? null : batchCopyForm.fieldMask
        };

        axios.post(api.menuCopyRange, body).then(res => {
          wx.hideLoading();
          if (res.data.code === 200) {
            this.showToast(`复制成功，写入 ${res.data.data} 条`, 'success');
            this.setData({ isBatchMode: false, selectedDates: [] });
            this.closeModal();
            this.getStandardMenu(this.data.date);
          } else {
            this.showToast(res.data.msg);
          }
        }).catch(() => wx.hideLoading());
      } else {
        // 场景 2：按星期复制
        const body = {
          sourceDate: batchCopyForm.sourceDate,
          targetStartDate: batchCopyForm.targetStartDate,
          targetEndDate: batchCopyForm.targetEndDate,
          sourceCustomerId: null,
          targetCustomerId: null,
          overrideMode: batchCopyForm.overrideMode
        };

        axios.post(api.menuCopyByWeekday, body).then(res => {
          wx.hideLoading();
          if (res.data.code === 200) {
            this.showToast(`星期复制成功，写入 ${res.data.data} 条`, 'success');
            this.setData({ isBatchMode: false, selectedDates: [] });
            this.closeModal();
            this.getStandardMenu(this.data.date);
          } else {
            this.showToast(res.data.msg);
          }
        }).catch(() => wx.hideLoading());
      }
    },

    // 切换批量复制类型
    switchBatchCopyType(e) {
      const type = e.currentTarget.dataset.type;
      this.setData({ 'batchCopyForm.type': type });
    },

    // 批量替换输入绑定
    onBatchReplaceInput(e) {
      const field = e.currentTarget.dataset.field;
      const val = e.detail.value;
      this.setData({ [`batchReplaceForm.${field}`]: val });
    },

    // 选择批量替换的餐次
    selectReplaceMealType(e) {
      const type = e.currentTarget.dataset.type;
      this.setData({ 'batchReplaceForm.mealType': type });
    },

    // 执行批量替换
    submitBatchReplace() {
      const { selectedDates, batchReplaceForm } = this.data;
      if (selectedDates.length === 0) {
        return this.showToast('请先选择要替换的日期');
      }
      wx.showLoading({ title: '替换中' });

      const body = {
        dates: selectedDates,
        customerId: null,
        mealType: batchReplaceForm.mealType,
        content: batchReplaceForm.content,
        createIfMissing: batchReplaceForm.createIfMissing
      };

      axios.post(api.batchReplaceMeal, body).then(res => {
        wx.hideLoading();
        if (res.data.code === 200) {
          this.showToast(`替换成功，受影响 ${res.data.data} 条`, 'success');
          this.setData({ isBatchMode: false, selectedDates: [] });
          this.closeModal();
          this.getStandardMenu(this.data.date);
        } else {
          this.showToast(res.data.msg);
        }
      }).catch(() => wx.hideLoading());
    },

    // 执行批量清空
    submitBatchClean() {
      const { selectedDates } = this.data;
      if (selectedDates.length === 0) {
        return this.showToast('请先选择要清空的日期');
      }

      wx.showModal({
        title: '批量清空',
        content: `确定要清空已选择的 ${selectedDates.length} 天的餐单吗？`,
        confirmColor: '#FF4D4F',
        success: (res) => {
          if (res.confirm) {
            wx.showLoading({ title: '清空中' });
            const body = {
              dates: selectedDates,
              customerId: null
            };
            axios.post(api.batchClean, body).then(res => {
              wx.hideLoading();
              if (res.data.code === 200) {
                this.showToast(`清空成功，删除 ${res.data.data} 条`, 'success');
                this.setData({ isBatchMode: false, selectedDates: [] });
                this.getStandardMenu(this.data.date);
              } else {
                this.showToast(res.data.msg);
              }
            }).catch(() => wx.hideLoading());
          }
        }
      });
    },

    // ─────────────────────────────────────────────
    // 一键从标准餐单生成客户餐单
    // ─────────────────────────────────────────────
    onGenerateFromStandardClick(e) {
      const customerId = e.currentTarget.dataset.id;
      this.setData({
        modalType: 'generateCustomer',
        'generateCustomerForm.targetCustomerId': customerId
      });
    },

    onGenerateCustomerFormInput(e) {
      const field = e.currentTarget.dataset.field;
      const val = e.detail.value;
      this.setData({ [`generateCustomerForm.${field}`]: val });
    },

    submitGenerateCustomer() {
      const { generateCustomerForm } = this.data;
      if (!generateCustomerForm.targetCustomerId) {
        return this.showToast('客户ID不能为空');
      }
      wx.showLoading({ title: '生成中' });

      const body = {
        targetCustomerId: parseInt(generateCustomerForm.targetCustomerId),
        startDate: generateCustomerForm.startDate,
        endDate: generateCustomerForm.endDate,
        overrideMode: generateCustomerForm.overrideMode
      };

      axios.post(api.generateFromStandard, body).then(res => {
        wx.hideLoading();
        if (res.data.code === 200) {
          this.showToast(`生成成功，创建 ${res.data.data} 条定制餐单`, 'success');
          this.closeModal();
          this.getRoomCustomer(this.data.date);
        } else {
          this.showToast(res.data.msg);
        }
      }).catch(() => wx.hideLoading());
    },

    // ─────────────────────────────────────────────
    // 工具方法
    // ─────────────────────────────────────────────
    quickSetData(e) {
      const target = e.currentTarget.dataset.target;
      const val = e.currentTarget.dataset.val !== undefined ? e.currentTarget.dataset.val : e.detail.value;
      this.setData({
        [`${target}`]: val
      });
    },

    showToast(title, icon = 'none') {
      wx.showToast({
        title,
        icon,
        duration: 2000
      });
    }
  }
});