
export type Food = {
  id: number;
  name: string;
  category: string;
  price: number;
  rating: number;
  image: string;
  description: string;
};

export const foods: Food[] = [
  {
    id: 1,
    name: "Zinger Burger",
    category: "Fast Food",
    price: 650,
    rating: 4.8,
    image: "/images/zinger.jpg",
    description: "Crispy chicken burger with cheese"
  },
  {
    id: 2,
    name: "Chicken Shawarma",
    category: "Fast Food",
    price: 350,
    rating: 4.6,
    image: "/images/shawarma.jpg",
    description: "Juicy chicken with garlic sauce"
  },
  {
    id: 3,
    name: "Chicken Biryani",
    category: "Desi",
    price: 450,
    rating: 4.9,
    image: "/images/biryani.jpg",
    description: "Traditional spicy chicken biryani"
  },
  {
    id: 4,
    name: "Chicken Karahi",
    category: "Desi",
    price: 1400,
    rating: 4.8,
    image: "/images/karahi.jpg",
    description: "Authentic Pakistani chicken karahi"
  },
  {
    id: 5,
    name: "Italian Pizza",
    category: "Italian",
    price: 1200,
    rating: 4.7,
    image: "/images/pizza.jpg",
    description: "Cheesy pizza with fresh toppings"
  },
  {
    id: 6,
    name: "Alfredo Pasta",
    category: "Italian",
    price: 850,
    rating: 4.6,
    image: "/images/pasta.jpg",
    description: "Creamy Italian Alfredo pasta"
  },
  {
    id: 7,
    name: "Chicken Chow Mein",
    category: "Chinese",
    price: 750,
    rating: 4.7,
    image: "/images/chowmein.jpg",
    description: "Chinese noodles with chicken"
  },
  {
    id: 8,
    name: "Chicken Fried Rice",
    category: "Chinese",
    price: 650,
    rating: 4.5,
    image: "/images/friedrice.jpg",
    description: "Chinese-style chicken fried rice"
  }
];
