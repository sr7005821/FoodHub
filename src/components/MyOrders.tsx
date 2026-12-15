
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ClipboardList,
  Package,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import "./Checkout.css";

const API_URL = import.meta.env.VITE_API_URL;
const PAGE_SIZE = 10;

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

type PaginatedOrders = {
  items: Order[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

type Props = {
  onClose: () => void;
};

async function fetchOrders(
  page: number,
  signal?: AbortSignal
): Promise<PaginatedOrders> {
  const response = await fetch(
    `${API_URL}/api/orders/my?page=${page}&pageSize=${PAGE_SIZE}`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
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

  const data: PaginatedOrders | Order[] =
    await response.json();

  // Compatibility with the previous backend.
  if (Array.isArray(data)) {
    return {
      items: data.slice(
        (page - 1) * PAGE_SIZE,
        page * PAGE_SIZE
      ),
      page,
      pageSize: PAGE_SIZE,
      totalCount: data.length,
      totalPages: Math.ceil(data.length / PAGE_SIZE),
    };
  }

  if (!data || !Array.isArray(data.items)) {
    throw new Error("Invalid orders response.");
  }

  return data;
}

function MyOrders({ onClose }: Props) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadOrders = async () => {
      try {
        const data = await fetchOrders(
          page,
          controller.signal
        );

        if (controller.signal.aborted) return;

        setTotalPages(data.totalPages);
        setTotalCount(data.totalCount);

        const lastPage = Math.max(1, data.totalPages);

        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setOrders(data.items);
        setLoading(false);
      } catch (err) {
        if (controller.signal.aborted) return;

        setOrders([]);
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
        setLoading(false);
      }
    };

    void loadOrders();

    return () => {
      controller.abort();
    };
  }, [page, refreshKey]);

  const refreshOrders = () => {
    if (loading) return;

    setLoading(true);
    setError("");
    setRefreshKey((previous) => previous + 1);
  };

  const changePage = (nextPage: number) => {
    if (
      loading ||
      nextPage < 1 ||
      nextPage > totalPages ||
      nextPage === page
    ) {
      return;
    }

    setLoading(true);
    setError("");
    setPage(nextPage);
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

        {!loading && !error && (
          <p>
            Total Orders: <strong>{totalCount}</strong>
          </p>
        )}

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

        {!loading && !error && totalPages > 0 && (
          <nav
            aria-label="Orders pagination"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: "15px",
              marginTop: "20px",
              padding: "15px 0",
            }}
          >
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => changePage(page - 1)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "5px",
                padding: "10px 15px",
                border: "none",
                borderRadius: "8px",
                background:
                  page <= 1 ? "#e5e7eb" : "#ea580c",
                color: page <= 1 ? "#6b7280" : "#fff",
                cursor:
                  page <= 1 ? "not-allowed" : "pointer",
              }}
            >
              <ChevronLeft size={18} />
              Previous
            </button>

            <strong>
              Page {page} of {totalPages}
            </strong>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => changePage(page + 1)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "5px",
                padding: "10px 15px",
                border: "none",
                borderRadius: "8px",
                background:
                  page >= totalPages
                    ? "#e5e7eb"
                    : "#ea580c",
                color:
                  page >= totalPages
                    ? "#6b7280"
                    : "#fff",
                cursor:
                  page >= totalPages
                    ? "not-allowed"
                    : "pointer",
              }}
            >
              Next
              <ChevronRight size={18} />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}

export default MyOrders;
