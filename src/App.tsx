
import { useEffect, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Categories from "./components/Categories";
import FoodGrid from "./components/FoodGrid";
import About from "./components/About";
import Cart from "./components/Cart";
import Checkout from "./components/Checkout";
import Login from "./components/Login";
import Signup from "./components/Signup";
import MyOrders from "./components/MyOrders";
import { lazy, Suspense } from "react";
const AdminDashboard = lazy(() => import("./components/AdminDashboard"));

import type { Food } from "./data/foods";

const API_URL = import.meta.env.VITE_API_URL;

export type CartItem = Food & {
  quantity: number;
};

export type LoggedInUser = {
  userId: number;
  fullName: string;
  email: string;
  role: string;
};

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedCategory, setSelectedCategory] =
    useState("All");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [myOrdersOpen, setMyOrdersOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const [authPage, setAuthPage] =
    useState<"login" | "signup" | null>(null);

  const [currentUser, setCurrentUser] =
    useState<LoggedInUser | null>(null);

  const [csrfToken, setCsrfToken] = useState("");

  const [checkingSession, setCheckingSession] =
    useState(true);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const isAdmin = currentUser?.role === "Admin";

  // =========================
  // SCROLL ON PAGE CHANGE
  // =========================

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [location.pathname]);

  // =========================
  // RESTORE SESSION
  // =========================

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/auth/session`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        if (!response.ok) {
          if (active) {
            setCurrentUser(null);
            setCsrfToken("");
          }
          return;
        }

        const session: { authenticated: boolean; user?: LoggedInUser } = await response.json(); if (!session.authenticated || !session.user) { if (active) { setCurrentUser(null); setCsrfToken(""); } return; } const user = session.user;

        const csrfResponse = await fetch(
          `${API_URL}/api/auth/csrf`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        if (!csrfResponse.ok) {
          throw new Error("Unable to restore CSRF token.");
        }

        const csrfData = await csrfResponse.json();

        if (!csrfData.csrfToken) {
          throw new Error("CSRF token missing.");
        }

        if (active) {
          setCurrentUser(user);
          setCsrfToken(csrfData.csrfToken);
        }

      } catch (error) {
        console.error("Session restoration failed:", error);

        if (active) {
          setCurrentUser(null);
          setCsrfToken("");
        }

      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    };

    void restoreSession();

    return () => {
      active = false;
    };
  }, []);

  // =========================
  // LOGIN SUCCESS
  // =========================

  const handleLoginSuccess = (
    user: LoggedInUser,
    token: string
  ) => {
    setCurrentUser(user);
    setCsrfToken(token);
    setAuthPage(null);
    setAdminOpen(false);
  };

  // =========================
  // LOGOUT
  // =========================

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const csrfResponse = await fetch(
        `${API_URL}/api/auth/csrf`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!csrfResponse.ok) {
        throw new Error(
          `Unable to obtain CSRF token (${csrfResponse.status}).`
        );
      }

      const csrfData = await csrfResponse.json();

      const token = csrfData.csrfToken;

      if (!token) {
        throw new Error("CSRF token missing.");
      }

      setCsrfToken(token);

      const response = await fetch(
        `${API_URL}/api/auth/logout`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "X-CSRF-Token": token,
          },
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));

        throw new Error(
          data.message || `Logout failed (${response.status}).`
        );
      }

      setCurrentUser(null);
      setCsrfToken("");
      setAuthPage(null);
      setMyOrdersOpen(false);
      setAdminOpen(false);
      setCartOpen(false);
      setCheckoutOpen(false);

    } catch (error) {
      console.error("Logout error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to logout."
      );

    } finally {
      setLoggingOut(false);
    }
  };

  // =========================
  // CART
  // =========================

  const addToCart = (food: Food) => {
    setCart((previous) => {
      const existing = previous.find(
        (item) => item.id === food.id
      );

      if (existing) {
        return previous.map((item) =>
          item.id === food.id
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item
        );
      }

      return [
        ...previous,
        { ...food, quantity: 1 },
      ];
    });
  };

  const updateQuantity = (
    id: number,
    change: number
  ) => {
    setCart((previous) =>
      previous
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity: item.quantity + change,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id: number) => {
    setCart((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // =========================
  // CATEGORY NAVIGATION
  // =========================

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    navigate("/menu");
  };

  // =========================
  // CHECKOUT
  // =========================

  const openCheckout = () => {
    if (cart.length === 0) return;

    setCartOpen(false);
    setMyOrdersOpen(false);
    setAdminOpen(false);
    setCheckoutOpen(true);
  };

  const backToCart = () => {
    setCheckoutOpen(false);
    setCartOpen(true);
  };

  const handleOrderPlaced = () => {
    setCart([]);
    setCartOpen(false);
  };

  const continueShopping = () => {
    setCheckoutOpen(false);
    setCartOpen(false);
    setSelectedCategory("All");

    navigate("/menu");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================
  // MY ORDERS
  // =========================

  const openMyOrders = () => {
    setCartOpen(false);
    setCheckoutOpen(false);
    setAdminOpen(false);
    setMyOrdersOpen(true);
  };

  // =========================
  // ADMIN
  // =========================

  const openAdminDashboard = () => {
    if (!isAdmin) return;

    setCartOpen(false);
    setCheckoutOpen(false);
    setMyOrdersOpen(false);
    setAdminOpen(true);
  };

  // =========================
  // UI
  // =========================

  return (
    <>
      <Navbar
        cartCount={cartCount}
        onCartClick={() => {
          setMyOrdersOpen(false);
          setAdminOpen(false);
          setCartOpen(true);
        }}
        onLoginClick={() => setAuthPage("login")}
        onMyOrdersClick={openMyOrders}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {isAdmin && (
        <div
          style={{
            position: "fixed",
            right: 20,
            bottom: 20,
            zIndex: 1000,
          }}
        >
          <button
            type="button"
            onClick={openAdminDashboard}
            style={{
              background: "#f4511e",
              color: "#ffffff",
              border: "none",
              borderRadius: 12,
              padding: "14px 20px",
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
            }}
          >
            Admin Dashboard
          </button>
        </div>
      )}

      {/* =========================
          WEBSITE PAGE ROUTES
          ========================= */}

      <main>
        <Routes>

          {/* HOME PAGE */}

          <Route
            path="/"
            element={<Hero />}
          />

          {/* MENU PAGE */}

          <Route
            path="/menu"
            element={
              <>
                <FoodGrid
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                  onAddToCart={addToCart}
                />
              </>
            }
          />

          {/* CATEGORIES PAGE */}

          <Route
            path="/categories"
            element={
              <Categories
                selected={selectedCategory}
                onSelect={handleCategorySelect}
              />
            }
          />

          {/* ABOUT PAGE */}

          <Route
            path="/about"
            element={<About />}
          />

          {/* UNKNOWN ROUTES */}

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>
      </main>

      {/* =========================
          CART
          ========================= */}

      {cartOpen && !checkoutOpen && (
        <Cart
          items={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQuantity={updateQuantity}
          onRemove={removeFromCart}
          onCheckout={openCheckout}
        />
      )}

      {/* =========================
          CHECKOUT
          ========================= */}

      {checkoutOpen && (
        <Checkout
          items={cart}
          csrfToken={csrfToken}
          onBack={backToCart}
          onOrderPlaced={handleOrderPlaced}
          onContinueShopping={continueShopping}
        />
      )}

      {/* =========================
          MY ORDERS
          ========================= */}

      {myOrdersOpen && currentUser && (
        <MyOrders
          onClose={() => setMyOrdersOpen(false)}
        />
      )}

      {/* =========================
          ADMIN DASHBOARD
          ========================= */}

      {adminOpen && isAdmin && (
        <Suspense fallback={<p role="status">Loading dashboard...</p>}><AdminDashboard
          onClose={() => setAdminOpen(false)}
        /></Suspense>
      )}

      {/* =========================
          LOGIN
          ========================= */}

      {!checkingSession && authPage === "login" && (
        <Login
          onClose={() => setAuthPage(null)}
          onSignupClick={() => setAuthPage("signup")}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {/* =========================
          SIGNUP
          ========================= */}

      {authPage === "signup" && (
        <Signup
          onClose={() => setAuthPage(null)}
          onLoginClick={() => setAuthPage("login")}
        />
      )}
    </>
  );
}

export default App;
