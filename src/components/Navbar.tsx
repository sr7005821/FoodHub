import { Link } from "react-router-dom";

import {
  Search,
  ShoppingCart,
  UtensilsCrossed,
  UserRound,
  LogOut,
  ClipboardList,
} from "lucide-react";

import type { LoggedInUser } from "../App";
import "./Navbar.css";

type Props = {
  cartCount: number;
  onCartClick: () => void;
  onLoginClick: () => void;
  onMyOrdersClick: () => void;
  currentUser: LoggedInUser | null;
  onLogout: () => void;
};

function Navbar({
  cartCount,
  onCartClick,
  onLoginClick,
  onMyOrdersClick,
  currentUser,
  onLogout,
}: Props) {
  return (
    <header className="navbar">
      <Link to="/" className="navbar-logo">
        <UtensilsCrossed size={28} />
        <span>FoodHub</span>
      </Link>

      <nav className="navbar-links">
        <Link to="/">Home</Link>
        <Link to="/menu">Menu</Link>
        <Link to="/categories">Categories</Link>
        <Link to="/about">About</Link>
      </nav>

      <div className="navbar-actions">
        <Link
          to="/menu"
          className="navbar-search"
          aria-label="Search food"
        >
          <Search size={21} />
        </Link>

        <button
          className="navbar-cart"
          type="button"
          onClick={onCartClick}
        >
          <ShoppingCart size={21} />
          <span>Cart</span>
          <span className="cart-count">
            {cartCount}
          </span>
        </button>

        {currentUser ? (
          <>
            <button
              className="navbar-login"
              type="button"
              onClick={onMyOrdersClick}
              title="View your orders"
            >
              <ClipboardList size={18} />
              My Orders
            </button>

            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: "7px",
                fontWeight: 600,
                fontSize: "14px",
              }}
            >
              <UserRound size={18} />
              {currentUser.fullName}
            </span>

            <button
              className="navbar-login"
              type="button"
              onClick={onLogout}
              title="Logout"
            >
              <LogOut size={18} />
              Logout
            </button>
          </>
        ) : (
          <button
            className="navbar-login"
            type="button"
            onClick={onLoginClick}
          >
            <UserRound size={18} />
            Login
          </button>
        )}
      </div>
    </header>
  );
}

export default Navbar;