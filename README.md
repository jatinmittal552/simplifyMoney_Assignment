# Metal Markets – Expo React Native App

A modern Expo React Native app for live precious and industrial metal prices, featuring animated UI, detailed price breakdowns, and a clean tabbed interface.

## Features

- **Live Metal Prices:** Gold, Silver, Platinum, Palladium, Copper, Aluminum, Zinc, Nickel.
- **Animated Tiles:** Smooth entrance, pulse, and shimmer loading skeletons.
- **Detailed Metal View:** Price stats, market data, timing info, and metal descriptions.
- **Tabbed Navigation:** Markets and Settings tabs using Expo Router.
- **Mock Data Service:** Simulates realistic price changes and network delays.
- **TypeScript:** Strict typing for safety and maintainability.

## Project Structure

```
.
├── app/                  # App entry, navigation, and screens
│   ├── _layout.tsx
│   ├── +not-found.tsx
│   ├── metal-details.tsx
│   └── (tabs)/
│       ├── _layout.tsx
│       ├── index.tsx
│       └── settings.tsx
├── components/           # Reusable UI components
│   ├── LoadingSkeleton.tsx
│   └── MetalTile.tsx
├── hooks/                # Custom React hooks
│   └── useFrameworkReady.ts
├── services/             # Data fetching and business logic
│   └── metalService.ts
├── types/                # TypeScript type definitions
│   └── metal.ts
├── assets/               # Images and icons
│   └── images/
├── .expo/                # Expo config/types (auto-generated)
├── package.json
├── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)

### Installation

1. **Clone the repository:**
   ```sh
   git clone https://github.com/your-username/your-repo.git
   cd your-repo
   ```

2. **Install dependencies:**
   ```sh
   npm install
   ```

3. **Start the development server:**
   ```sh
   npx expo start   
   ```

4. **Open in Expo Go app** (scan the QR code from your terminal).



## Code Overview

- **Main Screen:** [`app/(tabs)/index.tsx`](app/(tabs)/index.tsx)  
  Shows animated tiles for each metal with live price data.

- **Metal Details:** [`app/metal-details.tsx`](app/metal-details.tsx)  
  Detailed stats, price history, and info for a selected metal.

- **Reusable Components:**  
  - [`components/MetalTile.tsx`](components/MetalTile.tsx): Metal price tile with animation.
  - [`components/LoadingSkeleton.tsx`](components/LoadingSkeleton.tsx): Shimmer/pulse loading placeholder.

- **Data Service:**  
  - [`services/metalService.ts`](services/metalService.ts): Mock API for metal prices.

- **Types:**  
  - [`types/metal.ts`](types/metal.ts): TypeScript interfaces for metals and prices.

## Customization

- **Add More Metals:**  
  Edit the `METALS` array in [`app/(tabs)/index.tsx`](app/(tabs)/index.tsx).

- **API Integration:**  
  Replace the mock logic in [`services/metalService.ts`](services/metalService.ts) with real API calls.

