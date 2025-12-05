# MoodSea VR - Interactive Ocean Sanctuary

An immersive WebXR experience for Meta Quest where you restore and cultivate your own underwater paradise.

## 🌊 Features

- **Hand Tracking**: Touch water to create realistic ripples
- **Interactive Coral**: Restore bleached coral with your hands
- **Dynamic Marine Life**: Fish population grows as water purity increases
- **Real-time Caustics**: Beautiful light patterns on the ocean floor
- **Gerstner Waves**: Realistic water simulation
- **Progression System**: Watch your ocean transform from murky to crystal clear

## 🚀 Quick Start

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Access the app at `https://localhost:3000`

**For Meta Quest testing:**
1. Find your local IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. Open Meta Quest browser
3. Navigate to `https://YOUR_IP:3000`
4. Accept the security warning (self-signed certificate)
5. Click "Enter VR" button

### Build for Production

```bash
npm run build
```

Deploy the `dist/` folder to:
- GitHub Pages
- Vercel
- Netlify
- Any static hosting

## 🎮 Controls

### Desktop/Mobile
- **Mouse/Touch**: Click water to create ripples
- **Scroll**: Navigate around the scene

### VR Mode (Meta Quest)
- **Hand Tracking**: Point and pinch to interact
- **Controllers**: Trigger button to select
- **Touch Water**: Creates ripples at touch point
- **Touch Gray Coral**: Restores color and releases fish

## 📦 Tech Stack

- **React 18** - UI framework
- **React Three Fiber** - React renderer for Three.js
- **@react-three/xr** - WebXR support with hand tracking
- **@react-three/drei** - Helpful Three.js components
- **Three.js** - 3D graphics library
- **Zustand** - State management
- **Vite** - Build tool

## 🎨 Project Structure

```
src/
├── components/
│   ├── Ocean.jsx         # Interactive water with ripples
│   ├── OceanFloor.jsx    # Sand terrain with caustics
│   ├── MarineLife.jsx    # Fish and coral
│   └── UI.jsx            # Stats overlay
├── store/
│   └── oceanStore.js     # Zustand state management
├── App.jsx               # Main app with XR setup
├── main.jsx              # Entry point
└── styles.css            # Global styles
```

## 🏆 Meta Horizon Start Competition

This project is built for the Meta Horizon Start Developer Competition 2025.

**Category**: Lifestyle
**Track**: Wellness & Mental Health through interactive ocean restoration

## 📝 Submission Checklist

- [x] WebXR VR mode support
- [x] Hand tracking integration
- [x] Interactive water surface
- [x] Real-time caustics
- [x] Progression system
- [ ] Record 3-minute demo video
- [ ] Upload to YouTube
- [ ] Deploy to production
- [ ] Submit on Devpost

## 🎥 Video Demo Requirements

- **Length**: Under 3 minutes
- **Platform**: YouTube (public)
- **Content**: Footage from Meta Quest browser
- **Show**:
  - Entering VR mode
  - Hand tracking interactions
  - Water ripple creation
  - Coral restoration
  - Ocean transformation (before/after)

## 🔧 Troubleshooting

### HTTPS Certificate Error
WebXR requires HTTPS. Vite creates a self-signed certificate. On Meta Quest:
1. Navigate to the URL
2. Click "Advanced"
3. Click "Proceed to site"

### Hand Tracking Not Working
1. Enable hand tracking in Quest settings
2. Ensure lighting is adequate
3. Check browser console for errors

### Performance Issues
- Reduce water geometry resolution (Ocean.jsx line 169)
- Lower fish count (MarineLife.jsx)
- Disable shadows for better FPS

## 📚 Resources

- [React Three Fiber Docs](https://docs.pmnd.rs/react-three-fiber)
- [@react-three/xr Docs](https://pmnd.rs/blog/reintroducing-react-three-xr)
- [Meta WebXR Docs](https://developers.meta.com/horizon/documentation/web/)
- [WebXR Hand Tracking](https://developers.meta.com/horizon/documentation/web/webxr-hands/)

## 🌟 Future Enhancements

- [ ] More coral species (staghorn, table, mushroom)
- [ ] Pollution cleanup mechanic
- [ ] Seaweed forests
- [ ] Bioluminescent creatures
- [ ] Day/night cycle
- [ ] Seasonal events
- [ ] Photo mode
- [ ] Multiplayer support

## 📄 License

MIT License - feel free to use and modify!

---

Built with 💙 for the ocean
