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
    // 获取用户信息
    const userRes = await db.collection('room_members').where({
      roomId,
      openid
    }).get()

    if (userRes.data.length === 0) {
      return { success: false, error: '您不在该房间内' }
    }

    const user = userRes.data[0]

    // 标记为已结算
    await db.collection('room_members').where({
      _id: user._id
    }).update({
      data: {
        isSettled: true
      }
    })

    // 计算净赢/净输
    const netChange = user.score
    const direction = netChange >= 0 ? 'win' : 'lose'

    return {
      success: true,
      netChange,
      direction
    }
  } catch (err) {
    return { success: false, error: err.message }
  }
}
