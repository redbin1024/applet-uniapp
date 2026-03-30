// components/navigation/navigation.js
const App = getApp();

Component({
  properties: {
    title: {
      type: String,
      value: ''
    },
    background: {
      type: String,
      value: 'rgba(255,255,255,0.95)'
    },
    color: {
      type: String,
      value: '#1e293b'
    },
    isSowArrow: {
      type: Boolean,
      value: true
    },
    // true = 白色箭头图标，false = 深色箭头图标
    nextIcon: {
      type: Boolean,
      value: true
    }
  },

  data: {
    statusBarHeight: 0, // 状态栏高度（px）
    totalHeight: 0      // 状态栏 + 标题行总高度（px），用于占位元素
  },

  ready() {
    const sysInfo = wx.getSystemInfoSync();
    const statusBarHeight = sysInfo.statusBarHeight || 0;
    // 标题行高度固定 44px（rpx 88 / 2）
    const navBarHeight = 44;
    this.setData({
      statusBarHeight,
      totalHeight: statusBarHeight + navBarHeight
    });
  },

  methods: {
    handleGoToBack() {
      wx.navigateBack({ delta: 1 });
    }
  }
});
