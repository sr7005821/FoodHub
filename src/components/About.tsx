
import {
  UtensilsCrossed,
  ShoppingCart,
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
          About <span>FoodHub</span>
        </h1>

        <p>
          A modern online food ordering system designed
          for a simple and convenient experience.
        </p>
      </div>

      <div className="about-intro">
        <div className="about-image">
          <img
            src="/images/hero-food-v2-800.webp"
            srcSet="/images/hero-food-v2-480.webp 480w, /images/hero-food-v2-800.webp 800w, /images/hero-food-v2-1200.webp 1200w, /images/hero-food.webp 1600w"
            sizes="(max-width: 768px) calc(100vw - 32px), (max-width: 1200px) 46vw, 554px"
            width={1600}
            height={900}
            alt="Selection of burgers, pizza, biryani and pasta"
            decoding="async"
          />
        </div>

        <div className="about-content">
          <h2>What Is FoodHub?</h2>

          <p>
            FoodHub is a full-stack online food ordering
            project that makes browsing menus, selecting
            meals and placing orders simple and convenient.
          </p>

          <p>
            Explore Fast Food, Desi, Italian and Chinese
            cuisines, including burgers, pizza, shawarma,
            biryani and pasta. Browse food categories,
            compare prices and manage your shopping cart.
          </p>

          <h2>Our Mission</h2>

          <p>
            Our mission is to demonstrate a user-friendly
            food ordering experience with responsive
            design, account protection and efficient
            order management.
          </p>

          <h2>Technology Behind FoodHub</h2>

          <p>
            FoodHub is built using React and TypeScript
            for the frontend, ASP.NET Core Web API for
            the backend, and PostgreSQL for database
            management.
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
            <h3>Explore Food Categories</h3>
            <p>
              Discover a variety of meals from different
              cuisines and browse available prices.
            </p>
          </div>

          <div className="about-card">
            <ShoppingCart size={36} />
            <h3>Easy Online Ordering</h3>
            <p>
              Add meals to your cart, manage quantities
              and place orders online.
            </p>
          </div>

          <div className="about-card">
            <Clock3 size={36} />
            <h3>Order Tracking</h3>
            <p>
              View your order history and check the
              current status of your orders.
            </p>
          </div>

          <div className="about-card">
            <ShieldCheck size={36} />
            <h3>Account Protection</h3>
            <p>
              Built with authentication, authorization
              and security features to help protect
              your account.
            </p>
          </div>
        </div>
      </div>

      <div className="about-bottom">
        <Heart size={32} />
        <h2>Complete Food Ordering Experience</h2>
        <p>
          FoodHub includes customer ordering features
          and an admin dashboard for managing food
          items and customer orders.
        </p>

        <Link to="/menu" className="about-button">
          Explore FoodHub Menu
        </Link>
      </div>
    </section>
  );
}

export default About;
