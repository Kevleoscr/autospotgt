import { getPayload } from 'payload'
import config from '@payload-config'
import { runSeedIfEmpty } from './index'

async function main() {
  const payload = await getPayload({ config })
  await runSeedIfEmpty(payload)
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
