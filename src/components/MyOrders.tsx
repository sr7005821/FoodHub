
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ClipboardList,
  Package,
  RefreshCw,
} from "lucide-react";

import "./Checkout.css";

const API_URL = import.meta.env.VITE_API_URL;

type OrderItem = {
  foodId: number;
  foodName: string;
  quantity: number;
  unitPrice: number;
};

type Order = {
  id: number;
  customerName: string;
  deliveryAddress: string;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  items: OrderItem[];
};

type Props = {
  onClose: () => void;
};

async function fetchOrders(
  signal?: AbortSignal
): Promise<Order[]> {
  const response = await fetch(
    `${API_URL}/api/orders/my`,
    {
      method: "GET",
      credentials: "include",
      signal,
    }
  );

  if (!response.ok) {
    throw new Error(
      response.status === 401
        ? "Please login to view your orders."
        : "Unable to load your orders."
    );
  }

  return (await response.json()) as Order[];
}

function MyOrders({ onClose }: Props) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load orders when component opens
  useEffect(() => {
    const controller = new AbortController();

    const loadInitialOrders = async () => {
      try {
        const data = await fetchOrders(controller.signal);

        if (!controller.signal.aborted) {
          setOrders(data);
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadInitialOrders();

    return () => {
      controller.abort();
    };
  }, []);

  // Refresh button
  const refreshOrders = async () => {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const data = await fetchOrders();
      setOrders(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="checkout-overlay"
      style={{ zIndex: 1000 }}
    >
      <div
        className="checkout-panel"
        style={{
          maxWidth: "750px",
          width: "95%",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        <button
          type="button"
          className="checkout-back"
          onClick={onClose}
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <h2>
          <ClipboardList size={26} />
          My Orders
        </h2>

        <p>Track and review your food orders.</p>

        <button
          type="button"
          onClick={refreshOrders}
          disabled={loading}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "20px",
            padding: "10px 15px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          <RefreshCw size={17} />
          Refresh Orders
        </button>

        {loading && <p>Loading your orders...</p>}

        {error && (
          <p role="alert" style={{ color: "#dc2626" }}>
            {error}
          </p>
        )}

        {!loading && !error && orders.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "35px 10px",
            }}
          >
            <Package size={48} />
            <h3>No Orders Yet</h3>
            <p>
              Your order history will appear here
              after you place your first order.
            </p>
          </div>
        )}

        {!loading &&
          !error &&
          orders.map((order) => (
            <div
              key={order.id}
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: "14px",
                padding: "18px",
                marginBottom: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                <strong>Order #{order.id}</strong>

                <span
                  style={{
                    color:
                      order.status === "Delivered"
                        ? "#16a34a"
                        : "#ea580c",
                    fontWeight: 600,
                  }}
                >
                  {order.status}
                </span>
              </div>

              <p>
                {new Date(
                  order.createdAt
                ).toLocaleString()}
              </p>

              <p>
                <strong>Delivery:</strong>{" "}
                {order.deliveryAddress}
              </p>

              <p>
                <strong>Payment:</strong>{" "}
                {order.paymentMethod}
              </p>

              <div
                style={{
                  borderTop: "1px solid #e5e7eb",
                  paddingTop: "12px",
                  marginTop: "12px",
                }}
              >
                {order.items.map((item) => (
                  <div
                    key={item.foodId}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "10px",
                      marginBottom: "8px",
                    }}
                  >
                    <span>
                      {item.foodName} × {item.quantity}
                    </span>

                    <strong>
                      Rs.{" "}
                      {(
                        item.unitPrice * item.quantity
                      ).toLocaleString()}
                    </strong>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  borderTop: "1px solid #e5e7eb",
                  paddingTop: "12px",
                  marginTop: "12px",
                }}
              >
                <strong>Total Amount</strong>

                <strong>
                  Rs.{" "}
                  {order.totalAmount.toLocaleString()}
                </strong>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default MyOrders;
