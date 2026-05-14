import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  LayersControl,
} from 'react-leaflet';
import L from 'leaflet';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

function useMapTileBase() {
  return useMemo(() => {
    if (typeof window === 'undefined') return '/api/weather/map';
    return new URL('/api/weather/map', window.location.origin).toString();
  }, []);
}

export function WeatherMap({ location, weatherData }) {
  const tileBase = useMapTileBase();

  if (!location || !weatherData?.location) {
    return null;
  }

  const lat =
    weatherData.location.lat ??
    weatherData.location.latitude ??
    location.lat;
  const lon =
    weatherData.location.lon ??
    weatherData.location.longitude ??
    location.lon;

  if (lat == null || lon == null || Number.isNaN(+lat) || Number.isNaN(+lon)) {
    return null;
  }

  const { current } = weatherData;
  const center = [+lat, +lon];

  const overlay = (layer) => (
    <TileLayer
      url={`${tileBase}/${layer}/{z}/{x}/{y}`}
      opacity={0.75}
      attribution='Weather layers &copy; <a href="https://openweathermap.org/">OpenWeatherMap</a>'
    />
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
    >
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-1">
            <CardTitle>Weather map</CardTitle>
            <p className="text-xs text-slate-400 font-normal">
              Base map plus optional OpenWeatherMap overlays (precipitation,
              clouds, wind, pressure, temperature). Tiles are proxied through
              your API so the app key stays on the server.
            </p>
          </div>
        </CardHeader>
        <CardContent className="p-0 rounded-b-2xl overflow-hidden">
          <div className="w-full h-96 rounded-b-2xl overflow-hidden border border-white/10 border-t-0">
            <MapContainer
              center={center}
              zoom={9}
              style={{ width: '100%', height: '100%' }}
              scrollWheelZoom
            >
              <LayersControl position="topright">
                <LayersControl.BaseLayer checked name="Dark (CARTO)">
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution="&copy; OpenStreetMap contributors &copy; CARTO"
                    subdomains="abcd"
                    maxZoom={19}
                  />
                </LayersControl.BaseLayer>
                <LayersControl.BaseLayer name="OpenStreetMap">
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution="&copy; OpenStreetMap contributors"
                    maxZoom={19}
                  />
                </LayersControl.BaseLayer>

                <LayersControl.Overlay name="Precipitation">
                  {overlay('precipitation_new')}
                </LayersControl.Overlay>
                <LayersControl.Overlay name="Clouds">
                  {overlay('clouds_new')}
                </LayersControl.Overlay>
                <LayersControl.Overlay name="Wind">
                  {overlay('wind_new')}
                </LayersControl.Overlay>
                <LayersControl.Overlay name="Pressure">
                  {overlay('pressure_new')}
                </LayersControl.Overlay>
                <LayersControl.Overlay name="Temperature">
                  {overlay('temp_new')}
                </LayersControl.Overlay>
              </LayersControl>

              <Marker position={center}>
                <Popup>
                  <div className="text-sm">
                    <p className="font-bold">{location.name}</p>
                    <p className="text-slate-600">
                      {current.weather[0]?.description}
                    </p>
                    <p className="text-slate-600">
                      Temp: {Math.round(current.temp)}°
                    </p>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
