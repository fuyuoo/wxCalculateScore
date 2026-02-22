const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { roomId } = event

  if (!roomId) {
    return { success: false, error: '参数不完整' }
  }

  try {
    // 获取最后一条操作记录
    const logsRes = await db.collection('score_logs')
      .where({ roomId })
      .orderBy('createdAt', 'desc')
      .limit(1)
      .get()

    if (logsRes.data.length === 0) {
      return { success: false, error: '没有可撤销的操作' }
    }

    const lastLog = logsRes.data[0]

    // 只能撤销自己的操作
    if (lastLog.operatorOpenid !== openid) {
      return { success: false, error: '只能撤销自己的操作' }
    }

    // 恢复目标玩家分数
    await db.collection('room_members').where({
      roomId,
      openid: lastLog.targetOpenid
    }).update({
      data: {
        score: lastLog.previousScore
      }
    })

    // 删除该操作记录
    await db.collection('score_logs').doc(lastLog._id).remove()

    return { success: true }
  } catch (err) {
    return { success: false, error: err.message }
  }
}
