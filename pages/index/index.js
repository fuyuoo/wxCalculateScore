const app = getApp()

Page({
  data: {
    showJoinModal: false,
    roomCode: ''
  },

  onLoad() {
    this.getUserInfo()
  },

  getUserInfo() {
    wx.cloud.callFunction({
      name: 'getOpenid',
      complete: res => {
        app.globalData.openid = res.result.openid
      }
    })
  },

  showJoinDialog() {
    this.setData({ showJoinModal: true })
  },

  hideJoinDialog() {
    this.setData({ showJoinModal: false, roomCode: '' })
  },

  onRoomCodeInput(e) {
    this.setData({ roomCode: e.detail.value })
  },

  createRoom() {
    wx.showLoading({ title: '创建中...' })
    wx.cloud.callFunction({
      name: 'createRoom',
      data: {},
      success: res => {
        wx.hideLoading()
        if (res.result.success) {
          wx.navigateTo({
            url: `/pages/room/room?roomId=${res.result.roomId}&roomCode=${res.result.roomCode}`
          })
        } else {
          wx.showToast({ title: res.result.error, icon: 'none' })
        }
      },
      fail: err => {
        wx.hideLoading()
        wx.showToast({ title: '创建失败', icon: 'none' })
      }
    })
  },

  joinRoom() {
    const { roomCode } = this.data
    if (!roomCode || roomCode.length !== 6) {
      wx.showToast({ title: '请输入6位房间号', icon: 'none' })
      return
    }

    wx.showLoading({ title: '加入中...' })
    wx.cloud.callFunction({
      name: 'joinRoom',
      data: { roomCode },
      success: res => {
        wx.hideLoading()
        if (res.result.success) {
          wx.navigateTo({
            url: `/pages/room/room?roomId=${res.result.roomId}&roomCode=${roomCode}`
          })
        } else {
          wx.showToast({ title: res.result.error, icon: 'none' })
        }
      },
      fail: err => {
        wx.hideLoading()
        wx.showToast({ title: '加入失败', icon: 'none' })
      }
    })
  }
})
