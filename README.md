# Weather Website - Premium SaaS

A world-class, production-grade weather website built with the MERN stack.

## Features

### Weather Features

- Current weather with detailed metrics
- Hourly forecast (48 hours)
- 7-day forecast
- Air Quality Index (AQI)
- UV index
- Pressure, humidity, visibility
- Wind speed and direction
- Sunrise/sunset times
- Severe weather alerts

### Location Features

- Browser GPS detection
- Location permission handling with fallbacks
- City search with autocomplete
- Saved locations and favorites
- Recent searches history
- Geolocation fallback to IP-based detection

### User Features

- Secure authentication (JWT + refresh tokens)
- Personalized dashboard
- Profile management
- Notification preferences
- Search history

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: MongoDB
- **Deployment**: Vercel (Frontend) + Render (Backend) + MongoDB Atlas
- **Security**: Helmet, rate limiting, input validation, JWT, bcrypt

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB 7+
- Weather API key (OpenWeatherMap or similar)

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd weather-platform
```

2. Install all dependencies:

```bash
npm run install:all
```

3. Set up environment variables:

**Server (.env)**:

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/weather
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
WEATHER_API_KEY=your-weather-api-key
CLIENT_URL=http://localhost:3000
```

**Client (.env)**:

```
VITE_API_URL=http://localhost:5000/api
```

4. Start MongoDB locally or use MongoDB Atlas

5. Run the development server:

```bash
npm run dev
```

The app will be available at:

- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## Architecture

### Frontend Structure

- Feature-based architecture
- Custom hooks for business logic
- Reusable UI component system
- Context API for state management
- Tailwind CSS with utility-first approach

### Backend Structure

- Clean architecture with controllers, services, repositories
- Modular feature organization
- Centralized error handling
- Comprehensive middleware pipeline
- Redis caching layer (optional)

## Performance

- Lighthouse score target: 95+
- Code splitting and lazy loading
- API response caching
- Memoization and virtual rendering
- Skeleton loaders for better UX

## License

MIT
