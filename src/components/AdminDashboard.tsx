import { useCallback, useEffect, useState } from "react";
import type { CSSProperties } from "react";

import AdminFoodManagement from "./AdminFoodManagement";

type Order = {
  id: number;
  userId: number | null;
  customerName: string;
  phone: string;
  deliveryAddress: string;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  itemCount: number;
};

type Props = {
  onClose: () => void;
};

type OrderPage = {
  items: Order[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  pendingCount: number;
  totalValue: number;
};

const PAGE_SIZE = 10;
const API_URL = import.meta.env.VITE_API_URL;

const STATUS_TRANSITIONS: Record<string, string[]> = { Pending: ["Confirmed", "Cancelled"], Confirmed: ["Preparing", "Cancelled"], Preparing: ["Out for Delivery", "Cancelled"], "Out for Delivery": ["Delivered"], Delivered: [], Cancelled: [] };

async function getCsrfToken(): Promise<string> {
  const response = await fetch(
    `${API_URL}/api/auth/csrf`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      `Unable to get security token (${response.status}).`
    );
  }

  const data: { csrfToken?: string } =
    await response.json();

  if (
    typeof data.csrfToken !== "string" ||
    !data.csrfToken
  ) {
    throw new Error("Security token missing.");
  }

  return data.csrfToken;
}

