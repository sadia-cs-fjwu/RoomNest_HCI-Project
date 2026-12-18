# RoomNest Mobile App

A React Native + Expo starter mobile application for the RoomNest furniture shopping project. The app includes a shared visual identity and locally bundled furniture/room images adapted from the supplied RoomNest website project.

## Screens included
1. Home
2. Categories
3. Shop / product listing and category filters
4. Product Details
5. Search
6. Wishlist
7. Shopping Cart (quantity and remove controls)
8. Checkout (form validation and demo order confirmation)
9. Room Preview (room inspiration selector)
10. Profile
11. Login (front-end demo)
12. Signup (front-end demo)
13. Order Success

## Requirements
- Node.js (LTS recommended)
- npm
- Expo Go app on an Android/iOS phone, or Android emulator

## Run the app
1. Extract this ZIP.
2. Open the extracted `roomnest_mobile` folder in VS Code.
3. Open Terminal in that folder.
4. Run `npm install`.
5. Run `npx expo start`.
6. Install/open Expo Go on your phone and scan the QR code (phone and computer should use the same Wi-Fi; if needed run `npx expo start --tunnel`).

## Important project limitations
This is a functional front-end prototype. Cart and wishlist state are held in memory and reset when the app reloads. Login and signup are demo screens, not connected to a real authentication service or database. Checkout generates a local demo confirmation; no payment is processed. Room Preview currently provides selectable room inspiration images; it does not yet support uploading a personal room photo or placing 3D furniture. These can be developed as later enhancements.

## Technology
- React Native
- Expo SDK 54
- JavaScript
- React Hooks and component state
