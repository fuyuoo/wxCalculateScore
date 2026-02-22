# 亲友娱乐计分小程序 MVP 实施计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 实现MVP版本：创建/加入房间、实时计分、个人结算、操作日志、一键新开一局

**Architecture:** 微信原生小程序 + 微信云开发，前端仅做交互，核心逻辑全在云函数

**Tech Stack:** 微信小程序原生开发、微信云开发（云函数、云数据库、云存储）

---

## 实施概览

| 阶段 | 内容 | 预估任务数 |
|------|------|------------|
| Phase 1 | 项目初始化 | 8 |
| Phase 2 | 房间管理 | 12 |
| Phase 3 | 计分功能 | 10 |
| Phase 4 | 结算功能 | 6 |
| Phase 5 | 合规声明 | 4 |
| Phase 6 | 测试优化 | 4 |

---

## Phase 1: 项目初始化

### Task 1: 创建小程序项目

**Files:**
- 创建: `project.config.json`
- 创建: `app.json`
- 创建: `app.js`
- 创建: `app.wxss`

**Step 1: 创建 project.config.json**

```json
{
  "description": "亲友娱乐计分小程序",
  "packOptions": {
    "ignore": []
  },
  "setting": {
    "bundle": false,
    "userConfirmedBundleSwitch": false,
    "urlCheck": true,
    "scopeDataCheck": false,
    "coverView": true,
    "es6": true,
    "postcss": true,
    "compileHotReLoad": false,
    "lazyloadPlaceholderEnable": false,
    "preloadBackgroundData": false,
    "minified": true,
    "autoAudits": false,
    "newFeature": false,
    "uglifyFileName": false,
    "uploadWithSourceMap": true,
    "useIsolateContext": true,
    "nodeModules": false,
    "enhance": true,
    "useMultiFrameRuntime": true,
    "useApiHook": true,
    "useApiHostProcess": true,
    "showShadowRootInWxmlPanel": true,
    "packNpmManually": false,
    "enableEngineNative": false,
    "packNpmRelationList": [],
    "minifyWXSS": true,
    "showES6CompileOption": false,
    "minifyWXML": true,
    "babelSetting": {
      "ignore": [],
      "disablePlugins": [],
      "outputPath": ""
    }
  },
  "compileType": "miniprogram",
  "libVersion": "3.3.4",
  "appid": "wxxxxxxxx",  // TODO: 填写实际appid
  "projectname": "wxCalculateScore",
  "condition": {}
}
```

**Step 2: 创建 app.json**

```json
{
  "pages": [
    "pages/index/index",
    "pages/room/room",
    "pages/logs/logs"
  ],
  "window": {
    "backgroundTextStyle": "light",
    "navigationBarBackgroundColor": "#1890ff",
    "navigationBarTitleText": "亲友计分",
    "navigationBarTextStyle": "white"
  },
  "sitemapLocation": "sitemap.json",
  "style": "v2"
}
```

**Step 3: 创建 app.js**

```javascript
App({
  onLaunch() {
    // 初始化云开发
    if (wx.cloud) {
      wx.cloud.init({
        env: 'your-env-id',  // TODO: 填写实际云开发环境ID
        traceUser: true
      })
    }
  },
  globalData: {
    userInfo: null,
    openid: ''
  }
})
```

**Step 4: 创建 app.wxss**

```css
page {
  background-color: #f5f5f5;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Helvetica, Segoe UI, Arial, Roboto, 'PingFang SC', 'miui', 'Hiragino Sans GB', 'Microsoft Yahei', sans-serif;
}

.container {
  padding: 20rpx;
}

.btn-primary {
  background-color: #1890ff;
  color: white;
  border-radius: 8rpx;
  padding: 20rpx 40rpx;
  text-align: center;
  font-size: 30rpx;
}

.btn-primary:active {
  background-color: #096dd9;
}
```

**Step 5: Commit**

```bash
git add project.config.json app.json app.js app.wxss
git commit -m "chore: 初始化小程序项目基础结构"
```

---

### Task 2: 创建sitemap.json

**Files:**
- 创建: `sitemap.json`

**Step 1: 创建 sitemap.json**

```json
{
  "desc": "关于本文件的更多信息，请参考文档 https://developers.weixin.qq.com/miniprogram/dev/framework/sitemap.html",
  "rules": [{
    "action": "allow",
    "page": "*"
  }]
}
```

**Step 2: Commit**

```bash
git add sitemap.json
git commit -chore: 添加sitemap配置
```

---

### Task 3: 创建云开发数据库集合

**Files:**
- 创建: `cloudfunctions/create-collections/index.js`

