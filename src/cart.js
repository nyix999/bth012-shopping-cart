export function addToCart (products, cart, productId, quantity) {
  const product = products.find(item => item.id === productId)
  if (!product) return 'unknown-product'
  if (!Number.isSafeInteger(quantity) || quantity < 1) return 'invalid-quantity'

  const entry = cart.find(item => item.productId === productId)
  const combinedQuantity = (entry?.quantity ?? 0) + quantity

  // Stock is deducted at checkout, so include any units already in the cart.
  if (combinedQuantity > product.quantityAvailable) return 'insufficient-stock'

  // Prices have at most two decimal places. Multiply in cents before converting back.
  const totalPrice = Math.round(product.price * 100) * combinedQuantity / 100
  if (entry) {
    entry.quantity = combinedQuantity
    entry.totalPrice = totalPrice
  } else {
    cart.push({ productId, quantity: combinedQuantity, totalPrice })
  }
  return 'added'
}

export function calculateTotal (cart) {
  let totalCents = 0
  for (const entry of cart) {
    totalCents += Math.round(entry.totalPrice * 100)
  }
  return totalCents / 100
}

export function checkout (products, cart) {
  // An empty checkout leaves the shopping session open.
  if (cart.length === 0) return null

  const total = calculateTotal(cart)
  for (const entry of cart) {
    const product = products.find(item => item.id === entry.productId)
    product.quantityAvailable -= entry.quantity
  }
  cart.length = 0
  return total
}
