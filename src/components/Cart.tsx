
import { Minus, Plus, Trash2, X, ShoppingBag } from "lucide-react";
import type { CartItem } from "../App";
import "./Cart.css";

type Props = {
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (id: number, change: number) => void;
  onRemove: (id: number) => void;
  onCheckout: () => void;
};

function Cart({
  items,
  onClose,
  onUpdateQuantity,
  onRemove,
  onCheckout,
}: Props) {
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="cart-overlay" onClick={onClose}>
      <aside
        className="cart-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cart-header">
          <h2><ShoppingBag size={24} /> Your Cart</h2>
          <button onClick={onClose} aria-label="Close cart">
            <X size={23} />
          </button>
        </div>

        <div className="cart-items">
          {items.length === 0 ? (
            <div className="cart-empty">
              <ShoppingBag size={55} />
              <h3>Your cart is empty</h3>
              <p>Add some delicious food!</p>
            </div>
          ) : (
            items.map((item) => (
              <div className="cart-item" key={item.id}>
                <img src={item.image} alt={item.name} />

                <div className="cart-item-info">
                  <h3>{item.name}</h3>
                  <p>Rs. {item.price}</p>

                  <div className="quantity-controls">
                    <button
                      onClick={() =>
                        onUpdateQuantity(item.id, -1)
                      }
                      aria-label="Decrease quantity"
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        onUpdateQuantity(item.id, 1)
                      }
                      aria-label="Increase quantity"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>

                <button
                  className="remove-item"
                  onClick={() => onRemove(item.id)}
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 size={19} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="cart-footer">
          <div className="cart-total">
            <span>Total Amount</span>
            <strong>Rs. {total.toLocaleString()}</strong>
          </div>

          <button
            className="checkout-btn"
            type="button"
            onClick={onCheckout}
            disabled={items.length === 0}
          >
            Proceed to Checkout
          </button>
        </div>
      </aside>
    </div>
  );
}

export default Cart;
