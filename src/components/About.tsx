import {
  UtensilsCrossed,
  Truck,
  Clock3,
  ShieldCheck,
  Heart,
} from "lucide-react";

import { Link } from "react-router-dom";
import "./About.css";

function About() {
  return (
    <section className="about-page" id="about">
      <div className="about-heading">
        <span className="about-tag">About Us</span>

        <h1>
          Welcome to <span>FoodHub</span>
        </h1>

        <p>
          Your favorite food, just a few clicks away.
        </p>
      </div>

      <div className="about-intro">
        <div className="about-image">
          <img
            src="/images/hero-food.webp"
            alt="FoodHub delicious meals" decoding="async"
          />
        </div>

        <div className="about-content">
          <h2>Who We Are</h2>

          <p>
            FoodHub is an online food ordering platform
            designed to make food ordering simple,
            convenient, and enjoyable.
          </p>

          <p>
            Explore a variety of delicious meals, including
            Fast Food, Desi, Italian, and Chinese cuisines.
            Browse our menu, select your favorite dishes,
            and place your order online.
          </p>

          <h2>Our Mission</h2>

          <p>
            Our mission is to provide a convenient food
            ordering experience through a user-friendly
            platform, reliable service, and quality meals.
          </p>

          <Link to="/menu" className="about-button">
            Explore Our Menu
          </Link>
        </div>
      </div>

      <div className="about-features">
        <h2>Why Choose FoodHub?</h2>

        <div className="about-grid">
          <div className="about-card">
            <UtensilsCrossed size={36} />
            <h3>Delicious Food</h3>
            <p>
              Explore a variety of meals from different
              cuisines.
            </p>
          </div>

          <div className="about-card">
            <Truck size={36} />
            <h3>Convenient Delivery</h3>
            <p>
              Order your favorite meals from the comfort
              of your home.
            </p>
          </div>

          <div className="about-card">
            <Clock3 size={36} />
            <h3>Easy Ordering</h3>
            <p>
              Browse, select, and order food in just a
              few simple steps.
            </p>
          </div>

          <div className="about-card">
            <ShieldCheck size={36} />
            <h3>Account Protection</h3>
            <p>
              Built with security features to help
              protect your account.
            </p>
          </div>
        </div>
      </div>

      <div className="about-bottom">
        <Heart size={32} />
        <h2>Good Food, Great Experience</h2>
        <p>
          Discover your next favorite meal with FoodHub.
        </p>

        <Link to="/menu" className="about-button">
          Order Now
        </Link>
      </div>
    </section>
  );
}

export default About;