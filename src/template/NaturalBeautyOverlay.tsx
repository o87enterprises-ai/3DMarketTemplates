import { openCheckout } from './payments'
import { NATURAL_BEAUTY_PRODUCTS } from './naturalBeautyProducts'
import { fly } from './NaturalBeautyStorefront'
import { isViewing, useAppStore } from './store'

const money = (n: number) => `$${n.toFixed(2)}`
const find = (id: string) => NATURAL_BEAUTY_PRODUCTS.find((p) => p.id === id)

export function NaturalBeautyOverlay() {
  const s = useAppStore()
  const product = s.naturalSelectedId ? find(s.naturalSelectedId) : undefined
  const viewing = isViewing(s)
  const ids = [...new Set(s.cart.map((line) => line.productId))]
  const qty = (id: string) => s.cart.filter((line) => line.productId === id).length
  const total = s.cart.reduce((sum, line) => sum + (find(line.productId)?.price ?? 0), 0)

  const checkout = () => {
    // opens Stripe once payment links are set; until then it's a demo that says so
    if (!openCheckout(s.cart).ok) {
      s.clearCart()
      s.openNaturalBag('done')
    }
  }

  return (
    <div className="nb-overlay">
      {/* replays on every screen change */}
      <div key={`${s.naturalSelectedId}-${s.naturalBag}`} className="nb-curtain" />

      {!viewing && !s.naturalInside && (
        <button className="nb-enter" onClick={() => fly(1)}>Enter the shop</button>
      )}
      {!viewing && (
        <div className="nb-hint">{s.naturalInside ? 'Drag to orbit · click a product · scroll up to leave' : 'Scroll to enter'}</div>
      )}

      {viewing && (
        <button className="nb-back" onClick={s.closeNaturalViewer}>
          ← Back
        </button>
      )}

      <button className="nb-bag" onClick={() => s.openNaturalBag()}>
        Bag <b key={s.cart.length}>{s.cart.length}</b>
      </button>

      {product && (
        <aside key={product.id} className="nb-card">
          <small>{product.category}</small>
          <h2>{product.name}</h2>
          <p className="nb-price">{money(product.price)}</p>
          <ul>
            {product.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
          <button
            className="nb-solid"
            onClick={() => {
              s.addToCart(product.id, product.name)
              s.openNaturalBag()
            }}
          >
            Add to bag · {money(product.price)}
          </button>
        </aside>
      )}

      {s.naturalBag === 'bag' && (
        <aside className="nb-card">
          <h2>{ids.length ? 'Your bag' : 'Your bag is empty'}</h2>
          {ids.map((id) => {
            const p = find(id)
            if (!p) return null
            return (
              <div key={id} className="nb-line">
                <img src={p.image} alt="" />
                <div>
                  <h4>{p.name}</h4>
                  <span className="nb-qty">
                    <button aria-label="Remove one" onClick={() => s.removeFromCart(id)}>−</button>
                    {qty(id)}
                    <button aria-label="Add one" onClick={() => s.addToCart(id, p.name)}>+</button>
                  </span>
                </div>
                <strong>{money(p.price * qty(id))}</strong>
              </div>
            )
          })}
          {ids.length > 0 && (
            <>
              <div className="nb-total">
                <span>Total</span>
                <span>{money(total)}</span>
              </div>
              <button className="nb-solid" onClick={checkout}>Checkout</button>
            </>
          )}
          <button className="nb-link" onClick={s.closeNaturalViewer}>Keep shopping</button>
        </aside>
      )}

      {s.naturalBag === 'done' && (
        <aside className="nb-card">
          <h2>Thank you.</h2>
          <p>Demo checkout. Nothing was charged and nothing will ship.</p>
          <button className="nb-solid" onClick={s.closeNaturalViewer}>Keep shopping</button>
        </aside>
      )}
    </div>
  )
}
