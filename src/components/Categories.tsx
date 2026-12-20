import "./Categories.css";

const categories = [
  { name: "All", emoji: "🍽️", description: "All Delicious Foods" },
  { name: "Fast Food", emoji: "🍔", description: "Burgers & Snacks" },
  { name: "Desi", emoji: "🍛", description: "Traditional Meals" },
  { name: "Italian", emoji: "🍕", description: "Pizza & Pasta" },
  { name: "Chinese", emoji: "🥡", description: "Noodles & Rice" },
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
        <h1>Explore Our Food Categories</h1>
        <p>Choose your favorite food category.</p>
      </div>

      <div className="categories-grid">
        {categories.map((category) => (
          <button
            type="button"
            key={category.name}
            className={`category-card ${
              selected === category.name ? "active" : ""
            }`}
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