Component({
  properties: {
    // 控制菜单显示
    show: {
      type: Boolean,
      value: false,
    },
    // 客户信息
    customerInfo: {
      type: Object,
      value: {},
    },
    portType: {
      type: String,
      value: '',
    },
  },

  observers: {
    show(newVal) {
      setTimeout(() => {
        this.setData({ playAnimation: [newVal, false] });
      }, 0);
    },
  },

  data: {
    activeTab: 'mama', // 'baby' 或 'mama'
    playAnimation: [false, false],
    mamaMenuItems: [
      {
        id: 1,
        text: '喂奶记录',
        icon: 'http://cdn.xiaodingdang1.com/2025/06/23/d0b171f58067436db547801e9cef07b4.png',
        bgClass: 'menu-bg-1',
      },
      {
        id: 2,
        text: '宝宝护理',
        icon: 'http://cdn.xiaodingdang1.com/2025/06/23/1dcbc5a810f54ba7ac84d3d1412706c9.png',
        bgClass: 'menu-bg-2',
      },
      {
        id: 3,
        text: '宝宝用药',
        icon: 'http://cdn.xiaodingdang1.com/2025/06/23/c940b8722adc4e2db17b25f049543858.png',
        bgClass: 'menu-bg-3',
      },
      {
        id: 4,
        text: '更换尿布',
        icon: 'http://cdn.xiaodingdang1.com/2025/06/23/4640b41bf98c48fc9f1d01b73994d60a.png',
        bgClass: 'menu-bg-4',
      },
      {
        id: 5,
        text: '宝宝记录',
        icon: 'http://cdn.xiaodingdang1.com/2025/06/23/c1852191a7dd4fdfa64bd2adaca4bd37.png',
        bgClass: 'menu-bg-5',
      },
      {
        id: 6,
        text: '宝宝洗澡',
        icon: 'http://cdn.xiaodingdang1.com/2025/06/23/8229f61866f34d24b952d2598700c319.png',
        bgClass: 'menu-bg-6',
      },
    ],
    babyMenuItems: [
      {
        id: 7,
        text: '数据记录',
        icon: 'http://cdn.xiaodingdang1.com/2025/06/27/469a845d97d54b3489e30cf004994085.png',
        bgClass: 'menu-bg-1',
      },
      {
        id: 8,
        text: '宝妈护理',
        icon: 'http://cdn.xiaodingdang1.com/2025/06/27/b2a08d075d2a437ba43d44afac21f49c.png',
        bgClass: 'menu-bg-2',
      },
      {
        id: 9,
        text: '宝妈记录',
        icon: 'http://cdn.xiaodingdang1.com/2025/06/27/9551b666b7554cff97ac88a661659565.png',
        bgClass: 'menu-bg-3',
      },
    ],
  },

  methods: {
    // 切换菜单开关
    toggleShow() {
      this.setData({ playAnimation: [false, false], activeTab: 'mama' });
      this.triggerEvent('close');
    },

    // 切换宝宝/宝妈标签
    switchTab(e) {
      const tab = e.currentTarget.dataset.tab;
      if (tab === this.data.activeTab) return;
      this.setData({ activeTab: tab });

      let tempPlayAnimation = [false, false];
      if (tab === 'baby') {
        tempPlayAnimation = [true, false];
      }
      if (tab === 'mama') {
        tempPlayAnimation = [false, true];
      }
      this.setData({
        playAnimation: tempPlayAnimation,
      });

      setTimeout(() => {
        this.setData({
          playAnimation: tempPlayAnimation.reverse(),
        });
      }, 0);
    },

    // 处理菜单项点击
    handleItemClick(e) {
      const id = e.currentTarget.dataset.id;
      const customerId = this.properties.customerInfo.customerId;
      console.log(this.properties.portType);

      // 根据ID执行相应功能导航
      console.log('点击了菜单项:', id, '客户ID:', customerId);

      if (!customerId) {
        wx.showToast({
          title: '请先选择客户',
          icon: 'none',
        });
        return;
      }
      if (this.properties.portType==0) {
         // 根据菜单项ID进行导航
      switch (parseInt(id)) {
        case 1: // 宝宝护理
        case 2: // 宝宝记录
        case 3: // 宝宝洗澡
        case 4: // 宝宝用药
        case 5: // 更换尿布
        case 6: // 喂哺记录
          wx.navigateTo({
            url: `/sub-pages/nurse-sub/nurse/baby/babyList/index?customerId=${customerId}&babyType=${id}&sourceType=2`,
          });
          break;
        case 7: // 宝妈护理
          wx.navigateTo({
            url: `/sub-pages/nurse-sub/nurse/dataLogging/index?customerId=${customerId}&sourceType=2`,
          });
          break;
        case 8: // 宝妈记录
          wx.navigateTo({
            url: `/sub-pages/nurse-sub/nurse/bama/bamaList/index?customerId=${customerId}&babyType=8&sourceType=2`,
          });
          break;
        case 9: // 数据记录
          wx.navigateTo({
            url: `/sub-pages/nurse-sub/nurse/bama/bamaRecord/index?customerId=${customerId}&babyType=9&sourceType=2`,
          });
          break;
        default:
          console.log('未知的菜单项ID:', id);
      }
      }else if(this.properties.portType==1){
         // 根据菜单项ID进行导航
      switch (parseInt(id)) {
        case 1: // 宝宝护理
        case 2: // 宝宝记录
        case 3: // 宝宝洗澡
        case 4: // 宝宝用药
        case 5: // 更换尿布
        case 6: // 喂哺记录
          wx.navigateTo({
            url: `/sub-pages/nurse-sub/nurse/baby/babyList/index?customerId=${customerId}&babyType=${id}&sourceType=1`,
          });
          break;
        case 7: // 宝妈护理
          wx.navigateTo({
            url: `/sub-pages/nurse-sub/nurse/dataLogging/index?customerId=${customerId}&sourceType=1`,
          });
          break;
        case 8: // 宝妈记录
          wx.navigateTo({
            url: `/sub-pages/nurse-sub/nurse/bama/bamaList/index?customerId=${customerId}&babyType=8&sourceType=1`,
          });
          break;
        case 9: // 数据记录
          wx.navigateTo({
            url: `/sub-pages/nurse-sub/nurse/bama/bamaRecord/index?customerId=${customerId}&babyType=9&sourceType=1`,
          });
          break;
        default:
          console.log('未知的菜单项ID:', id);
      }
      }
     

      // 触发关闭事件通知父组件
      this.toggleShow();
    },
  },
});
