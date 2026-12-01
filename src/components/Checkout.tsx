
import { useState } from "react";
import type { FormEvent } from "react";

import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  ShoppingBag,
} from "lucide-react";

import type { CartItem } from "../App";
import "./Checkout.css";

const API_URL = import.meta.env.VITE_API_URL;

type Props = {
  items: CartItem[];
  csrfToken: string;
  onBack: () => void;
  onOrderPlaced: () => void;
  onContinueShopping: () => void;
};

type OrderResponse = {
  message?: string;
  orderId?: number;
  totalAmount?: number;
  status?: string;
  title?: string;
  errors?: Record<string, string[]>;
};

function Checkout({
  items,
  csrfToken,
  onBack,
  onOrderPlaced,
  onContinueShopping,
}: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [payment, setPayment] =
    useState("Cash on Delivery");

  const [success, setSuccess] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [confirmedTotal, setConfirmedTotal] =
    useState(0);

  const [confirmedOrderId, setConfirmedOrderId] =
    useState<number | null>(null);

  const [confirmedStatus, setConfirmedStatus] =
    useState("Pending");

  const total = items.reduce(
    (sum, item) =>
      sum + item.price * item.quantity,
    0
  );

  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (items.length === 0 || loading) return;

    setError("");
    setLoading(true);

    try {
      const sessionResponse = await fetch(
        `${API_URL}/api/auth/me`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!sessionResponse.ok) {
        if (sessionResponse.status === 401) {
          throw new Error(
            "Please login before placing your order."
          );
        }

        throw new Error(
          "Unable to verify your login session."
        );
      }

      if (!csrfToken) {
        throw new Error(
          "Security token unavailable. Please sign in again before placing your order."
        );
      }

      const orderData = {
        customerName: name.trim(),
        phone: phone.trim(),
        deliveryAddress: address.trim(),
        paymentMethod: payment,
        items: items.map((item) => ({
          foodId: item.id,
          quantity: item.quantity,
        })),
      };

      const response = await fetch(
        `${API_URL}/api/orders`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": csrfToken,
          },
          body: JSON.stringify(orderData),
        }
      );

      let data: OrderResponse = {};

      try {
        data = await response.json();
      } catch {
        // Handle an empty or non-JSON response.
      }

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error(
            "Your session has expired. Please login again."
          );
        }

        if (response.status === 403) {
          throw new Error(
            "Security verification failed. Please sign in again and retry."
          );
        }

        const validationMessage = data.errors
          ? Object.values(data.errors)
              .flat()
              .join(" ")
          : "";

        throw new Error(
          data.message ||
          validationMessage ||
          data.title ||
          "Unable to place your order."
        );
      }

      if (
        typeof data.orderId !== "number" ||
        typeof data.totalAmount !== "number"
      ) {
        throw new Error(
          "Order response is incomplete. Check your order history before retrying."
        );
      }

      setConfirmedOrderId(data.orderId);
      setConfirmedTotal(data.totalAmount);
      setConfirmedStatus(
        data.status || "Pending"
      );

      setSuccess(true);
      onOrderPlaced();
    } catch (err) {
      console.error("Checkout error:", err);

      setError(
        err instanceof TypeError
          ? "Cannot connect to the backend. Please check the connection. If the order was submitted, check your order history before retrying."
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="checkout-overlay">
        <div className="checkout-panel checkout-success">
          <CheckCircle2
            size={65}
            color="#16a34a"
          />

          <h2>
            Order Placed Successfully!
          </h2>

          <p>
            Thank you, {name}! Your order
            has been received successfully.
          </p>

          <p>
            <strong>Order ID:</strong>{" "}
            #{confirmedOrderId}
          </p>

          <p>
            <strong>Payment Method:</strong>{" "}
            {payment}
          </p>

          <p>
            <strong>Order Status:</strong>{" "}
            {confirmedStatus}
          </p>

          <p>
            <strong>Total Amount:</strong>{" "}
            Rs. {confirmedTotal.toLocaleString()}
          </p>

          <button
            type="button"
            onClick={onContinueShopping}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-overlay">
      <div className="checkout-panel">
        <button
          type="button"
          className="checkout-back"
          onClick={onBack}
          disabled={loading}
        >
          <ArrowLeft size={18} />
          Back to Cart
        </button>

        <h2>
          <ShoppingBag size={26} />
          Checkout
        </h2>

        <p>
          Complete your order details below.
        </p>

        <form onSubmit={handleSubmit}>
          <label>
            Full Name
            <input
              type="text"
              required
              minLength={3}
              maxLength={100}
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              placeholder="Enter your full name"
              disabled={loading}
            />
          </label>

          <label>
            Phone Number
            <input
              type="tel"
              required
              pattern="03[0-9]{9}"
              title="Enter a valid 11-digit Pakistani mobile number"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value)
              }
              placeholder="03XXXXXXXXX"
              disabled={loading}
            />
          </label>

          <label>
            <MapPin size={16} />
            Delivery Address

            <textarea
              required
              minLength={10}
              maxLength={500}
              value={address}
              onChange={(e) =>
                setAddress(e.target.value)
              }
              placeholder="House number, street, city"
              rows={3}
              disabled={loading}
            />
          </label>

          <label>
            Payment Method
            <select
              value={payment}
              onChange={(e) =>
                setPayment(e.target.value)
              }
              disabled={loading}
            >
              <option value="Cash on Delivery">
                Cash on Delivery
              </option>
            </select>
          </label>

          <div className="checkout-summary">
            <h3>Order Summary</h3>

            {items.map((item) => (
              <div key={item.id}>
                <span>
                  {item.name} × {item.quantity}
                </span>

                <strong>
                  Rs.{" "}
                  {(
                    item.price * item.quantity
                  ).toLocaleString()}
                </strong>
              </div>
            ))}

            <div className="checkout-grand-total">
              <span>Total Amount</span>

              <strong>
                Rs. {total.toLocaleString()}
              </strong>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              style={{
                color: "#dc2626",
                fontSize: "14px",
                marginTop: "12px",
              }}
            >
              {error}
            </p>
          )}

          <button
            className="place-order-btn"
            type="submit"
            disabled={
              items.length === 0 || loading
            }
          >
            {loading
              ? "Placing Order..."
              : `Place Order — Rs. ${total.toLocaleString()}`}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Checkout;
