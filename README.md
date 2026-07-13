# 🍛 Halal Kitchen — Digital Empowerment Platform

**Built for the 3MTT Knowledge Showcase 2026**

> *"A Digital Empowerment Platform for Small Restaurants and Communities"*

---

## 📌 Elevator Pitch

> **I developed a Digital Empowerment Platform for Small Restaurants and Communities. Using Halal Kitchen as a demonstration, the platform enables local food businesses to establish an online presence, receive digital orders, manage menus, access business insights, and improve customer engagement. The goal is to help small restaurants participate in Nigeria's digital economy using affordable and accessible technology.**

---

## 📌 Problem Statement

Across Nigeria, many small restaurants still rely entirely on walk-in customers and manual, pen-and-paper order taking. This limits their reach, makes it hard to track performance, and leaves them with no digital presence in a market increasingly moving online. At the same time, food insecurity and limited access to affordable meals remain real challenges in many communities.

---

## 💡 Solution

Halal Kitchen is a **Digital Empowerment Platform** that provides:

- A complete, professional digital ordering presence without requiring expensive software
- Easy browsing, ordering, and payment via WhatsApp — a channel customers already trust
- A simple admin dashboard giving business owners real visibility into their operations
- Social value through community meal donations, student discounts, and local vendor support

---

## 🎯 Objectives

- Give a small restaurant a complete, professional digital ordering presence
- Make it easy for customers to browse, order, and pay via WhatsApp
- Demonstrate how a simple admin dashboard can give business owners real visibility
- Show how a commercial platform can also create social value

---

## ✨ Features

**Customer-facing**
- Digital menu with search, category filters, and sorting (price, alphabetical)
- Shopping cart with quantity controls and persistent state (localStorage)
- WhatsApp-based checkout with delivery/pickup options and a student discount code
- Favourite meals, "Today's Special" and "Popular Meals" highlights
- Nutrition information per meal (calories, protein, allergens, halal certification)
- Customer star ratings and reviews stored in browser
- Live open/closed status with a countdown to closing
- Community features: surplus meal deals, "donate a meal", local vendor spotlight
- FAQ section with accordion
- Installable as a Progressive Web App with offline support
- Toast notifications for user feedback
- Animated counters and scroll-reveal animations
- Back-to-top button and offline detection banner

**Admin Dashboard** (`admin.html`, demo passcode: `admin123`)
- **Menu Management:** Add, edit, and remove menu items; toggle availability and update prices live
- **Business Analytics:** Today's Orders, Revenue, Popular Meal, Customer Satisfaction
- **Community Impact:** Restaurants Digitized, Local Jobs Supported, Meals Ordered, CO₂ Saved
- **AI Business Insights:** Simulated data-driven recommendations
- **Community Notice Board:** Live updates feed
- **Activity Feed:** Recent platform activities
- **Community Benefits:** Digital Inclusion, Business Growth, Employment Support, etc.
- **SDG Alignment:** UN Sustainable Development Goals visual display
- **Export Report:** Download a community impact report as a .txt file
- **Colour-coded Stat Cards:** Green, Blue, Orange, Purple for visual distinction

---