export default function AdminDashboard({
  onClose,
}: Props) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [totalValue, setTotalValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] =
    useState<number | null>(null);

  const [foodManagementOpen, setFoodManagementOpen] =
    useState(false);

  const loadOrders = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/orders?page=${page}&pageSize=${PAGE_SIZE}`,
        {
          method: "GET",
          credentials: "include",
          signal,
          cache: "no-store",
        }
      );

      if (response.status === 401) {
        throw new Error("Please login as an admin.");
      }

      if (response.status === 403) {
        throw new Error(
          "Access denied. Admin account required."
        );
      }

      if (!response.ok) {
        throw new Error(
          `Failed to load orders (${response.status}).`
        );
      }

      const data: OrderPage | Order[] = await response.json();
      if (signal?.aborted) return;

      // Support the old API until the backend deployment is complete.
      const result: OrderPage = Array.isArray(data) ? {
        items: data.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
        page,
        pageSize: PAGE_SIZE,
        totalCount: data.length,
        totalPages: Math.ceil(data.length / PAGE_SIZE),
        pendingCount: data.filter(order => order.status === "Pending").length,
        totalValue: data.filter(order => order.status !== "Cancelled")
          .reduce((sum, order) => sum + order.totalAmount, 0),
      } : data;

      setOrders(result.items);
      setTotalCount(result.totalCount);
      setTotalPages(result.totalPages);
      setPendingCount(result.pendingCount);
      setTotalValue(result.totalValue);
      if (page > Math.max(1, result.totalPages)) {
        setPage(Math.max(1, result.totalPages));
      }
    } catch (err) {
      if (signal?.aborted) return;
      setError(err instanceof Error ? err.message : "Unable to load orders.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    const controller = new AbortController();
    void Promise.resolve().then(() => {
      if (!controller.signal.aborted) return loadOrders(controller.signal);
    });
    return () => controller.abort();
  }, [loadOrders]);

  async function updateStatus(
    orderId: number,
    status: string
  ) {
    setSavingId(orderId);
    setError("");

    try {
      // Request a fresh CSRF token from the backend.
      const csrfToken = await getCsrfToken();

      const response = await fetch(
        `${API_URL}/api/orders/${orderId}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": csrfToken,
          },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        let message =
          `Unable to update order status (${response.status}).`;

        try {
          const data: { message?: string } =
            await response.json();

          if (
            typeof data.message === "string" &&
            data.message
          ) {
            message = data.message;
          }
        } catch {
          // Keep the HTTP status error.
        }

        throw new Error(message);
      }

      // Reload orders after successful status update.
      await loadOrders();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Status update failed."
      );
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.dashboard}>
        {/* DASHBOARD HEADER */}
        <div style={styles.header}>
          <div>
            <h2>FoodHub Admin Dashboard</h2>
            <p>
              Manage customer orders and food products.
            </p>
          </div>

          <div style={styles.headerActions}>
            <button
              type="button"
              onClick={() =>
                setFoodManagementOpen(true)
              }
              style={styles.refreshButton}
            >
              Manage Foods
            </button>

            <button
              type="button"
              onClick={onClose}
              style={styles.closeButton}
            >
              Close
            </button>
          </div>
        </div>

        {/* DASHBOARD STATISTICS */}
        <div style={styles.stats}>
          <div style={styles.statCard}>
            <p>Total Orders</p>
            <h2>{totalCount}</h2>
          </div>

          <div style={styles.statCard}>
            <p>Pending Orders</p>
            <h2>{pendingCount}</h2>
          </div>

          <div style={styles.statCard}>
            <p>Non-Cancelled Order Value</p>
            <h2>
              Rs. {totalValue.toLocaleString()}
            </h2>
          </div>
        </div>

        {/* CUSTOMER ORDERS HEADER */}
        <div style={styles.toolbar}>
          <h3>Customer Orders</h3>

          <button
            type="button"
            style={styles.refreshButton}
            disabled={loading || savingId !== null}
            onClick={() => void loadOrders()}
          >
            Refresh Orders
          </button>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <p role="alert" style={styles.error}>
            {error}
          </p>
        )}

        {/* ORDER LIST */}
        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <p>No orders found.</p>
        ) : (
          <div style={styles.orderList}>
            {orders.map((order) => (
              <div
                key={order.id}
                style={styles.orderCard}
              >
                <div style={styles.orderHeading}>
                  <h3>Order #{order.id}</h3>
                  <strong>{order.status}</strong>
                </div>

                <p>
                  <b>Customer:</b>{" "}
                  {order.customerName}
                </p>

                <p>
                  <b>Phone:</b> {order.phone}
                </p>

                <p>
                  <b>Delivery Address:</b>{" "}
                  {order.deliveryAddress}
                </p>

                <p>
                  <b>Items Quantity:</b>{" "}
                  {order.itemCount}
                </p>

                <p>
                  <b>Payment:</b>{" "}
                  {order.paymentMethod}
                </p>

                <p>
                  <b>Date:</b>{" "}
                  {new Date(
                    order.createdAt
                  ).toLocaleString()}
                </p>

                <h3>
                  Total: Rs.{" "}
                  {order.totalAmount.toLocaleString()}
                </h3>

                <label style={styles.statusLabel}>
                  Update Order Status

                  <select
                    value={order.status}
                    disabled={loading || savingId !== null || (STATUS_TRANSITIONS[order.status]?.length ?? 0) === 0}
                    onChange={(event) =>
                      void updateStatus(
                        order.id,
                        event.target.value
                      )
                    }
                    style={styles.select}
                  >
                    {[order.status, ...(STATUS_TRANSITIONS[order.status] ?? [])].map((status) => (
                      <option
                        key={status}
                        value={status}
                      >
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ))}
          </div>
        )}
        <div style={styles.toolbar} aria-label="Order pagination">
          <button type="button" style={styles.refreshButton}
            disabled={loading || savingId !== null || page <= 1}
            onClick={() => { setLoading(true); setPage(p => p - 1); }}>
            Previous
          </button>
          <span aria-live="polite">Page {totalPages === 0 ? 0 : page} of {totalPages}</span>
          <button type="button" style={styles.refreshButton}
            disabled={loading || savingId !== null || page >= totalPages}
            onClick={() => { setLoading(true); setPage(p => p + 1); }}>
            Next
          </button>
        </div>
      </div>

      {/* ADMIN FOOD MANAGEMENT MODAL */}
      {foodManagementOpen && (
        <AdminFoodManagement
          onClose={() =>
            setFoodManagementOpen(false)
          }
        />
      )}
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.65)",
    zIndex: 9999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },

  dashboard: {
    width: "100%",
    maxWidth: 1100,
    maxHeight: "90vh",
    overflowY: "auto",
    background: "#ffffff",
    color: "#222222",
    borderRadius: 18,
    padding: 24,
  },

  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 20,
    flexWrap: "wrap",
  },

  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },

  closeButton: {
    background: "#333333",
    color: "#ffffff",
    border: "none",
    borderRadius: 8,
    padding: "12px 18px",
    cursor: "pointer",
  },

  stats: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 15,
    marginTop: 20,
  },

  statCard: {
    background: "#fff3eb",
    borderRadius: 12,
    padding: 20,
  },

  toolbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 15,
    marginTop: 24,
    flexWrap: "wrap",
  },

  refreshButton: {
    background: "#f4511e",
    color: "#ffffff",
    border: "none",
    borderRadius: 8,
    padding: "10px 16px",
    cursor: "pointer",
  },

  error: {
    background: "#ffe7e7",
    color: "#9b1c1c",
    padding: 12,
    borderRadius: 8,
  },

  orderList: {
    display: "grid",
    gap: 15,
    marginTop: 16,
  },

  orderCard: {
    border: "1px solid #dddddd",
    borderRadius: 12,
    padding: 20,
  },

  orderHeading: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },

  statusLabel: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    fontWeight: 600,
    marginTop: 15,
  },

  select: {
    padding: 12,
    borderRadius: 8,
    border: "1px solid #cccccc",
    background: "#ffffff",
  },
};
