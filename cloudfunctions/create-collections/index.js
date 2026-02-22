// cloudfunctions/create-collections/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const db = cloud.database()

  try {
    // 创建 rooms 集合
    await db.createCollection('rooms')

    // 创建 room_members 集合
    await db.createCollection('room_members')

    // 创建 score_logs 集合
    await db.createCollection('score_logs')

    return { success: true }
  } catch (err) {
    return { success: false, error: err }
  }
}
