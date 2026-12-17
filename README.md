# Travel Trader ✈️🌍

![Travel Trader Banner](https://github.com/barlakshan/travel-trader/blob/main/responsive-landingpage-design.png)  
*A stunning and user-friendly travel booking website frontend built with modern web technologies.*

## 🚀 Live Demo
🔗 [Travel Trader Live Demo](https://travel-trader.vercel.app/)

## 📌 Project Overview
Travel Trader is an elegant and intuitive travel booking website frontend, designed for seamless navigation and an enhanced user experience. It offers visually appealing UI components and smooth animations to create an engaging experience for travelers.


## 🛠️ Features
- 🌍 **Destination slider** (Yala, Ella, Galle) that drives the hero title, background and attractions on the whole page.
- 🎨 **Responsive design** with a mobile menu, from phones to large desktops.
- 🎬 **Smooth animations**: cross-fading backgrounds, scroll reveals (AOS) and smooth in-page navigation.
- 📍 **Most Attractive Places** timeline for each destination.
- 🗺️ **View Points** with best-time-to-visit info and Google Maps routes.
- 🏷️ **Booking form** with validation (front-end only; connect it to your own API or email service in `src/components/booking/Booking.jsx`).

## 🧰 Tech Stack
React 18, Vite 6, Tailwind CSS 4, Swiper, AOS, react-scroll, react-icons, lucide-react.

## 🔧 Installation & Setup

To run this project locally, follow these steps:

```sh
# Clone the repository
git clone https://github.com/barlakshan/travel-trader.git

# Navigate into the project directory
cd travel-trader

# Install dependencies
npm install

# Start the development server
npm run dev   # http://localhost:3000

# Build for production
npm run build
```

## 📜 License
This project is licensed under the MIT License.

## 🤝 Contributing
Contributions are welcome! If you have suggestions or want to enhance the project, feel free to open an issue or submit a pull request.

## 📬 Contact
For inquiries or collaboration, visit my GitHub profile [@barlakshan](https://github.com/barlakshan).

## Admin dashboard, bookings & email

The site has a small Express API (`server/`) that stores bookings and admin-added tours
in `server/data/db.json`, saves uploaded images in `server/uploads/`, and sends emails over SMTP.

### Setup

1. Copy `.env.example` to `.env` and set at least `ADMIN_PASSWORD`.
   Add the `SMTP_*` settings to send real emails. Without them, emails are only printed to the server console.
   For Gmail, use `smtp.gmail.com`, port `465`, and an [App Password](https://myaccount.google.com/apppasswords).
2. Run the API and the site in two terminals:

   ```bash
   npm run server   # API on http://localhost:5000
   npm run dev      # site on http://localhost:3000 (proxies /api to the server)
   ```

3. Open **http://localhost:3000/admin** and log in with `ADMIN_PASSWORD`.

### What it does

- **Bookings:** every form submission is saved. The customer gets a "request received" email, and `ADMIN_EMAIL` gets an alert.
  In the dashboard, **Confirm** sends the customer a confirmation email (with an optional message from you);
  **Cancel** sends a cancellation email.
- **Tours:** add a tour with a cover image, background, gallery and highlights. It appears immediately in the
  hero slider, the "Most Attractive" section, the booking dropdown and the footer.

### Production

`npm run build && npm start` serves the built site and the API from one Node process on `PORT`.
The host needs a persistent disk for `server/data` and `server/uploads`. Static-only hosts such as
Netlify or GitHub Pages can't run the API.
