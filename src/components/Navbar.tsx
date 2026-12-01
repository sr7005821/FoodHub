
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
      <a href="#home" className="navbar-logo">
        <UtensilsCrossed size={28} />
        <span>FoodHub</span>
      </a>

      <nav className="navbar-links">
        <a href="#home">Home</a>
        <a href="#menu">Menu</a>
        <a href="#categories">Categories</a>
        <a href="#about">About</a>
      </nav>

      <div className="navbar-actions">
        <a
          href="#menu"
          className="navbar-search"
          aria-label="Search food"
        >
          <Search size={21} />
        </a>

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
