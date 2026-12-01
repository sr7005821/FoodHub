
import { useState } from "react";
import type { FormEvent } from "react";
import {
  UserRound,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  UtensilsCrossed,
  ArrowRight,
} from "lucide-react";
import "./Signup.css";

type Props = {
  onClose: () => void;
  onLoginClick: () => void;
};

function Signup({ onClose, onLoginClick }: Props) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        
      `${import.meta.env.VITE_API_URL}/api/auth/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const message =
          data.message ||
          data.title ||
          "Registration failed. Please try again.";

        throw new Error(message);
      }

      setSuccess(
        "Account created successfully! You can now login."
      );

      setFullName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setConfirmPassword("");

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-overlay">
      <div className="signup-container">
        <button
          type="button"
          className="signup-close"
          onClick={onClose}
          aria-label="Close signup"
        >
          ×
        </button>

        <div className="signup-brand">
          <UtensilsCrossed size={34} />
          <h2>FoodHub</h2>
        </div>

        <h1>Create Account</h1>
        <p>Join FoodHub and enjoy delicious meals!</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="signup-name">
            Full Name
          </label>

          <div className="signup-input">
            <UserRound size={19} />
            <input
              id="signup-name"
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <label htmlFor="signup-email">
            Email Address
          </label>

          <div className="signup-input">
            <Mail size={19} />
            <input
              id="signup-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label htmlFor="signup-phone">
            Phone Number
          </label>

          <div className="signup-input">
            <Phone size={19} />
            <input
              id="signup-phone"
              type="tel"
              placeholder="03XXXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              pattern="03[0-9]{9}"
              title="Enter an 11-digit Pakistani mobile number"
              required
            />
          </div>

          <label htmlFor="signup-password">
            Password
          </label>

          <div className="signup-input">
            <Lock size={19} />
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              placeholder="Create password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Show or hide password"
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          </div>

          <label htmlFor="signup-confirm">
            Confirm Password
          </label>

          <div className="signup-input">
            <Lock size={19} />
            <input
              id="signup-confirm"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className="signup-error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p
              role="status"
              style={{
                color: "#16a34a",
                textAlign: "center",
                marginBottom: "15px",
                fontWeight: 600,
              }}
            >
              {success}
            </p>
          )}

          <button
            type="submit"
            className="signup-submit"
            disabled={loading}
          >
            {loading
              ? "Creating Account..."
              : "Create Account"}

            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="signup-switch">
          Already have an account?{" "}
          <button
            type="button"
            onClick={onLoginClick}
          >
            Login
          </button>
        </p>
      </div>
    </div>
  );
}

export default Signup;
