const { archiveUrl } = require('../../config.js')

Page({
  data: {
    archiveUrl
  },

  onShareAppMessage() {
    return {
      title: 'Rolodex Recipe Archive',
      path: '/pages/archive/index'
    }
  },

  onShareTimeline() {
    return {
      title: 'Rolodex Recipe Archive',
      query: ''
    }
  }
})
