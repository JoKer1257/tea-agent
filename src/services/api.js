// 基础 API 服务
import {
  clearConsumerWechatAuthSession,
  createConsumerWechatAuthHeaders
} from '../core/auth/consumerWechatAuth.js'

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

/**
 * 带认证的 fetch 请求
 */
export async function fetchWithAuth(url, options = {}) {
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...createConsumerWechatAuthHeaders(),
      ...options.headers,
    },
    credentials: 'include', // 包含 cookies
    ...options,
  }

  const response = await fetch(`${baseURL}${url}`, config)
  
  if (!response.ok) {
    // 如果是 401 未授权，可能是 token 过期
    if (response.status === 401) {
      // 清除本地存储的用户信息
      clearConsumerWechatAuthSession()
      // 可以在这里跳转到登录页
      window.location.href = '/login'
    }
    
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  return response
}

/**
 * GET 请求
 */
export async function get(url, params = {}) {
  const searchParams = new URLSearchParams(params)
  const urlWithParams = searchParams.toString() ? `${url}?${searchParams}` : url
  return fetchWithAuth(urlWithParams)
}

/**
 * POST 请求
 */
export async function post(url, data = {}) {
  return fetchWithAuth(url, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

/**
 * PUT 请求
 */
export async function put(url, data = {}) {
  return fetchWithAuth(url, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

/**
 * DELETE 请求
 */
export async function del(url) {
  return fetchWithAuth(url, {
    method: 'DELETE',
  })
}

/**
 * 上传文件
 */
export async function upload(url, formData) {
  return fetchWithAuth(url, {
    method: 'POST',
    headers: {}, // 不设置 Content-Type，让浏览器自动设置
    body: formData,
  })
}
