
import "./Categories.css";

const categories = [
  {
    name: "All",
    emoji: "🍽️",
    description: "Explore the Complete Food Menu",
  },
  {
    name: "Fast Food",
    emoji: "🍔",
    description: "Burgers, Shawarma & Snacks",
  },
  {
    name: "Desi",
    emoji: "🍛",
    description: "Biryani & Traditional Meals",
  },
  {
    name: "Italian",
    emoji: "🍕",
    description: "Pizza & Pasta",
  },
  {
    name: "Chinese",
    emoji: "🥡",
    description: "Noodles & Chinese Rice",
  },
];

type Props = {
  selected: string;
  onSelect: (category: string) => void;
};

function Categories({ selected, onSelect }: Props) {
  return (
    <section className="categories-section" id="categories">
      <div className="categories-heading">
        <span>EXPLORE OUR CUISINES</span>
        <h1>FoodHub Food Categories</h1>
        <p>
          Explore Fast Food, Desi, Italian and Chinese
          cuisines. Choose a category to discover meals
          and browse the FoodHub online food menu.
        </p>
      </div>

      <div className="categories-grid">
        {categories.map((category) => (
          <button
            type="button"
            key={category.name}
            className={`category-card ${
              selected === category.name ? "active" : ""
            }`}
            aria-pressed={selected === category.name}
            onClick={() => onSelect(category.name)}
          >
            <span
              className="category-emoji"
              aria-hidden="true"
            >
              {category.emoji}
            </span>

            <span className="category-name">
              {category.name}
            </span>

            <span className="category-description">
              {category.description}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default Categories;