## 🏗️ System Architecture
                                      ┌─────────────────────────────────────┐
                                      │             CUSTOMER                │
                                      │      (Web Browser / Mobile User)    │
                                      └─────────────────┬───────────────────┘
                                                        │
                                                        │ HTTP Request
                                                        ▼
               ┌─────────────────────────────────────────────────────────────────────┐
               │                 HALAL KITCHEN WEB PLATFORM                          │
               │      Digital Empowerment Platform for Small Restaurants             │
               └─────────────────┬───────────────────────────────────────────────────┘
                                 │
        ┌────────────────────────┼────────────────────────┐
        │                        │                        │
        ▼                        ▼                        ▼
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────────┐
│ Digital Menu     │   │ Shopping Cart    │   │ Customer Engagement  │
│ • Food Display   │   │ • Add to Cart    │   │ • Contact Form       │
│ • Categories     │   │ • Quantity       │   │ • Google Maps        │
│ • Pricing        │   │ • Total Price    │   │ • WhatsApp Chat      │
└─────────┬────────┘   └─────────┬────────┘   └──────────┬───────────┘
          │                      │                       │
          └──────────────┬───────┴───────────────┬───────┘
                         │
                         ▼
             ┌──────────────────────────────┐
             │      ORDER PROCESSING         │
             │ • Order Summary               │
             │ • WhatsApp Checkout           │
             │ • Customer Confirmation       │
             └──────────────┬───────────────┘
                            │
                            ▼
                 ┌────────────────────────┐
                 │     RESTAURANT STAFF   │
                 │  Receive Customer Order│
                 └────────────┬───────────┘
                              │
                              ▼
              ┌────────────────────────────────┐
              │        ADMIN DASHBOARD          │
              │        (admin.html)             │
              ├────────────────────────────────┤
              │ • Menu Management              │
              │ • Add/Edit/Delete Meals        │
              │ • Price Management             │
              │ • Availability Control         │
              │ • Restaurant Statistics        │
              │ • Business Dashboard           │
              │ • Community Impact Dashboard   │
              └──────────────┬─────────────────┘
                             │
                             ▼
              ┌────────────────────────────────┐
              │      LOCAL DATA STORAGE         │
              │        (localStorage)           │
              ├────────────────────────────────┤
              │ • Cart Information             │
              │ • Orders (Simulation)          │
              │ • Menu Records                 │
              │ • Analytics                    │
              │ • Dashboard Statistics         │
              └──────────────┬─────────────────┘
                             │
                             ▼
             ┌──────────────────────────────────┐
             │     COMMUNITY DEVELOPMENT         │
             ├──────────────────────────────────┤
             │ • Digital Inclusion              │
             │ • SME Empowerment                │
             │ • Business Visibility            │
             │ • Employment Support             │
             │ • Improved Customer Access       │
             │ • Local Economic Growth          │
             └──────────────────────────────────┘

**Data Flow:**
1. Customer browses menu on the website
2. Customer adds items to cart
3. Customer checks out via WhatsApp
4. Restaurant receives order
5. Admin dashboard tracks orders and analytics
6. All data is stored in the browser (localStorage) — no backend required

---

## 🛠 Technology Stack
                   HTML5
                     │
                     ▼
                 CSS3 Styling
                     │
                     ▼
          JavaScript Application Logic
                     │
      ┌──────────────┼──────────────┐
      ▼              ▼              ▼
 Shopping Cart   Admin Panel   Analytics
      │              │              │
      └──────────────┼──────────────┘
                     ▼
              Browser localStorage
                     │
                     ▼
        WhatsApp + Google Maps + PWA

## 🌍 Community Impact & SDG Alignment

The platform ties commercial features directly to community benefit:
| Feature | Community Benefit | SDG Alignment |
|---------|-------------------|---------------|
| Community Meal Deals | Reduces food waste, offers discounted meals | SDG 2 — Zero Hunger |
| Feed Someone (meal donation) | Direct food support for people in need | SDG 2 — Zero Hunger |
| Local Vendor Sourcing | Keeps income within the local economy | SDG 8 — Decent Work & Economic Growth |
| Student Discount | Affordable feeding for students | SDG 2 / SDG 11 |
| Digital Menu & Ordering | Brings a small business online affordably | SDG 9 — Industry, Innovation & Infrastructure |
| Overall Platform | Supports small-business resilience in a growing city | SDG 11 — Sustainable Cities & Communities |

---

## 🔧 Installation & Local Setup

No build tools or dependencies required.

1. Download or clone this project folder
2. Make sure the `images/` folder sits alongside `index.html`
3. Open `index.html` directly in a browser, **or**, for full PWA/offline functionality, serve it locally:
   ```bash
   python3 -m http.server 8000
