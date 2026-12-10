# IRON GYM HUB

A full-stack physical-to-digital fitness platform built with **React Native (Expo)**, **Node.js / Express**, and **SQLite**, structured cleanly using the **Model–View–Controller (MVC)** pattern.

---

## The Problem

Most local gyms and independent fitness communities rely on fragmented, manual workflows that create friction for both members and trainers:

- **Disconnected Member Experience:** Gym memberships, class bookings, workout routines, and fitness gear purchases are scattered across paper sign-in sheets, WhatsApp chats, and separate payment channels.
- **Intimidating Fitness Jargon:** Beginners struggle to find the right classes or workout groups when programs are labeled with technical fitness terminology rather than clear, everyday goals.
- **Lack of Structured Accountability:** Members join fitness communities without a central place to save custom routines, follow curated trainer recommendations, or track their active classes and memberships in one profile.

## The Solution

**IRON GYM HUB** unifies physical gym operations, goal-driven fitness communities, and home-gym e-commerce into a single mobile-first platform:

- **One Unified Hub:** Combines digital membership activation (with M-Pesa Express & Card checkout simulation), real-time class reservations with live capacity tracking, and an integrated equipment store.
- **Goal-First Navigation:** Organizes classes and Connect Groups around clear, everyday goals and muscle focuses (*Weight Loss*, *Weight Gain*, *Glutes & Legs*, *Biceps & Triceps*, *Core & Abs*, *Cardio & Stamina*).
- **Actionable Member Profiles:** Lets users create custom workout routines inside any Connect Group and save them directly to their personal **Hub** dashboard alongside booked classes, joined groups, and order history.

---

## Core Features

- **Brand Splash & Persistent Authentication:** 3-second animated brand splash screen leading into a SQLite-backed registration and login flow with SHA-256 password hashing and role selection (`MEMBER` / `TRAINER`).
- **Gym Floor & Memberships (`Gym`):** Compact membership tiers with M-Pesa Express & Card checkout simulation, real-time floor class reservations with live capacity tracking, and direct access to community groups.
- **Fitness Connect Groups (`CGs`):** Goal and muscle-group communities featuring custom workout routine builders that save directly to the user's profile, curated coach workout recommendations, and community inbox links.
- **Iron Hub Market (`Store` & `Cart`):** Equipment catalog with category filters, interactive hover-to-add-to-cart controls, package options, and checkout supporting front-desk gym pickup or doorstep delivery.
- **Member Hub (`Hub`):** Personalized dashboard displaying active membership validity, saved custom routines, booked classes, joined Connect Groups, and order history.

---

## Project Architecture (MVC)

```text
ironhub-gym-mobile/
├── backend/
│   └── src/
│       ├── config/         # SQLite database schema & auto-seeding (plans, classes, groups, products)
│       ├── controllers/    # Auth, Gym, Group & Store business logic
│       ├── middleware/     # Token authentication middleware
│       ├── models/         # Data access queries
│       ├── routes/         # Express REST API endpoints
│       └── server.js       # Express entry point (port 5000)
└── mobile/
    ├── App.js              # Root shell, splash timer & floating pill navigation
    └── src/
        ├── controllers/    # useIronHubController state & API orchestration
        ├── models/         # REST API client wrapper
        ├── theme/          # Shared design tokens & equipment media
        └── views/          # SplashView, AuthView, GymView, GroupsView, StoreView, CartView, HubView