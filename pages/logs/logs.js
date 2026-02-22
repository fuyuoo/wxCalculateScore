Page({
  data: {
    roomId: '',
    logs: []
  },

  onLoad(options) {
    const { roomId } = options
    this.setData({ roomId })
    this.loadLogs()
  },

  loadLogs() {
    wx.showLoading({ title: '加载中...' })
    wx.cloud.callFunction({
      name: 'getScoreLogs',
      data: { roomId: this.data.roomId },
      success: res => {
        wx.hideLoading()
        if (res.result.success) {
          this.setData({ logs: res.result.logs })
        }
      },
      fail: err => {
        wx.hideLoading()
      }
    })
  }
})
