import 'dotenv/config'
import { EMBEDDING_MODEL, embedTexts } from '../src/lib/llm-gateway'
import { prisma } from '../src/lib/prisma'

const BATCH_SIZE = 32

function secondsSince(start: number) {
  return `${((performance.now() - start) / 1000).toFixed(2)} s`
}

async function main() {
  const totalStart = performance.now()
  const rows = await prisma.userProfile.findMany({
    where: {
      specialty: { not: null },
      specialtyEmbeddings: { none: { model: EMBEDDING_MODEL } }
    },
    select: { id: true, specialty: true },
    orderBy: { createdAt: 'asc' }
  })
  const profiles = rows.flatMap((row) =>
    row.specialty?.trim() ? [{ id: row.id, specialty: row.specialty }] : []
  )

  if (profiles.length === 0) {
    console.log(`Nothing to do: every specialty already has a ${EMBEDDING_MODEL} embedding.`)
    return
  }

  const batchCount = Math.ceil(profiles.length / BATCH_SIZE)
  console.log(`Embedding ${profiles.length} specialties with ${EMBEDDING_MODEL}...`)

  let saved = 0
  for (let i = 0; i < profiles.length; i += BATCH_SIZE) {
    const batchNumber = i / BATCH_SIZE + 1
    const batch = profiles.slice(i, i + BATCH_SIZE)
    const start = performance.now()

    try {
      const embeddings = await embedTexts(batch.map((profile) => profile.specialty))
      await prisma.specialtyEmbedding.createMany({
        data: batch.map((profile, index) => ({
          profileId: profile.id,
          model: EMBEDDING_MODEL,
          embedding: embeddings[index]
        })),
        skipDuplicates: true
      })
    } catch (error) {
      console.error(`Batch ${batchNumber}/${batchCount}: failed`, error)
      console.error(
        `Stopped. ${saved} saved, ${profiles.length - saved} left. Run \`npm run embeddings:sync\` again to continue.`
      )
      process.exitCode = 1
      return
    }

    saved += batch.length
    console.log(
      `Batch ${batchNumber}/${batchCount}: ${batch.length} embeddings saved (${secondsSince(start)})`
    )
  }

  console.log(`Done: ${saved} embeddings saved in ${secondsSince(totalStart)}.`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
