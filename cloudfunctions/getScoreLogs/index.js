const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

exports.main = async (event, context) => {
  const { roomId } = event

  if (!roomId) {
    return { success: false, error: '参数不完整' }
  }

  try {
    // 获取所有操作记录
    const logsRes = await db.collection('score_logs')
      .where({ roomId })
      .orderBy('createdAt', 'desc')
      .limit(100)
      .get()

    // 获取所有成员信息用于显示昵称
    const membersRes = await db.collection('room_members')
      .where({ roomId })
      .get()

    const membersMap = {}
    membersRes.data.forEach(m => {
      membersMap[m.openid] = m.nickName
    })

    // 格式化日志
    const logs = logsRes.data.map(log => ({
      ...log,
      operatorNickName: membersMap[log.operatorOpenid] || '未知',
      targetNickName: membersMap[log.targetOpenid] || '未知',
      time: new Date(log.createdAt).toLocaleString()
    }))

    return { success: true, logs }
  } catch (err) {
    return { success: false, error: err.message }
  }
}
