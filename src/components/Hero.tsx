
import { Link } from "react-router-dom";
import { ArrowRight, Clock3, Truck } from "lucide-react";
import "./Hero.css";

function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <span className="hero-tag">
          Fresh &bull; Fast &bull; Delicious
        </span>

        <h1>
          Delicious Food,
          <br />
          <span>Delivered to You!</span>
        </h1>

        <p>
          Discover your favorite meals from Fast Food, Desi,
          Italian and Chinese cuisines. Freshly prepared and
          delivered right to your doorstep.
        </p>

        <Link to="/menu" className="hero-button">
          Explore Menu <ArrowRight size={20} />
        </Link>

        <div className="hero-features">
          <span>
            <Truck size={20} /> Fast Delivery
          </span>

          <span>
            <Clock3 size={20} /> Fresh Meals
          </span>
        </div>
      </div>

      <div className="hero-image">
        <img
          src="/images/hero-food-v2-800.webp"
          srcSet="/images/hero-food-v2-480.webp 480w, /images/hero-food-v2-800.webp 800w, /images/hero-food-v2-1200.webp 1200w, /images/hero-food.webp 1600w"
          sizes="(max-width: 768px) 88vw, calc(43vw - 25px)"
          width={1600}
          height={900}
          alt="Delicious food"
          fetchPriority="high"
          loading="eager"
        />
      </div>
    </section>
  );
}

export default Hero;
