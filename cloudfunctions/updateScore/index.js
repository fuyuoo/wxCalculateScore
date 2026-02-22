const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { roomId, targetOpenid, action, score } = event

  // 参数校验
  if (!roomId || !targetOpenid || !action || !score) {
    return { success: false, error: '参数不完整' }
  }

  if (![1, 2, 5, 10, 20].includes(score) && (score < 1 || score > 100)) {
    return { success: false, error: '分数超出范围' }
  }

  try {
    // 校验操作者在房间中
    const operatorRes = await db.collection('room_members').where({
      roomId,
      openid
    }).get()

    if (operatorRes.data.length === 0) {
      return { success: false, error: '您不在该房间内' }
    }

    // 获取目标玩家当前分数
    const targetRes = await db.collection('room_members').where({
      roomId,
      openid: targetOpenid
    }).get()

    if (targetRes.data.length === 0) {
      return { success: false, error: '目标玩家不在房间内' }
    }

    const targetMember = targetRes.data[0]
    const previousScore = targetMember.score
    const newScore = action === 'add'
      ? previousScore + score
      : previousScore - score

    // 更新分数
    await db.collection('room_members').where({
      _id: targetMember._id
    }).update({
      data: {
        score: newScore,
        isSettled: false  // 重新计分后取消结算状态
      }
    })

    // 记录日志
    await db.collection('score_logs').add({
      data: {
        roomId,
        operatorOpenid: openid,
        targetOpenid,
        action,
        score,
        previousScore,
        newScore,
        createdAt: db.serverDate()
      }
    })

    return { success: true }
  } catch (err) {
    return { success: false, error: err.message }
  }
}
