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
      "Order delicious food online with FoodHub. Explore food options and enjoy convenient online food ordering.",
  },

  "/menu": {
    title: "Food Menu - FoodHub",
    description:
      "Explore the FoodHub menu and order your favorite meals, including Fast Food, Desi, Italian and Chinese cuisines.",
  },

  "/categories": {
    title: "Food Categories - FoodHub",
    description:
      "Browse different food categories on FoodHub and discover your favorite dishes.",
  },

  "/about": {
    title: "About Us - FoodHub",
    description:
      "Learn about FoodHub, our mission and our convenient online food ordering platform.",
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