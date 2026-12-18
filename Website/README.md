# RoomNest

RoomNest is a responsive furniture storefront for browsing thoughtfully designed home furnishings in Pakistani rupees (PKR). It includes product details, cart and checkout flows, account pages, and an interactive room preview.

## Features

- Browse, search, sort, and filter a furniture catalogue.
- View product photos, dimensions, prices, and available finishes.
- View selected products in 3D and use AR on supported mobile devices from the product details page.
- Choose one of three sample rooms or upload a JPG/PNG room photo up to 5 MB. Place, drag, resize, rotate, flip, duplicate, and remove up to 12 transparent furniture cutouts; save the composition as a PNG.
- Browse preview-ready furniture by category, review placed items and their total, and add them to the cart.
- Manage a wishlist, cart, checkout, saved addresses, and order history.
- Responsive layouts, accessible labels and focus states, image fallbacks, and shared toast feedback.
- Persist storefront state in browser local storage.

## Tech stack

- React 19 and React Router
- Vite
- Plain CSS
- Google's `<model-viewer>` web component for 3D and AR
- Oxlint

## Install and run

Requires Node.js and npm.

```sh
npm install
npm run dev
```

Vite prints the local development URL after the server starts.

## Build and checks

```sh
npm run build
npm run lint
```

To serve the production build locally:

```sh
npm run preview
```

## Folder structure

```text
public/
  cutouts/       Furniture preview cutouts
  images/        Shared fallback images
  models/        3D furniture models
  rooms/         Sample room photos
src/
  context/       Shared storefront state
  data/          Product and catalogue data
  utils/         Shared helper functions
  App.jsx        Page components and route definitions
  RoomPreview.jsx
  ModelViewer.jsx
  StoreImage.jsx
  *.css          Application styles
```

## Pages and routes

RoomNest currently provides 14 explicit page routes and a wildcard 404 page:

| Page | Route |
| --- | --- |
| Home | `/` |
| Shop | `/shop` |
| Product details | `/product/:id` |
| Log in | `/login` |
| Sign up | `/signup` |
| Search results | `/search` |
| Room Preview | `/room-preview` |
| Wishlist | `/wishlist` |
| Cart | `/cart` |
| Checkout | `/checkout` |
| Order confirmation | `/order-confirmation` |
| Profile and orders | `/profile` |
| RoomNest for business | `/for-business` |
| Contact | `/contact` |
| Not found | `*` |
