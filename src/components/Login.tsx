
import { useState } from "react";
import type { FormEvent } from "react";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  UtensilsCrossed,
  ArrowRight,
} from "lucide-react";

import type { LoggedInUser } from "../App";
import "./Login.css";

type Props = {
  onClose: () => void;
  onSignupClick: () => void;
  onLoginSuccess: (
    user: LoggedInUser,
    csrfToken: string
  ) => void;
};

type LoginResponse = {
  message?: string;
  userId?: number;
  fullName?: string;
  email?: string;
  role?: string;
  csrfToken?: string;
  title?: string;
};

function Login({
  onClose,
  onSignupClick,
  onLoginSuccess,
}: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/login`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      );

      const data: LoginResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.title ||
          "Login failed. Please try again."
        );
      }

      if (
        typeof data.userId !== "number" ||
        typeof data.fullName !== "string" ||
        typeof data.email !== "string" ||
        typeof data.role !== "string"
      ) {
        throw new Error(
          "Invalid login response from server."
        );
      }

      if (
        typeof data.csrfToken !== "string" ||
        !data.csrfToken
      ) {
        throw new Error(
          "Login response is missing the security token."
        );
      }

      setPassword("");

      onLoginSuccess(
        {
          userId: data.userId,
          fullName: data.fullName,
          email: data.email,
          role: data.role,
        },
        data.csrfToken
      );
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Cannot connect to server. Check backend API."
          : err instanceof Error
            ? err.message
            : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-overlay">
      <div className="login-container">
        <button
          className="login-close"
          type="button"
          onClick={onClose}
          aria-label="Close login"
        >
          ×
        </button>

        <div className="login-brand">
          <UtensilsCrossed size={38} />
          <h2>FoodHub</h2>
        </div>

        <h1>Welcome Back!</h1>
        <p>Login to continue ordering delicious food.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="login-email">
            Email Address
          </label>

          <div className="login-input">
            <Mail size={19} />
            <input
              id="login-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label htmlFor="login-password">
            Password
          </label>

          <div className="login-input">
            <Lock size={19} />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          </div>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="login-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="login-switch">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={onSignupClick}
          >
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
}

export default Login;
