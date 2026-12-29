import { addToCart, calculateTotal, checkout } from './cart.js'

const addErrorMessages = {
  'unknown-product': 'Unknown product ID.',
  'invalid-quantity': 'Enter a positive whole-number quantity.',
  'insufficient-stock': 'Not enough stock for that quantity.'
}

export async function runCli (products, ask, write) {
  const cart = []

  while (true) {
    write('\nProducts')
    for (const product of products) {
      write(`${product.id} | ${product.name} | ${product.description} | ${product.price.toFixed(2)} | ${product.quantityAvailable} in stock`)
    }

    const input = await ask('Product ID, checkout or quit: ')
    if (input === undefined) return

    const command = input.trim().toLowerCase()
    if (command === 'quit') {
      write('Goodbye.')
      return
    }
    if (command === 'checkout') {
      const total = checkout(products, cart)
      if (total === null) {
        write('Your cart is empty.')
        continue
      }
      write(`Order total: ${total.toFixed(2)}`)
      return
    }
    if (!/^\d+$/.test(command)) {
      write('Enter a product ID, checkout or quit.')
      continue
    }

    const answer = await ask('Quantity: ')
    if (answer === undefined) return

    const quantityInput = answer.trim()
    const quantity = /^\d+$/.test(quantityInput) ? Number(quantityInput) : NaN
    const result = addToCart(products, cart, Number(command), quantity)
    if (result !== 'added') {
      write(addErrorMessages[result])
      continue
    }

    write(`Cart total: ${calculateTotal(cart).toFixed(2)}`)
  }
}
