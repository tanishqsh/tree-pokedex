# 🌳 Tree Pokédex

A mobile-first web app for discovering and collecting trees during your daily walks, Pokédex-style.

## Features

- 📷 **Camera Capture** - Take photos of trees on your walks
- 🤖 **AI Identification** - Claude Vision API automatically identifies tree species
- 🎴 **Pokédex Interface** - Beautiful card-based collection with discovery animations
- 💾 **Local Storage** - All data saved in browser (no backend required)
- 📱 **PWA Ready** - Install on mobile for native app experience
- 📍 **Location Tracking** - Optional GPS coordinates for each discovery

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up API Key
Create a `.env` file in the project root:
```
ANTHROPIC_API_KEY=your_key_here
```

### 3. Start the API Server
```bash
node api.js
```

### 4. Start the Dev Server
In a new terminal:
```bash
npm run dev
```

### 5. Open in Browser
Navigate to `http://localhost:5173`

## Usage

1. **Discover Trees** - Click "Discover New Tree" and take a photo
2. **AI Identifies** - Claude analyzes the image and identifies the species
3. **Collection Grows** - Each tree is saved to your personal collection
4. **Browse & Learn** - View your collection, read about each tree

## Tech Stack

- **Frontend**: Vanilla JS + Vite (lightweight, fast)
- **AI**: Anthropic Claude 3.5 Sonnet (vision API)
- **Storage**: LocalStorage (no database needed)
- **Styling**: Custom CSS with Pokédex aesthetic
- **PWA**: Progressive Web App manifest

## Production Build

```bash
npm run build
npm run preview
```

## Mobile Installation

On mobile browsers:
1. Open the app
2. Tap "Add to Home Screen"
3. Use like a native app

---

Built with 🌲 by Orange
