import { useEffect, useState } from "react";
import { Search, Star, ShoppingCart } from "lucide-react";
import { foods as localFoods } from "../data/foods";
import type { Food } from "../data/foods";
import "./FoodGrid.css";

const categories = [
  "All",
  "Fast Food",
  "Desi",
  "Italian",
  "Chinese",
];

type Props = {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  onAddToCart: (food: Food) => void;
};

type ApiFood = {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
};

function FoodGrid({
  selectedCategory,
  onCategoryChange,
  onAddToCart,
}: Props) {


  const [search, setSearch] = useState("");
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadFoods() {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/foods`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch foods");
        }

        const apiFoods: ApiFood[] = await response.json();

        const mappedFoods: Food[] = apiFoods
          .filter((food) => food.isAvailable)
          .map((food) => {
            const localFood = localFoods.find(
              (item) => item.id === food.id
            );

            return {
              id: food.id,
              name: food.name,
              description: food.description,
              category: localFood?.category ?? food.category,
              price: food.price,
              rating: localFood?.rating ?? 0,
              image:
                food.imageUrl ||
                localFood?.image ||
                "/images/placeholder.jpg",
            };
          });

        setFoods(mappedFoods);
        setError("");
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error(err);
        setError(
          "Unable to load foods. Please check backend API."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadFoods();

    return () => controller.abort();
  }, []);

  const filteredFoods = foods.filter((food) => {
    const matchesCategory =
      selectedCategory === "All" ||
      food.category === selectedCategory;

    const matchesSearch = food.name
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <section className="food-section" id="menu">
      <div className="food-heading">
        <span>OUR DELICIOUS MENU</span>
        <h1>Explore the FoodHub Menu</h1>
        <p>Browse burgers, pizza, shawarma, biryani, pasta and Chinese dishes. Explore meal prices and order your favorite food online.</p>
      </div>

      <div className="food-search">
        <Search size={21} />
        <input
          type="search"
          aria-label="Search food"
          placeholder="Search pizza, burger, biryani..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div
        className="menu-filters"
        role="group"
        aria-label="Food categories"
      >
        {categories.map((category) => (
          <button
            type="button"
            key={category}
            className={`menu-filter ${
              selectedCategory === category ? "active" : ""
            }`}
            aria-pressed={selectedCategory === category}
            onClick={() => onCategoryChange(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {loading && (
        <p className="no-food">
          Loading delicious foods...
        </p>
      )}

      {error && <p className="no-food" role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <div className="menu-results">
            <h2>
              {selectedCategory === "All"
                ? "All Foods"
                : selectedCategory}
            </h2>

            <span>
              {filteredFoods.length} items available
            </span>
          </div>

          <div className="food-grid">
            {filteredFoods.map((food, index) => (
              <article className="food-card" key={food.id}>
                <img
                  src={food.image}
                  alt={food.name} loading={index < 4 ? "eager" : "lazy"}
                  decoding="async"
                />

                <div className="food-info">
                  <span className="food-category">
                    {food.category}
                  </span>

                  <h3>{food.name}</h3>
                  <p>{food.description}</p>

                  <div className="food-rating">
                    <Star size={17} fill="currentColor" />
                    {food.rating}
                  </div>

                  <div className="food-bottom">
                    <strong>Rs. {food.price}</strong>

                    <button
                      type="button"
                      onClick={() => onAddToCart(food)}
                    >
                      <ShoppingCart size={17} />
                      Add
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredFoods.length === 0 && (
            <p className="no-food">
              No food found. Try another search!
            </p>
          )}
        </>
      )}
    </section>
  );
}

export default FoodGrid;
