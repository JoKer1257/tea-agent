// AI 服务 - 处理与后端 AI 接口的通信
import { fetchWithAuth } from './api'

class AIService {
  constructor() {
    this.baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1'
  }

  /**
   * 发送消息到 AI 聊天接口
   * @param {string} message - 用户消息
   * @param {Function} onChunk - 流式数据回调
   * @param {Function} onComplete - 完成回调
   * @param {Function} onError - 错误回调
   */
  async chat(message, onChunk, onComplete, onError) {
    try {
      const response = await fetch(`${this.baseURL}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify({
          message: message,
          openid: this.getOpenId(), // 从本地存储获取 openid
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        
        if (done) {
          onComplete?.()
          break
        }

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || '' // 保留最后一个不完整的行

        for (const line of lines) {
          if (line.trim() === '') continue
          
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim()
            
            if (data === '[DONE]') {
              onComplete?.()
              return
            }

            try {
              const parsed = JSON.parse(data)
              onChunk?.(parsed)
            } catch (e) {
              console.warn('Failed to parse SSE data:', data)
            }
          }
        }
      }
    } catch (error) {
      console.error('AI Chat Error:', error)
      onError?.(error)
    }
  }

  /**
   * 获取用户 openid（从本地存储或 cookie）
   */
  getOpenId() {
    // 优先从 localStorage 获取
    let openid = localStorage.getItem('openid')
    
    if (!openid) {
      // 从 cookie 获取
      const cookies = document.cookie.split(';')
      for (const cookie of cookies) {
        const [name, value] = cookie.trim().split('=')
        if (name === 'openid') {
          openid = value
          break
        }
      }
    }
    
    return openid || 'dev_user_' + Date.now() // 开发模式返回模拟 openid
  }

  /**
   * 检查今日 AI 使用次数
   */
  async checkDailyLimit() {
    try {
      const response = await fetchWithAuth(`${this.baseURL}/ai/limit`)
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Check AI limit error:', error)
      return { remaining: 10, used: 0, limit: 10 } // 默认限制
    }
  }

  /**
   * 获取 AI 对话历史
   */
  async getChatHistory(page = 1, limit = 20) {
    try {
      const response = await fetchWithAuth(`${this.baseURL}/ai/history?page=${page}&limit=${limit}`)
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Get chat history error:', error)
      return { sessions: [], total: 0 }
    }
  }

  /**
   * 清除对话历史
   */
  async clearHistory() {
    try {
      const response = await fetchWithAuth(`${this.baseURL}/ai/history`, {
        method: 'DELETE'
      })
      return response.ok
    } catch (error) {
      console.error('Clear history error:', error)
      return false
    }
  }
}

// 创建单例实例
const aiService = new AIService()

export default aiService
