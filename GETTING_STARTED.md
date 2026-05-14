# 🚀 Getting Started - Weather Website

Follow these steps to set up and run the premium weather website.

## 📋 Prerequisites

- **Node.js 18+** - Download from https://nodejs.org/
- **MongoDB** - Local installation or MongoDB Atlas account
- **OpenWeatherMap API Key** - Free tier available at https://openweathermap.org/api

## 🛠️ Setup Steps

### 1. Install Dependencies

First, let's make sure all dependencies are installed:

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install
cd ..

# Install client dependencies
cd client
npm install
cd ..
```

Or use the convenience script:

```bash
npm run install:all
```

### 2. Get Your OpenWeatherMap API Key

1. Go to https://openweathermap.org/api
2. Sign up for a free account
3. Verify your email
4. Go to "My API Keys"
5. Create a new API key (it may take 10-15 minutes to activate)

### 3. Configure Environment Variables

#### Server Configuration (`server/.env`)

Already created for you - just update the API key:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/weather
JWT_SECRET=your-super-secret-jwt-key-change-in-production-please-use-a-random-string
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production-please-use-a-random-string
JWT_EXPIRE=1d
JWT_REFRESH_EXPIRE=7d
WEATHER_API_KEY=PASTE-YOUR-API-KEY-HERE  ← UPDATE THIS!
WEATHER_API_BASE_URL=https://api.openweathermap.org/data/2.5
CLIENT_URL=http://localhost:3000
```

#### Client Configuration (`client/.env`)

For local development:

```env
VITE_API_URL=http://localhost:5000/api
```

For production (using your Render API):

```env
VITE_API_URL=https://weather-website-ne2k.onrender.com/api
```

### 4. Set Up MongoDB

#### Option A: Local MongoDB

1. Download and install MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Start MongoDB service
3. The app will automatically connect to `mongodb://localhost:27017/weather`

#### Option B: MongoDB Atlas (Recommended for Production)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Get your connection string and update `MONGODB_URI` in `server/.env`

### 5. Start the Application

#### Development Mode (Both Servers)

```bash
npm run dev
```

This will start:

- Backend server on http://localhost:5000
- Frontend on http://localhost:3000

#### Start Servers Separately

**Backend only:**

```bash
cd server
npm run dev
```

**Frontend only:**

```bash
cd client
npm run dev
```

## 🎯 Verify Setup

1. Open your browser and go to http://localhost:3000
2. Allow location access (optional but recommended)
3. Search for a city or use your current location
4. You should see weather data displayed!

## 🐛 Troubleshooting

### Issue: API Key Not Working

- Make sure your OpenWeatherMap API key is activated (can take 10-15 minutes)
- Double-check that you copied the key correctly
- Try the One Call API 3.0 if you have issues

### Issue: MongoDB Connection Failed

- Make sure MongoDB is running locally
- Check your connection string in `server/.env`
- Verify IP whitelisting if using MongoDB Atlas

### Issue: Port Already in Use

- Change the port in `server/.env` (PORT variable)
- Or kill the process using the port:
  ```bash
  # Windows
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  ```

### Issue: Dependencies Not Installing

- Delete `node_modules` folders and `package-lock.json`
- Run `npm cache clean --force`
- Try installing again

## 📱 Features Available

### Current Weather

- Temperature display (C/F toggle)
- Feels like temperature
- Humidity, pressure, visibility
- Wind speed & direction
- UV index
- Weather description & icon
- Air Quality Index (AQI)

### Forecasts

- Hourly forecast (48 hours)
- 7-day daily forecast
- Sunrise & sunset times
- Rain probability

### Location

- GPS location detection
- City search with autocomplete
- Search history tracking

### UI/UX

- Premium glassmorphism design
- Dynamic weather backgrounds
- Smooth animations & transitions
- Dark/light mode support
- Fully responsive design
- Skeleton loaders

## 🔧 Next Steps

1. **Customize**: Modify colors, fonts, and components in `client/tailwind.config.js`
2. **Deploy**: See `docs/architecture.md` for deployment options
3. **Add Features**: Check the architecture docs for expansion ideas
4. **Secure**: Update JWT secrets and use HTTPS in production

## 📚 Additional Resources

- [Architecture Documentation](./docs/architecture.md)
- [OpenWeatherMap API Docs](https://openweathermap.org/api)
- [React Documentation](https://react.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

---

Need help? Check the architecture docs or review the code comments!
