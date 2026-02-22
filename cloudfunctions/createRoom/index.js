const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

// 生成6位随机房间号
function generateRoomCode() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  try {
    // 生成唯一房间号
    let roomCode
    let exists = true
    while (exists) {
      roomCode = generateRoomCode()
      const check = await db.collection('rooms').where({
        roomCode
      }).get()
      exists = check.data.length > 0
    }

    // 创建房间
    const roomRes = await db.collection('rooms').add({
      data: {
        roomCode,
        ownerOpenid: openid,
        gameType: '娱乐计分',
        status: 'active',
        createdAt: db.serverDate(),
        updatedAt: db.serverDate()
      }
    })

    // 房主自动加入房间
    await db.collection('room_members').add({
      data: {
        roomId: roomRes._id,
        openid,
        nickName: '房主',
        avatarUrl: '',
        score: 0,
        isSettled: false,
        joinedAt: db.serverDate()
      }
    })

    return {
      success: true,
      roomId: roomRes._id,
      roomCode
    }
  } catch (err) {
    return { success: false, error: err.message }
  }
}
