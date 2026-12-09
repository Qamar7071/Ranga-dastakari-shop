/** Rating for a shop, combined from its products' approved reviews. */
export function shopRating(products) {
  let sum = 0
  let count = 0
  for (const p of products) {
    const n = Number(p.ratingCount) || 0
    sum += (Number(p.ratingAvg) || 0) * n
    count += n
  }
  return { avg: count ? sum / count : 0, count }
}

export const productsOf = (products, uid) => products.filter((p) => p.ownerId === uid)
