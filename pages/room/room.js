const app = getApp()

Page({
  data: {
    roomId: '',
    roomCode: '',
    members: [],
    showScoreModal: false,
    selectedMember: null,
    scoreAction: 'add',
    scoreOptions: [1, 2, 5, 10, 20],
    customScore: ''
  },

  onLoad(options) {
    const { roomId, roomCode } = options
    this.setData({ roomId, roomCode })
    this.subscribeRoom()
  },

  onUnload() {
    this.unsubscribeRoom()
  },

  // 订阅房间数据实时更新
  subscribeRoom() {
    const db = wx.cloud.database()

    // 监听成员变化
    this.memberWatcher = db.collection('room_members')
      .where({ roomId: this.data.roomId })
      .watch({
        onChange: snapshot => {
          this.setData({ members: snapshot.docs })
        },
        onError: err => {
          console.error('监听失败', err)
        }
      })
  },

  // 取消订阅
  unsubscribeRoom() {
    if (this.memberWatcher) {
      this.memberWatcher.close()
    }
  },

  onMemberClick(e) {
    const openid = e.currentTarget.dataset.openid
    const member = this.data.members.find(m => m.openid === openid)

    // 不能对自己操作
    if (openid === app.globalData.openid) {
      wx.showToast({ title: '不能对自己操作', icon: 'none' })
      return
    }

    this.setData({ selectedMember: member })
  },

  showScoreDialog(e) {
    const action = e.currentTarget.dataset.action

    if (!this.data.selectedMember) {
      wx.showToast({ title: '请先选择玩家', icon: 'none' })
      return
    }

    this.setData({
      showScoreModal: true,
      scoreAction: action
    })
  },

  hideScoreDialog() {
    this.setData({
      showScoreModal: false,
      customScore: ''
    })
  },

  onCustomScoreInput(e) {
    this.setData({ customScore: e.detail.value })
  },

  submitScore(e) {
    const score = parseInt(e.currentTarget.dataset.score)
    this.doUpdateScore(score)
  },

  submitCustomScore() {
    const score = parseInt(this.data.customScore)
    if (!score || score <= 0) {
      wx.showToast({ title: '请输入有效分数', icon: 'none' })
      return
    }
    this.doUpdateScore(score)
  },

  doUpdateScore(score) {
    const { scoreAction, selectedMember, roomId } = this.data

    wx.showLoading({ title: '操作中...' })
    wx.cloud.callFunction({
      name: 'updateScore',
      data: {
        roomId,
        targetOpenid: selectedMember.openid,
        action: scoreAction,
        score
      },
      success: res => {
        wx.hideLoading()
        if (res.result.success) {
          this.hideScoreDialog()
          wx.showToast({ title: '操作成功', icon: 'success' })
        } else {
          wx.showToast({ title: res.result.error, icon: 'none' })
        }
      },
      fail: err => {
        wx.hideLoading()
        wx.showToast({ title: '操作失败', icon: 'none' })
      }
    })
  },

  undoLastOperation() {
    wx.showModal({
      title: '撤销',
      content: '确定撤销上一步操作吗？',
      success: res => {
        if (res.confirm) {
          this.doUndo()
        }
      }
    })
  },

  doUndo() {
    wx.showLoading({ title: '撤销中...' })
    wx.cloud.callFunction({
      name: 'undoScore',
      data: { roomId: this.data.roomId },
      success: res => {
        wx.hideLoading()
        if (res.result.success) {
          wx.showToast({ title: '已撤销', icon: 'success' })
        } else {
          wx.showToast({ title: res.result.error, icon: 'none' })
        }
      },
      fail: err => {
        wx.hideLoading()
        wx.showToast({ title: '撤销失败', icon: 'none' })
      }
    })
  },

  personalSettle() {
    wx.showModal({
      title: '个人结算',
      content: '确认本人已结算？',
      success: res => {
        if (res.confirm) {
          this.doSettle()
        }
      }
    })
  },

  doSettle() {
    wx.showLoading({ title: '结算中...' })
    wx.cloud.callFunction({
      name: 'settlePersonal',
      data: { roomId: this.data.roomId },
      success: res => {
        wx.hideLoading()
        if (res.result.success) {
          const { netChange, direction } = res.result
          let message = direction === 'win' ? '你赢了' : '你输了'
          message += Math.abs(netChange) + '分'
          wx.showModal({
            title: '结算结果',
            content: message,
            showCancel: false
          })
        } else {
          wx.showToast({ title: res.result.error, icon: 'none' })
        }
      },
      fail: err => {
        wx.hideLoading()
        wx.showToast({ title: '结算失败', icon: 'none' })
      }
    })
  },

  resetGame() {
    wx.showModal({
      title: '新开一局',
      content: '确定清空所有分数，重新开始吗？',
      success: res => {
        if (res.confirm) {
          this.doReset()
        }
      }
    })
  },

  doReset() {
    wx.showLoading({ title: '重置中...' })
    wx.cloud.callFunction({
      name: 'resetGame',
      data: { roomId: this.data.roomId },
      success: res => {
        wx.hideLoading()
        if (res.result.success) {
          wx.showToast({ title: '已重置', icon: 'success' })
        } else {
          wx.showToast({ title: res.result.error, icon: 'none' })
        }
      },
      fail: err => {
        wx.hideLoading()
        wx.showToast({ title: '重置失败', icon: 'none' })
      }
    })
  },

  showLogs() {
    wx.navigateTo({
      url: `/pages/logs/logs?roomId=${this.data.roomId}`
    })
  }
})
