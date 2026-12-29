import readline from 'node:readline'

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})
const lines = rl[Symbol.asyncIterator]()

export async function askQuestion (query) {
  process.stdout.write(query)
  const answer = await lines.next()
  return answer.value
}

export function noMoreQuestions () {
  rl.close()
}
