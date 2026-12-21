
# FoodHub – Online Food Ordering System

FoodHub is a full-stack online food ordering system built using React, TypeScript, ASP.NET Core Web API and PostgreSQL.

The project provides a responsive platform for browsing food menus, exploring cuisines, managing shopping carts, placing orders and managing customer orders through an admin dashboard.

## Live Website

Visit FoodHub:

https://foodhub.shahzaib-webdeve.workers.dev/

## Explore FoodHub

- [Home](https://foodhub.shahzaib-webdeve.workers.dev/)
- [Food Menu](https://foodhub.shahzaib-webdeve.workers.dev/menu)
- [Food Categories](https://foodhub.shahzaib-webdeve.workers.dev/categories)
- [About FoodHub](https://foodhub.shahzaib-webdeve.workers.dev/about)

## Project Preview

![FoodHub Food Ordering System](https://foodhub.shahzaib-webdeve.workers.dev/images/hero-food.webp)

## Customer Features

- User registration and login
- Food menu browsing
- Food category filtering
- Food search
- Shopping cart management
- Online order placement
- Cash on delivery selection
- Order history
- Order status tracking
- Responsive mobile and desktop design

## Admin Features

- Admin authentication
- Dashboard statistics
- Food item management
- Food image uploads
- Customer order management
- Order status updates
- Paginated order listings

## Food Categories

- Fast Food
- Desi Food
- Italian Food
- Chinese Food

Explore burgers, pizza, shawarma, biryani, pasta and other delicious meals.

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- CSS
- Lucide React

### Backend

- ASP.NET Core Web API
- C#
- Entity Framework Core
- JWT Authentication

### Database and Storage

- PostgreSQL
- Supabase
- Supabase Storage

### Deployment

- Cloudflare Workers
- Hostless
- GitHub
- Automated deployments

## Security Features

- Authentication and role-based authorization
- Secure HttpOnly authentication cookies
- CSRF protection
- API rate limiting
- Account lockout protection
- Password hashing
- Server-side input validation
- Database row-level security
- Image upload validation
- Content Security Policy
- HTTPS security headers

## Performance and SEO

FoodHub includes:

- Optimized WebP images
- Responsive image delivery
- Lazy loading
- Code splitting
- Static asset caching
- Page-specific metadata
- Canonical URLs
- XML sitemap
- robots.txt
- Schema.org structured data
- llms.txt for AI discoverability

### Recorded PageSpeed Insights Results

Audit date: December 21, 2026, 8:40 AM

| Category | Mobile | Desktop |
|---|---:|---:|
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| Agentic Browsing | 3/3 | 3/3 |

These results represent a recorded homepage laboratory audit. Scores may vary across future tests.

## System Architecture

Customer Browser
    |
React + TypeScript Frontend
    |
Cloudflare Workers API Proxy
    |
ASP.NET Core Web API
    |
PostgreSQL Database and Supabase Storage

## Getting Started

Clone the frontend repository:

```bash
git clone https://github.com/sr7005821/FoodHub.git
cd FoodHub
npm install
```

Build the project:

```bash
npm run build
```

Run the local Cloudflare Worker:

```bash
npx wrangler dev --port 8787
```

Open:

http://localhost:8787

The Worker uses the configured backend API. Full local authentication testing requires a compatible development backend configuration.

## Backend Repository

https://github.com/sr7005821/FoodHub-Backend

## Project Purpose

FoodHub is a software development project demonstrating full-stack web development, REST API integration, database management, authentication, responsive UI design, security and cloud deployment.

## Developer

Developed by Shahzaib.

GitHub: https://github.com/sr7005821

## Project Status

Deployed and under active development.

## Keywords

FoodHub, Online Food Ordering System, Food Ordering Project, React Food Ordering Website, ASP.NET Core Web API, PostgreSQL Food Ordering System, Full Stack Web Development.
