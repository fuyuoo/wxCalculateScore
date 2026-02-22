const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { roomId } = event

  if (!roomId) {
    return { success: false, error: '参数不完整' }
  }

  try {
    // 获取房间信息
    const roomRes = await db.collection('rooms').doc(roomId).get()
    const room = roomRes.data

    // 校验权限：只有房主可以重置
    if (room.ownerOpenid !== openid) {
      return { success: false, error: '只有房主可以新开一局' }
    }

    // 重置所有成员分数和结算状态
    const membersRes = await db.collection('room_members').where({
      roomId
    }).get()

    for (const member of membersRes.data) {
      await db.collection('room_members').doc(member._id).update({
        data: {
          score: 0,
          isSettled: false
        }
      })
    }

    // 清空计分日志
    await db.collection('score_logs').where({
      roomId
    }).remove()

    // 重置房间状态
    await db.collection('rooms').doc(roomId).update({
      data: {
        status: 'active',
        updatedAt: db.serverDate()
      }
    })

    return { success: true }
  } catch (err) {
    return { success: false, error: err.message }
  }
}
