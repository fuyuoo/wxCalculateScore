const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { roomCode } = event

  // 参数校验
  if (!roomCode || !/^\d{6}$/.test(roomCode)) {
    return { success: false, error: '房间号格式错误' }
  }

  try {
    // 查找房间
    const roomRes = await db.collection('rooms').where({ roomCode }).get()
    if (roomRes.data.length === 0) {
      return { success: false, error: '房间不存在' }
    }

    const room = roomRes.data[0]
    if (room.status === 'settled') {
      return { success: false, error: '房间已结算，请联系房主新开一局' }
    }

    // 检查是否已在房间中
    const memberRes = await db.collection('room_members').where({
      roomId: room._id,
      openid
    }).get()

    if (memberRes.data.length > 0) {
      return { success: true, roomId: room._id, roomCode }
    }

    // 检查房间人数上限（MVP暂定4人）
    const countRes = await db.collection('room_members').where({
      roomId: room._id
    }).count()

    if (countRes.total >= 4) {
      return { success: false, error: '房间人数已达上限（4人）' }
    }

    // 获取用户信息
    const userInfo = await cloud.getUserInfo({
      ctx: wxContext
    })

    // 加入房间
    await db.collection('room_members').add({
      data: {
        roomId: room._id,
        openid,
        nickName: userInfo.userInfo.nickName || '玩家',
        avatarUrl: userInfo.userInfo.avatarUrl || '',
        score: 0,
        isSettled: false,
        joinedAt: db.serverDate()
      }
    })

    return {
      success: true,
      roomId: room._id,
      roomCode
    }
  } catch (err) {
    return { success: false, error: err.message }
  }
}
