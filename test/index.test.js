import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { addToCart, calculateTotal, checkout } from '../src/cart.js'
import { runCli } from '../src/cli.js'

function makeProducts () {
  return [
    { id: 1, name: 'Notebook', description: 'Lined pages', price: 12.5, quantityAvailable: 5 },
    { id: 2, name: 'Pen', description: 'Blue ink', price: 2.75, quantityAvailable: 8 }
  ]
}

async function play (products, answers) {
  const input = answers.values()
  const output = []
  await runCli(products, async () => input.next().value, message => output.push(message))
  return output.join('\n')
}

describe('addToCart', () => {
  it('adds a product with the correct ID, quantity and line total', () => {
    const cart = []
    expect(addToCart(makeProducts(), cart, 1, 2)).toBe('added')
    expect(cart).toEqual([{ productId: 1, quantity: 2, totalPrice: 25 }])
  })

  it('accepts a quantity equal to the available stock', () => {
    const cart = []
    expect(addToCart(makeProducts(), cart, 1, 5)).toBe('added')
    expect(cart[0].quantity).toBe(5)
  })

  it('rejects an unknown product and leaves the cart unchanged', () => {
    const cart = []
    expect(addToCart(makeProducts(), cart, 99, 1)).toBe('unknown-product')
    expect(cart).toEqual([])
  })

  it.each([0, -1, 1.5, '2', NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
    'rejects an invalid quantity (%s)',
    quantity => {
      const cart = []
      expect(addToCart(makeProducts(), cart, 1, quantity)).toBe('invalid-quantity')
      expect(cart).toEqual([])
    }
  )

  it('rejects a quantity above stock and leaves the cart unchanged', () => {
    const cart = []
    expect(addToCart(makeProducts(), cart, 1, 6)).toBe('insufficient-stock')
    expect(cart).toEqual([])
  })

  it('merges repeated additions and updates the quantity and line total', () => {
    const products = makeProducts()
    const cart = []
    addToCart(products, cart, 1, 3)
    expect(addToCart(products, cart, 1, 2)).toBe('added')
    expect(cart).toEqual([{ productId: 1, quantity: 5, totalPrice: 62.5 }])
  })

  it('preserves the existing cart when a repeated addition would exceed stock', () => {
    const products = makeProducts()
    const cart = []
    addToCart(products, cart, 1, 3)
    expect(addToCart(products, cart, 1, 3)).toBe('insufficient-stock')
    expect(cart).toEqual([{ productId: 1, quantity: 3, totalPrice: 37.5 }])
  })

  it('leaves stock unchanged after a successful addition', () => {
    const products = makeProducts()
    addToCart(products, [], 1, 3)
    expect(products[0].quantityAvailable).toBe(5)
  })

  it('rejects a purchase from a sold-out product', () => {
    const products = makeProducts()
    products[0].quantityAvailable = 0
    expect(addToCart(products, [], 1, 1)).toBe('insufficient-stock')
  })
})

describe('calculateTotal', () => {
  it('returns zero for an empty cart', () => {
    expect(calculateTotal([])).toBe(0)
  })

  it('sums multiple line totals to the nearest cent', () => {
    const cart = [
      { productId: 1, quantity: 1, totalPrice: 0.1 },
      { productId: 2, quantity: 1, totalPrice: 0.2 }
    ]
    expect(calculateTotal(cart)).toBe(0.3)
  })
})

describe('checkout', () => {
  it('reports an empty cart and leaves stock unchanged', () => {
    const products = makeProducts()
    expect(checkout(products, [])).toBeNull()
    expect(products).toEqual(makeProducts())
  })

  it('returns the total, deducts each purchased quantity and clears the cart', () => {
    const products = makeProducts()
    const cart = []
    addToCart(products, cart, 1, 2)
    addToCart(products, cart, 2, 3)

    expect(checkout(products, cart)).toBe(33.25)
    expect(products.map(product => product.quantityAvailable)).toEqual([3, 5])
    expect(cart).toEqual([])
  })
})

describe('runCli', () => {
  it('shows the product IDs, names, descriptions, prices and stock', async () => {
    const output = await play(makeProducts(), ['quit'])
    expect(output).toContain('1 | Notebook | Lined pages | 12.50 | 5 in stock')
    expect(output).toContain('2 | Pen | Blue ink | 2.75 | 8 in stock')
  })

  it('accepts multiple additions and displays each updated total', async () => {
    const output = await play(makeProducts(), ['1', '2', '2', '3', 'quit'])
    expect(output.match(/Cart total: .*/g)).toEqual(['Cart total: 25.00', 'Cart total: 33.25'])
  })

  it('reports invalid inputs and returns to product selection', async () => {
    const output = await play(makeProducts(), ['hello', '1', '1.5', '99', '1', '2', '9', 'quit'])
    expect(output).toContain('Enter a product ID, checkout or quit.')
    expect(output).toContain('Enter a positive whole-number quantity.')
    expect(output).toContain('Unknown product ID.')
    expect(output).toContain('Not enough stock for that quantity.')
    expect(output).toContain('Goodbye.')
  })

  it('reports empty checkout and lets the shopper continue', async () => {
    const products = makeProducts()
    const output = await play(products, ['checkout', '2', '1', 'checkout'])
    expect(output).toContain('Your cart is empty.')
    expect(output).toContain('Order total: 2.75')
    expect(products[1].quantityAvailable).toBe(7)
  })

  it('displays the final total and ends on successful checkout', async () => {
    const products = makeProducts()
    const output = await play(products, ['1', '2', 'checkout', 'quit'])
    expect(output).toContain('Order total: 25.00')
    expect(output).not.toContain('Goodbye.')
    expect(products[0].quantityAvailable).toBe(3)
  })

  it('quits without deducting stock', async () => {
    const products = makeProducts()
    const output = await play(products, ['1', '2', 'quit'])
    expect(output).toContain('Goodbye.')
    expect(products).toEqual(makeProducts())
  })

  it('ends without changing stock when input closes during an addition', async () => {
    const products = makeProducts()
    const output = await play(products, ['1'])
    expect(output).not.toContain('Cart total:')
    expect(products).toEqual(makeProducts())
  })
})

describe('Node CLI entry point', () => {
  const entry = fileURLToPath(new URL('../src/index.js', import.meta.url))

  it('accepts piped input, displays the total and exits', () => {
    const output = execFileSync(process.execPath, [entry], {
      input: '1\n2\ncheckout\n', encoding: 'utf8', timeout: 5000
    })
    expect(output).toContain('Cart total: 25.00')
    expect(output).toContain('Order total: 25.00')
  })

  it('exits normally on end of input without an order', () => {
    const output = execFileSync(process.execPath, [entry], {
      input: '1\n', encoding: 'utf8', timeout: 5000
    })
    expect(output).not.toContain('Order total:')
  })
})
