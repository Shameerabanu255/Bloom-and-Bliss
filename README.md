# Bloom-and-Bliss
 Bloom and Bliss website
# Bloom & Bliss — Online Flower Shop

A responsive floral storefront with an Express API, browser-persisted cart and wishlist, and a demo-only order flow. No payment processing is connected.

## Run locally

1. Install [Node.js](https://nodejs.org/) 18 or newer.
2. From this folder, install dependencies and start the app:

   ```sh
   npm install
   npm start
   ```

3. Visit [http://localhost:3000](http://localhost:3000).

For development with automatic server restarts, run `npm run dev`.

## API

- `GET /api/products` — the flower catalog.
- `POST /api/orders` — validates and accepts a demo order, returning an order ID. Orders are held in memory and reset when the server restarts.

Product photography is served from Unsplash and requires an internet connection.