**Step 1: 创建云函数 create-collections**

```javascript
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
```

**Step 2: 创建云函数配置 package.json**

```json
{
  "name": "create-collections",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

**Step 3: 在微信开发者工具上传部署云函数**

Step 4: 调用云函数创建集合

**Step 5: Commit**

```bash
git add cloudfunctions/
git commit -m "feat: 添加云开发数据库集合创建云函数"
```

---

### Task 4: 配置数据库索引

**Files:**
- Modify: 云数据库控制台操作（无代码）

**Step 1: 在云开发控制台创建索引**

| 集合 | 索引字段 | 类型 |
|------|----------|------|
| rooms | roomCode | 唯一索引 |
| room_members | roomId, openid | 复合索引 |
| score_logs | roomId, createdAt | 复合索引 |

**Step 2: Commit**

```bash
git commit -m "chore: 配置数据库索引"
```

---

### Task 5: 创建首页

**Files:**
- 创建: `pages/index/index.wxml`
- 创建: `pages/index/index.wxss`
- 创建: `pages/index/index.js`

**Step 1: 创建 index.wxml**

```html
<view class="container">
  <view class="header">
    <text class="title">亲友娱乐计分</text>
    <text class="subtitle">仅用于亲友线下健康娱乐，严禁用于赌博及非法活动</text>
  </view>

  <view class="actions">
    <button class="btn-primary" bindtap="createRoom">创建房间</button>
    <button class="btn-secondary" bindtap="showJoinDialog">加入房间</button>
  </view>

  <!-- 加入房间弹窗 -->
  <view class="modal" wx:if="{{showJoinModal}}">
    <view class="modal-mask" bindtap="hideJoinDialog"></view>
    <view class="modal-content">
      <text class="modal-title">输入房间号加入</text>
      <input class="input" placeholder="请输入6位房间号" maxlength="6" bindinput="onRoomCodeInput" />
      <view class="modal-actions">
        <button bindtap="hideJoinDialog">取消</button>
        <button class="btn-primary" bindtap="joinRoom">加入</button>
      </view>
    </view>
  </view>
</view>
```

**Step 2: 创建 index.wxss**

```css
.header {
  text-align: center;
  padding: 100rpx 0;
}

.title {
  font-size: 48rpx;
  font-weight: bold;
  color: #333;
  display: block;
}

.subtitle {
  font-size: 24rpx;
  color: #999;
  display: block;
  margin-top: 20rpx;
}

.actions {
  padding: 40rpx;
}

.btn-secondary {
  background-color: white;
  color: #1890ff;
  border: 2rpx solid #1890ff;
  border-radius: 8rpx;
  padding: 20rpx 40rpx;
  text-align: center;
  font-size: 30rpx;
  margin-top: 20rpx;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
}

.modal-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
}

.modal-content {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  border-radius: 16rpx;
  padding: 40rpx;
  width: 80%;
}

.modal-title {
  font-size: 32rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 30rpx;
  text-align: center;
}

.input {
  border: 2rpx solid #ddd;
  border-radius: 8rpx;
  padding: 20rpx;
  font-size: 32rpx;
  text-align: center;
  letter-spacing: 8rpx;
}

