import 'server-only'
import os from 'node:os'
import type { z } from 'zod'
import {
  chatCompletionResponseSchema,
  embeddingsResponseSchema
} from '@/lib/validations/llm-gateway'

export const EMBEDDING_MODEL = 'qwen3-embedding:0.6b'
export const CHAT_MODEL = 'gemma4:12b'

const EMBEDDING_TIMEOUT_MS = 15_000
const CHAT_TIMEOUT_MS = 60_000
const HEALTH_CHECK_TIMEOUT_MS = 3_000
const GATEWAY_TAG_MAX_LENGTH = 64

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export class LlmGatewayError extends Error {
  name = 'LlmGatewayError'
}

function localUserName() {
  try {
    return os.userInfo().username || 'unknown'
  } catch {
    return 'unknown'
  }
}

export function getGatewayTag(userId?: string): string {
  const tag =
    process.env.NODE_ENV === 'production'
      ? userId
        ? `user:${userId}`
        : 'system'
      : `dev:${process.env.LLM_GATEWAY_REQUESTED_BY?.trim() || localUserName()}`
  return tag.replace(/[^\x20-\x7E]/g, '').slice(0, GATEWAY_TAG_MAX_LENGTH)
}

export async function isGatewayAvailable(): Promise<boolean> {
  const baseUrl = process.env.LLM_GATEWAY_URL
  const apiKey = process.env.LLM_GATEWAY_API_KEY
  if (!baseUrl || !apiKey) return false

  try {
    const response = await fetch(`${baseUrl}/models`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(HEALTH_CHECK_TIMEOUT_MS)
    })
    if (!response.ok) {
      console.error('LLM gateway health check failed', { status: response.status })
    }
    return response.ok
  } catch (error) {
    console.error('LLM gateway is not reachable', { error })
    return false
  }
}

async function postToGateway<T>(
  path: string,
  body: Record<string, unknown>,
  responseSchema: z.ZodType<T>,
  timeoutMs: number,
  userId?: string
): Promise<T> {
  const baseUrl = process.env.LLM_GATEWAY_URL
  const apiKey = process.env.LLM_GATEWAY_API_KEY
  if (!baseUrl || !apiKey) {
    throw new LlmGatewayError('LLM_GATEWAY_URL or LLM_GATEWAY_API_KEY is not set')
  }

  let response: Response
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'X-Gateway-Tag': getGatewayTag(userId)
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs)
    })
  } catch (error) {
    console.error('LLM gateway request failed', { path, model: body.model, timeoutMs, error })
    throw new LlmGatewayError(`LLM gateway request to ${path} failed`, { cause: error })
  }

  if (!response.ok) {
    const responseText = await response.text()
    console.error('LLM gateway returned an error', {
      path,
      model: body.model,
      status: response.status,
      body: responseText.slice(0, 500)
    })
    throw new LlmGatewayError(`LLM gateway returned ${response.status} for ${path}`)
  }

  const parsed = responseSchema.safeParse(await response.json())
  if (!parsed.success) {
    console.error('LLM gateway returned an unexpected response', {
      path,
      model: body.model,
      issues: parsed.error.issues
    })
    throw new LlmGatewayError(`LLM gateway returned an unexpected response for ${path}`)
  }
  return parsed.data
}

export async function embedTexts(texts: string[], userId?: string): Promise<number[][]> {
  const { data } = await postToGateway(
    '/embeddings',
    { model: EMBEDDING_MODEL, input: texts },
    embeddingsResponseSchema,
    EMBEDDING_TIMEOUT_MS,
    userId
  )
  if (data.length !== texts.length) {
    throw new LlmGatewayError(`Expected ${texts.length} embeddings, got ${data.length}`)
  }
  return [...data].sort((a, b) => a.index - b.index).map((item) => item.embedding)
}

export async function embedSearchQuery(
  query: string,
  instruction: string,
  userId?: string
): Promise<number[]> {
  const [embedding] = await embedTexts([`Instruct: ${instruction}\nQuery:${query}`], userId)
  return embedding
}

export type ChatOptions = {
  temperature?: number
  reasoningEffort?: 'none' | 'low' | 'medium' | 'high'
  json?: boolean
  timeoutMs?: number
  userId?: string
}

export async function generateChat(
  messages: ChatMessage[],
  {
    temperature = 0,
    reasoningEffort = 'none',
    json = false,
    timeoutMs = CHAT_TIMEOUT_MS,
    userId
  }: ChatOptions = {}
): Promise<string> {
  const { choices } = await postToGateway(
    '/chat/completions',
    {
      model: CHAT_MODEL,
      messages,
      temperature,
      reasoning_effort: reasoningEffort,
      ...(json ? { response_format: { type: 'json_object' } } : {})
    },
    chatCompletionResponseSchema,
    timeoutMs,
    userId
  )
  const content = choices[0]?.message.content
  if (!content) {
    throw new LlmGatewayError('LLM gateway returned an empty answer')
  }
  return content
}
