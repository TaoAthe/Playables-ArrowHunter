# 🏹 Arrow Master - Archery Challenge

A fast-paced archery game built for YouTube Playables. Test your aim and reflexes in a 60-second challenge!

## 🎮 Game Features

- **60-Second Time Challenge** - Score as much as you can!
- **Dynamic Targets** - Stationary, moving, and bonus targets
- **Flying Birds** - Hit rare birds for massive bonus points (300-500 pts)
- **Progressive Difficulty** - Moving targets appear after 10 hits
- **Streak System** - Build combos for multiplier bonuses
- **Epic Explosions** - Satisfying particle effects with shockwaves
- **Procedural Audio** - All sounds generated with Web Audio API
- **High Score Tracking** - Beat your personal best!
- **Mobile Support** - Touch controls and responsive design

## 🎯 How to Play

### Desktop Controls
- **A/D or Arrow Keys** - Move archer left/right
- **Mouse** - Aim at targets
- **Right Click & Hold** - Charge your shot
- **Release** - Fire arrow

### Mobile Controls
- **Arrow Buttons** - Move archer
- **Touch & Hold** - Charge shot
- **Release** - Fire arrow

## 🐦 Bird System

After hitting 5 targets, flying birds start appearing:
- 🐦 **Regular Birds**: 300 points, medium speed
- 🦅 **Fast Eagles**: 500 points, high speed
- 30% chance to change flight path mid-air
- Fly away if missed - one chance only!

## 🌟 Scoring

- **Base Points**: Target size × distance
- **Moving Targets**: 1.5× multiplier
- **Bonus Targets** (Gold): 2× multiplier
- **Streak Bonus**: 3+ consecutive hits = 10% extra per hit
- **Birds**: 300-500 points

## 🛠️ Technical Details

- **Pure HTML5 Canvas** + Vanilla JavaScript
- **No external dependencies**
- **<50MB total size** (YouTube Playables optimized)
- **60 FPS smooth gameplay**
- **Procedural audio** using Web Audio API
- **LocalStorage** for high score persistence

## 🎨 Visual Features

- Parallax depth field with animated hills
- Massive target explosions with multiple particle types
- Shockwave rings on impact
- Smoke and debris effects
- Fading arrows
- Floating score text

## 📱 YouTube Playables Ready

Optimized for YouTube's Playables platform:
- Fast loading (<50MB)
- Instant replay capability
- Mobile-friendly controls
- Quick 60-second sessions
- No external assets required

## 🚀 Getting Started

Simply open `index.html` in a modern web browser or serve with any web server:

```bash
# Python
python -m http.server 8080

# Node.js
npx http-server

# PHP
php -S localhost:8080
```

Then navigate to `http://localhost:8080`

## 📄 License

Feel free to use and modify for your projects!

## 🎯 Credits

Created with ❤️ for YouTube Playables
