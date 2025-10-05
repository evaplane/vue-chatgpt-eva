/*
 * @Author: liy54 liy@54mingyuanyun.com
 * @Date: 2025-10-04 15:48:21
 * @LastEditors: liy54 liy@54mingyuanyun.com
 * @LastEditTime: 2025-10-04 19:46:00
 * @FilePath: /vue-chatgpt-eva/service/src/chatgpt/type.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import type {ChatMessage} from 'chatgpt'
import type fetch from 'node-fetch'

export interface RequestOptions {
  message: string
  lastContext?: { conversationId?: string; parentMessageId?: string }
  process?: (chat: ChatMessage) => void
  systemMessage?: string
  temperature?: number
  top_p?: number
}

export interface SetProxyOptions {
  fetch?: typeof fetch
}

export interface UsageResponse {
  total_usage: number
}