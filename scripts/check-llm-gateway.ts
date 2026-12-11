import 'dotenv/config'
import { SEARCH_QUERY_INSTRUCTION } from '../src/lib/constants/guide-search'
import {
  CHAT_MODEL,
  EMBEDDING_MODEL,
  embedSearchQuery,
  embedTexts,
  generateChat
} from '../src/lib/llm-gateway'

function secondsSince(start: number) {
  return `${((performance.now() - start) / 1000).toFixed(2)} s`
}

async function main() {
  let start = performance.now()
  const [embedding] = await embedTexts(['Anime shops in Akihabara and retro game bars.'])
  console.log(
    `Embedding:    ${EMBEDDING_MODEL} → ${embedding.length} dims (${secondsSince(start)})`
  )

  start = performance.now()
  const queryEmbedding = await embedSearchQuery(
    'I love anime and want to visit Tokyo',
    SEARCH_QUERY_INSTRUCTION
  )
  console.log(
    `Search query: ${EMBEDDING_MODEL} → ${queryEmbedding.length} dims (${secondsSince(start)})`
  )

  start = performance.now()
  const answer = await generateChat([
    { role: 'user', content: 'Say hello to a traveler in one short sentence.' }
  ])
  console.log(`Chat:         ${CHAT_MODEL} → "${answer.trim()}" (${secondsSince(start)})`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
