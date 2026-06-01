const axios = require('../../../../../utils/request.js').default;
const api = require('../../../../../config/api.js');

// 初始 checkbox 选项（用于重置）
const INITIAL_ITEMS = {
  items: [
    { value: '正常', name: '正常' }, { value: '产瘤', name: '产瘤' },
    { value: '头皮血肿', name: '头皮血肿' }, { value: '破皮', name: '破皮' },
    { value: '其他', name: '其他' },
  ],
  items1: [
    { value: '正常', name: '正常' }, { value: '膨出', name: '膨出' },
    { value: '凹陷', name: '凹陷' }, { value: '闭合', name: '闭合' },
    { value: '其他', name: '其他' },
  ],
  items2: [
    { value: '正常', name: '正常' }, { value: '有分泌物左', name: '有分泌物左' },
    { value: '有分泌物右', name: '有分泌物右' }, { value: '出血点左', name: '出血点左' },
    { value: '出血点右', name: '出血点右' }, { value: '其他', name: '其他' },
  ],
  items3: [
    { value: '正常', name: '正常' }, { value: '有分泌物左', name: '有分泌物左' },
    { value: '有分泌物右', name: '有分泌物右' }, { value: '耳前痿管左', name: '耳前痿管左' },
    { value: '耳前痿管右', name: '耳前痿管右' }, { value: '耳前息肉左', name: '耳前息肉左' },
    { value: '耳前息肉右', name: '耳前息肉右' }, { value: '外伤', name: '外伤' },
    { value: '其他', name: '其他' },
  ],
  items4: [
    { value: '正常', name: '正常' }, { value: '鹅口疮', name: '鹅口疮' },
    { value: '唇裂', name: '唇裂' }, { value: '颚裂', name: '颚裂' },
    { value: '舌系带过短', name: '舌系带过短' }, { value: '珍珠囊肿', name: '珍珠囊肿' },
    { value: '其他', name: '其他' },
  ],
  items5: [
    { value: '正常', name: '正常' }, { value: '青紫', name: '青紫' },
    { value: '苍白', name: '苍白' }, { value: '黄染', name: '黄染' },
    { value: '其他', name: '其他' },
  ],
  items6: [
    { value: '正常', name: '正常' }, { value: '硬块', name: '硬块' },
    { value: '斜颈', name: '斜颈' }, { value: '锁骨骨折', name: '锁骨骨折' },
    { value: '其他', name: '其他' },
  ],
  items7: [
    { value: '正常', name: '正常' }, { value: '胀气', name: '胀气' },
    { value: '肝脾肿块', name: '肝脾肿块' }, { value: '其他', name: '其他' },
  ],
  items8: [
    { value: '脱落', name: '脱落' }, { value: '未脱落', name: '未脱落' },
    { value: '有分泌物', name: '有分泌物' }, { value: '脐肉芽', name: '脐肉芽' },
    { value: '其他', name: '其他' },
  ],
  items9: [
    { value: '正常', name: '正常' }, { value: '睾丸未降', name: '睾丸未降' },
    { value: '阴囊水肿', name: '阴囊水肿' }, { value: '其他', name: '其他' },
  ],
  items10: [
    { value: '正常', name: '正常' }, { value: '手断掌左', name: '手断掌左' },
    { value: '手断掌右', name: '手断掌右' }, { value: '其他', name: '其他' },
  ],
  items11: [
    { value: '正常', name: '正常' }, { value: '异常', name: '异常' },
  ],
};

// checkboxChange type → from 字段名映射
const TYPE_FIELD_MAP = {
  1: 'head', 2: 'fontanelle', 3: 'eyes', 4: 'nose',
  5: 'mouth', 6: 'face', 7: 'neck', 8: 'abdomen',
  9: 'umbilicus', 10: 'genitals', 11: 'limbs',
};

