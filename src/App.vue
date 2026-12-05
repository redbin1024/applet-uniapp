<script>
export default {
  globalData: {
    hasLogin: false,
    hasBindPhone: false,
    tenantId: '194338',
    userInfo: null,
    userId: '',
    system: {},
    capsule: {},
  },
  onLaunch() {
    this.globalData.system = wx.getSystemInfoSync()
    this.globalData.capsule = wx.getMenuButtonBoundingClientRect()
    const manager = wx.getUpdateManager()
    manager.onUpdateReady(() => {
      uni.showModal({
        title: '更新提示',
        content: '新版本已经准备好，是否重启应用？',
        success: ({ confirm }) => { if (confirm) manager.applyUpdate() },
      })
    })
  },
}
</script>

<style lang="scss">
@use './styles/native-global';
@use './styles/base';
</style>