.modal-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 40rpx;
}
```

**Step 3: 创建 index.js**

```javascript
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
```

**Step 4: Commit**

```bash
git add pages/index/
git commit -feat: 添加首页和创建/加入房间功能
```

---

### Task 6: 创建 getOpenid 云函数

**Files:**
- 创建: `cloudfunctions/getOpenid/index.js`
- 创建: `cloudfunctions/getOpenid/package.json`

**Step 1: 创建 getOpenid/index.js**

```javascript
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  return {
    openid: wxContext.OPENID,
    appid: wxContext.APPID,
    unionid: wxContext.UNIONID
  }
}
```

**Step 2: 创建 package.json**

```json
{
  "name": "getOpenid",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

**Step 3: Commit**

```bash
git add cloudfunctions/getOpenid/
git commit -feat: 添加获取openid云函数
```

---

### Task 7: 创建 createRoom 云函数

**Files:**
- 创建: `cloudfunctions/createRoom/index.js`
- 创建: `cloudfunctions/createRoom/package.json`

**Step 1: 创建 createRoom/index.js**

```javascript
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
```

**Step 2: 创建 package.json**

```json
{
  "name": "createRoom",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

**Step 3: Commit**

```bash
git add cloudfunctions/createRoom/
git commit -feat: 添加创建房间云函数
```

---

### Task 8: 创建 joinRoom 云函数

**Files:**
- 创建: `cloudfunctions/joinRoom/index.js`
- 创建: `cloudfunctions/joinRoom/package.json`

**Step 1: 创建 joinRoom/index.js**

```javascript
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
```

**Step 2: 创建 package.json**

```json
{
  "name": "joinRoom",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

**Step 3: Commit**

```bash
git add cloudfunctions/joinRoom/
git commit -feat: 添加加入房间云函数
```

---

## Phase 2: 房间管理

### Task 9: 创建房间页面

**Files:**
- 创建: `pages/room/room.wxml`
- 创建: `pages/room/room.wxss`
- 创建: `pages/room/room.js`

**Step 1: 创建 room.wxml**

```html
<view class="room-container">
  <view class="room-header">
    <text class="room-code">房间号: {{roomCode}}</text>
    <text class="disclaimer">仅用于亲友线下健康娱乐</text>
  </view>

  <view class="members-list">
    <view class="member-card" wx:for="{{members}}" wx:key="openid" bindtap="onMemberClick" data-openid="{{item.openid}}">
      <image class="avatar" src="{{item.avatarUrl || '/assets/default-avatar.png'}}"></image>
      <text class="nickname">{{item.nickName}}</text>
      <text class="score {{item.score > 0 ? 'positive' : item.score < 0 ? 'negative' : ''}}">{{item.score > 0 ? '+' : ''}}{{item.score}}</text>
      <text class="settled-tag" wx:if="{{item.isSettled}}">已结算</text>
    </view>
  </view>

  <view class="actions">
    <button class="btn-action" bindtap="showScoreDialog" data-action="add">加分</button>
    <button class="btn-action btn-danger" bindtap="showScoreDialog" data-action="subtract">减分</button>
    <button class="btn-action btn-warning" bindtap="undoLastOperation">撤销</button>
  </view>

  <view class="bottom-actions">
    <button class="btn-settle" bindtap="personalSettle">我已结算</button>
    <button class="btn-reset" bindtap="resetGame">新开一局</button>
  </view>

  <view class="footer">
    <button class="btn-link" bindtap="showLogs">查看操作日志</button>
  </view>

  <!-- 计分弹窗 -->
  <view class="modal" wx:if="{{showScoreModal}}">
    <view class="modal-mask" bindtap="hideScoreDialog"></view>
    <view class="modal-content">
      <text class="modal-title">选择分数</text>
      <text class="selected-member">当前操作: {{selectedMember.nickName}}</text>
      <view class="score-buttons">
        <button wx:for="{{scoreOptions}}" wx:key="*this" bindtap="submitScore" data-score="{{item}}">
          {{scoreAction === 'add' ? '+' : '-'}}{{item}}
        </button>
      </view>
      <input class="input" type="number" placeholder="自定义分数" bindinput="onCustomScoreInput" />
      <button class="btn-primary" bindtap="submitCustomScore">确认</button>
    </view>
  </view>
</view>
```

**Step 2: 创建 room.wxss**

```css
.room-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 20rpx;
}

.room-header {
  background: white;
  padding: 30rpx;
  border-radius: 16rpx;
  text-align: center;
  margin-bottom: 20rpx;
}

.room-code {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  display: block;
}

.disclaimer {
  font-size: 22rpx;
  color: #999;
  display: block;
  margin-top: 10rpx;
}

.members-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.member-card {
  width: calc(50% - 10rpx);
  background: white;
  border-radius: 16rpx;
  padding: 30rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: #eee;
}

.nickname {
  font-size: 28rpx;
  margin-top: 10rpx;
  color: #333;
}

.score {
  font-size: 40rpx;
  font-weight: bold;
  margin-top: 10rpx;
}

.score.positive {
  color: #ff4d4f;
}

.score.negative {
  color: #52c41a;
}

.settled-tag {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  font-size: 20rpx;
  color: #999;
  background: #f5f5f5;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
}

.actions {
  display: flex;
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.btn-action {
  flex: 1;
  background: #1890ff;
  color: white;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.btn-danger {
  background: #ff4d4f;
}

.btn-warning {
  background: #faad14;
}

.bottom-actions {
  display: flex;
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.btn-settle {
  flex: 1;
  background: #52c41a;
  color: white;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.btn-reset {
  flex: 1;
  background: #722ed1;
  color: white;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.footer {
  text-align: center;
}

.btn-link {
  background: transparent;
  color: #1890ff;
  font-size: 26rpx;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
}

.modal-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
}

.modal-content {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  border-radius: 16rpx;
  padding: 40rpx;
  width: 80%;
}

.modal-title {
  font-size: 32rpx;
  font-weight: bold;
  display: block;
  text-align: center;
}

.selected-member {
  display: block;
  text-align: center;
  color: #666;
  margin: 20rpx 0;
}

.score-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
  justify-content: center;
  margin-bottom: 20rpx;
}

.score-buttons button {
  width: 120rpx;
  font-size: 28rpx;
}

.input {
  border: 2rpx solid #ddd;
  border-radius: 8rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
  text-align: center;
}
```

**Step 3: 创建 room.js**

```javascript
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
```

**Step 4: Commit**

```bash
git add pages/room/
git commit -feat: 添加房间页面
```

---

### Task 10: 创建 updateScore 云函数

**Files:**
- 创建: `cloudfunctions/updateScore/index.js`
- 创建: `cloudfunctions/updateScore/package.json`

**Step 1: 创建 updateScore/index.js**

```javascript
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
```

**Step 2: 创建 package.json**

```json
{
  "name": "updateScore",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

**Step 3: Commit**

```bash
git add cloudfunctions/updateScore/
git commit -feat: 添加计分云函数
```

---

### Task 11: 创建 undoScore 云函数

**Files:**
- 创建: `cloudfunctions/undoScore/index.js`
- 创建: `cloudfunctions/undoScore/package.json`

**Step 1: 创建 undoScore/index.js**

```javascript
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
```

**Step 2: 创建 package.json**

```json
{
  "name": "undoScore",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

**Step 3: Commit**

```bash
git add cloudfunctions/undoScore/
git commit -feat: 添加撤销操作云函数
```

---

### Task 12: 创建 settlePersonal 云函数

**Files:**
- 创建: `cloudfunctions/settlePersonal/index.js`
- 创建: `cloudfunctions/settlePersonal/package.json`

**Step 1: 创建 settlePersonal/index.js**

```javascript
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
```

**Step 2: 创建 package.json**

```json
{
  "name": "settlePersonal",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

**Step 3: Commit**

```bash
git add cloudfunctions/settlePersonal/
git commit -feat: 添加个人结算云函数
```

---

### Task 13: 创建 resetGame 云函数

**Files:**
- 创建: `cloudfunctions/resetGame/index.js`
- 创建: `cloudfunctions/resetGame/package.json`

**Step 1: 创建 resetGame/index.js**

```javascript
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
```

**Step 2: 创建 package.json**

```json
{
  "name": "resetGame",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

**Step 3: Commit**

```bash
git add cloudfunctions/resetGame/
git commit -feat: 添加新开一局云函数
```

---

### Task 14: 创建操作日志页面

**Files:**
- 创建: `pages/logs/logs.wxml`
- 创建: `pages/logs/logs.wxss`
- 创建: `pages/logs/logs.js`

**Step 1: 创建 logs.wxml**

```html
<view class="logs-container">
  <view class="header">
    <text class="title">操作日志</text>
  </view>

  <view class="logs-list">
    <view class="log-item" wx:for="{{logs}}" wx:key="_id">
      <text class="log-time">{{item.time}}</text>
      <text class="log-content">
        {{item.operatorNickName}} {{item.action === 'add' ? '给' : '减'}}
        {{item.targetNickName}} {{item.action === 'add' ? '+' : '-'}}{{item.score}}分
        ({{item.previousScore}} → {{item.newScore}})
      </text>
    </view>
    <view class="empty" wx:if="{{logs.length === 0}}">
      <text>暂无操作记录</text>
    </view>
  </view>
</view>
```

**Step 2: 创建 logs.wxss**

```css
.logs-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 20rpx;
}

.header {
  background: white;
  padding: 30rpx;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  text-align: center;
}

.title {
  font-size: 32rpx;
  font-weight: bold;
}

.logs-list {
  background: white;
  border-radius: 16rpx;
}

.log-item {
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
  display: flex;
  flex-direction: column;
}

.log-time {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 10rpx;
}

.log-content {
  font-size: 28rpx;
  color: #333;
}

.empty {
  padding: 100rpx;
  text-align: center;
  color: #999;
}
```

**Step 3: 创建 logs.js**

```javascript
Page({
  data: {
    roomId: '',
    logs: []
  },

  onLoad(options) {
    const { roomId } = options
    this.setData({ roomId })
    this.loadLogs()
  },

  loadLogs() {
    wx.showLoading({ title: '加载中...' })
    wx.cloud.callFunction({
      name: 'getScoreLogs',
      data: { roomId: this.data.roomId },
      success: res => {
        wx.hideLoading()
        if (res.result.success) {
          this.setData({ logs: res.result.logs })
        }
      },
      fail: err => {
        wx.hideLoading()
      }
    })
  }
})
```

**Step 4: Commit**

```bash
git add pages/logs/
git commit -feat: 添加操作日志页面
```

---

### Task 15: 创建 getScoreLogs 云函数

**Files:**
- 创建: `cloudfunctions/getScoreLogs/index.js`
- 创建: `cloudfunctions/getScoreLogs/package.json`

**Step 1: 创建 getScoreLogs/index.js**

```javascript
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
```

**Step 2: 创建 package.json**

```json
{
  "name": "getScoreLogs",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

**Step 3: Commit**

```bash
git add cloudfunctions/getScoreLogs/
git commit -feat: 添加获取操作日志云函数
```

---

### Task 16: 添加默认头像资源

**Files:**
- 创建: `assets/default-avatar.png`

**Step 1: 创建占位文件（实际需要替换为真实图片）**

创建 `assets` 目录并添加占位说明文件

**Step 2: Commit**

```bash
git add assets/
git commit -chore: 添加资源文件
```

---

## Phase 5: 合规声明

### Task 17: 添加用户协议弹窗

**Files:**
- Modify: `pages/index/index.js`

**Step 1: 修改 index.js 添加协议弹窗**

```javascript
// 在 onLoad 中添加
onLoad() {
  this.checkAgreement()
},

checkAgreement() {
  const agreed = wx.getStorageSync('agreedToTerms')
  if (!agreed) {
    this.showAgreementDialog()
  }
  this.getUserInfo()
},

showAgreementDialog() {
  wx.showModal({
    title: '用户协议与隐私政策',
    content: '本工具仅用于亲友线下健康娱乐计分，严禁用于赌博、非法交易、违法违规活动。用户违规使用产生的所有后果，由用户自行承担，与开发者无关。',
    confirmText: '同意',
    cancelText: '不同意',
    success: res => {
      if (res.confirm) {
        wx.setStorageSync('agreedToTerms', true)
      } else {
        wx.showToast({ title: '需要同意协议才能使用', icon: 'none' })
        setTimeout(() => {
          wx.exitMiniProgram()
        }, 1500)
      }
    }
  })
}
```

**Step 2: Commit**

```bash
git add pages/index/index.js
git commit -feat: 添加用户协议弹窗
```

---

### Task 18: 添加首页免责声明

**Files:**
- Modify: `pages/index/index.wxml`

**Step 1: 在首页添加固定免责声明**

在页面底部添加免责声明文字

**Step 2: Commit**

```bash
git add pages/index/index.wxml
git commit -feat: 添加首页免责声明
```

---

### Task 19: 添加房间页免责声明

**Files:**
- Modify: `pages/room/room.wxml`

**Step 1: 确保房间页显示免责声明**

已在 room.wxml 中包含 disclaimer

**Step 2: Commit**

无需额外提交

---

### Task 20: 配置小程序信息

**Files:**
- Modify: 微信公众平台操作（无代码）

**Step 1: 在微信公众平台配置**

- 设置小程序名称、简介（使用中性词）
- 提交审核

**Step 2: Commit**

```bash
git commit -chore: 提交审核
```

---

## Phase 6: 测试优化

### Task 21: 本地测试

**Files:**
- 测试: 全部功能

**Step 1: 使用微信开发者工具测试**

1. 创建房间
2. 加入房间
3. 加分/减分
4. 撤销操作
5. 个人结算
6. 新开一局
7. 查看日志

**Step 2: Commit**

```bash
git commit -test: 添加测试
```

---

### Task 22: 修复问题

**Files:**
- Fix: 发现的问题

**Step 1: 修复测试中发现的问题**

**Step 2: Commit**

```bash
git commit -fix: 修复测试问题
```

---

### Task 23: 性能优化

**Files:**
- Optimize: `pages/room/room.js`

**Step 1: 优化实时订阅逻辑**

**Step 2: Commit**

```bash
git commit -perf: 优化性能
```

---

### Task 24: 部署上线

**Files:**
- Deploy: 微信公众平台

**Step 1: 上传代码**

在微信开发者工具点击上传

**Step 2: 提交审核**

在微信公众平台提交审核

**Step 3: Commit**

```bash
git commit -release: 部署上线
```

---

## 总结

**总任务数**: 24个任务

**下一步**:
1. 在微信开发者工具创建小程序项目
2. 按照任务顺序逐个实现
3. 测试通过后提交审核

---

**Plan complete and saved to `docs/plans/2026-02-22-计分小程序-mvp-implementation.md`**

Two execution options:

1. **Subagent-Driven (this session)** - I dispatch fresh subagent per task, review between tasks, fast iteration

2. **Parallel Session (separate)** - Open new session with executing-plans, batch execution with checkpoints

Which approach?