// items 与 from 字段的对应关系
const ITEMS_FIELD_MAP = [
  ['items', 'head'], ['items1', 'fontanelle'], ['items2', 'eyes'],
  ['items3', 'nose'], ['items4', 'mouth'], ['items5', 'face'],
  ['items6', 'neck'], ['items7', 'abdomen'], ['items8', 'umbilicus'],
  ['items9', 'genitals'], ['items10', 'limbs'], ['items11', 'muscleTone'],
];

// 空表单
const EMPTY_FORM = {
  babyId: '', temperature: '', jaundiceValue: '', height: '', weight: '',
  rashLocation: '', hemangiomaLocation: '', mongolianSpotLocation: '',
  notes: '', imageInfo: [], head: '', fontanelle: '', eyes: '', nose: '',
  mouth: '', face: '', neck: '', abdomen: '', umbilicus: '',
  genitals: '', limbs: '', muscleTone: '',
};

Page({
  data: {
    ...INITIAL_ITEMS,
    from: { ...EMPTY_FORM },
    babyInfoList: '',
    fieldList: [],
    indexSel: '',
    imgUrl: [],
  },

  onLoad(options) {
    this.getDetailByCustomerId(options.customerId);
    this.getField();
    if (options.id) {
      this.babyCareDetail(options.id);
      this.babyInfoDetail(options.babyId);
      this.setData({ id: options.id });
    }
  },

  // ─── 公共工具 ────────────────────────────────────────────

  /** 将后端返回的逗号字段回写到 checkbox items 的 checked 状态 */
  _applyChecked(data) {
    const update = {};
    ITEMS_FIELD_MAP.forEach(([itemsKey, field]) => {
      const selected = (data[field] || '').split(',');
      update[itemsKey] = this.data[itemsKey].map(item => ({
        ...item,
        checked: selected.includes(item.value),
      }));
    });
    this.setData(update);
  },

  /** 统一 showToast 错误提示 */
  _toast(msg) {
    wx.showToast({ title: msg, icon: 'none', duration: 2000 });
  },

  // ─── 接口请求 ─────────────────────────────────────────────

  /** 获取详情（编辑时回填） */
  babyCareDetail(id) {
    axios.get(api.babyCareDetail, { id }).then(res => {
      if (res.data.code == 200) {
        const data = res.data.data;
        this.setData({
          from: data,
          babyName: data.babyName,
          imgUrl: data.imageInfo || [],
        });
        this._applyChecked(data);
      } else {
        this._toast(res.data.msg);
      }
    });
  },

  /** 获取宝宝列表（通过 customerId） */
  getDetailByCustomerId(customerId) {
    axios.get(api.getDetailByCustomerId, { customerId }).then(res => {
      if (res.data.code == 200) {
        const list = res.data.data;
        if (list && list.length > 0) {
          this.setData({
            nameList: list,
            babyName: list[0].babyName,
            'from.babyId': list[0].babyId,
          });
          this.getDetails(list[0].babyId);
          this.babyInfoDetail(list[0].babyId);
        }
      } else {
        this._toast(res.data.msg);
      }
    });
  },

  /** 获取宝宝基础信息 */
  babyInfoDetail(babyId) {
    axios.get(api.babyInfoDetail, { babyId }).then(res => {
      if (res.data.code == 200) {
        this.setData({ babyInfoList: res.data.data });
      } else {
        this._toast(res.data.msg);
      }
    });
  },

  /** 获取字段列表 */
  getField() {
    axios.get(api.getField, { tableName: 'biz_baby_care' }).then(res => {
      if (res.data.code == 200) {
        this.setData({ fieldList: res.data.data });
      } else {
        this._toast(res.data.msg);
      }
    });
  },

  /** 获取最新一条记录，用于新增时回显上次数据 */
  getDetails(babyId) {
    axios.get(api.getbabycare, { babyId }).then(res => {
      if (res.data.code == 200) {
        const data = res.data.data;
        if (data) {
          const form = { ...data };
          delete form.createTime;
          this.setData({ from: form, imgUrl: data.imageInfo || [] });
          this._applyChecked(data);
        } else {
          // 无历史数据：重置表单和 items
          this.setData({
            from: { ...EMPTY_FORM, babyId },
            imgUrl: [],
            ...INITIAL_ITEMS,
          });
        }
      } else {
        this._toast(res.data.msg);
      }
    });
  },

  // ─── 事件处理 ─────────────────────────────────────────────

  /** picker 切换宝宝 */
  bindPickerChange(e) {
    const idx = e.detail.value;
    const baby = this.data.nameList[idx];
    this.setData({ babyName: baby.babyName, 'from.babyId': baby.babyId, indexSel: idx });
    this.babyInfoDetail(baby.babyId);
    this.getDetails(baby.babyId);
  },

  /** 多选 checkbox 变化（type 1-11 对应各部位字段） */
  checkboxChange(e) {
    const type = e.currentTarget.dataset.type;
    const field = TYPE_FIELD_MAP[type];
    if (field) {
      this.setData({ [`from.${field}`]: e.detail.value.join(',') });
    }
  },

  /** 肌张力单独处理（单选场景） */
  checkboxChange1(e) {
    this.setData({ 'from.muscleTone': e.detail.value });
  },

  /** 输入框双向绑定 */
  bindInput(e) {
    this.setData({ [`${e.currentTarget.dataset.name}`]: e.detail.value });
  },

  // ─── 图片 ────────────────────────────────────────────────

  chooseImg() {
    wx.chooseImage({
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        wx.showLoading({ title: '图片上传中' });
        wx.uploadFile({
          filePath: res.tempFilePaths[0],
          name: 'file',
          url: api.uploadOSS,
          header: {
            'Content-Type': 'multipart/form-data',
            'Authorization': 'Bearer ' + wx.getStorageSync('token'),
            'Accept-Encoding': 'gzip',
            'Clientid': '428a8310cd442757ae699df5d894f051',
          },
          success: (rests) => {
            const data = JSON.parse(rests.data);
            if (data.code == 200) {
              wx.hideLoading();
              const imgUrl = [...this.data.imgUrl, data.data.url];
              this.setData({ imgUrl });
            } else {
              wx.hideLoading();
              this._toast(data.msg);
            }
          },
        });
      },
    });
  },

  previewImage(e) {
    wx.previewImage({
      current: e.currentTarget.dataset.src,
      urls: e.currentTarget.dataset.url,
    });
  },

  del(e) {
    const imgUrl = [...this.data.imgUrl];
    imgUrl.splice(e.currentTarget.dataset.index, 1);
    this.setData({ imgUrl });
  },

  // ─── 提交 ────────────────────────────────────────────────

  add() {
    const left = this;
    this.setData({ 'from.imageInfo': this.data.imgUrl });

    // 编辑模式：直接更新
    if (this.data.id) {
      axios.post(api.babyCareUpdate, this.data.from).then(res => {
        if (res.data.code == 200) {
          wx.showToast({ title: '提交成功', icon: 'none', duration: 2000 });
          setTimeout(() => wx.navigateBack({ delta: 1 }), 2000);
        } else {
          this._toast(res.data.msg);
        }
      });
      return;
    }

    // 新增模式：先保存，再询问是否签字
    axios.post(api.babyCareInsert, this.data.from).then(res => {
      if (res.data.code == 200) {
        const recordId = res.data.data;
        wx.showModal({
          title: '提示',
          content: '提交成功，是否去签字',
          success(modal) {
            if (modal.confirm) {
              wx.navigateTo({
                url: '/sub-pages/sales-section-sub/salesSection/sign/index?Interface=babyCareUpdate&id=' + recordId
                  + '&from=' + JSON.stringify(Object.assign({}, left.data.from, { id: recordId })),
              });
            } else {
              wx.navigateBack({ delta: 1 });
            }
          },
        });
      } else {
        left._toast(res.data.msg);
      }
    });
  },
});