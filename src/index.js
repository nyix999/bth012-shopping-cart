import { askQuestion, noMoreQuestions } from './askQuestion.js'
import { runCli } from './cli.js'

const products = [
  { id: 1, name: 'Notebook', description: 'Lined pages', price: 12.5, quantityAvailable: 5 },
  { id: 2, name: 'Pen', description: 'Blue ink', price: 2.75, quantityAvailable: 8 },
  { id: 3, name: 'Pencil Case', description: 'Fabric zip pouch', price: 18.2, quantityAvailable: 3 }
]

try {
  await runCli(products, askQuestion, console.log)
} finally {
  noMoreQuestions()
}
