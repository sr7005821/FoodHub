import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const BASE_URL =
  "https://foodhub.shahzaib-webdeve.workers.dev";

const pages: Record<
  string,
  { title: string; description: string }
> = {
  "/": {
    title: "FoodHub - Online Food Ordering System",
    description:
      "Explore FoodHub, an online food ordering platform. Browse burgers, pizza, biryani, Chinese dishes and more, and order your favorite meals.",
  },

  "/menu": {
    title: "Food Menu - Burgers, Pizza & Desi Food - FoodHub",
    description:
      "Explore the FoodHub menu featuring burgers, shawarma, pizza, pasta, biryani and Chinese dishes. Browse prices and select your favorite meals.",
  },

  "/categories": {
    title: "Food Categories - Explore Cuisines - FoodHub",
    description:
      "Discover Fast Food, Desi, Italian and Chinese food categories on FoodHub. Explore different cuisines and find your favorite dishes.",
  },

  "/about": {
    title: "About FoodHub - Online Food Ordering Platform",
    description:
      "Learn about FoodHub, our mission and our online food ordering platform designed to make browsing meals and placing orders simple and convenient.",
  },
};

function PageSEO() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.replace(/\/+$/, "") || "/";
    const page = pages[path] || pages["/"];

    const url = BASE_URL + (pages[path] ? path : "/");

    document.title = page.title;

    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", page.description);

    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", url);

    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute("content", page.title);

    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute("content", page.description);

    document
      .querySelector('meta[property="og:url"]')
      ?.setAttribute("content", url);
  }, [pathname]);

  return null;
}

export default PageSEO;