import { toast } from 'react-toastify';
import { Droplets, Wind } from 'lucide-react';

const alertsTag = 'weather-severe-alerts';

export function notifyWeatherAlert(alert) {
  if (!alert) return;

  toast.warning(
    <div>
      <p className="font-bold">{alert.event}</p>
      <p className="text-sm mt-1">{alert.description}</p>
    </div>,
    {
      position: 'top-right',
      autoClose: 8000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    }
  );
}

export function notifyBrowserAlert(alert) {
  if (!alert || typeof window === 'undefined' || !('Notification' in window)) {
    return;
  }
  if (Notification.permission !== 'granted') {
    return;
  }
  try {
    const title = alert.event || 'Severe weather';
    const body =
      typeof alert.description === 'string'
        ? alert.description.slice(0, 220)
        : '';
    const n = new Notification(title, {
      body,
      tag: alertsTag,
      silent: false,
    });
    n.onclick = () => {
      window.focus();
      n.close();
    };
  } catch {
    /* ignore unsupported environments */
  }
}

export function notifyProactiveSignal(signal) {
  if (!signal) return;
  const toastFn = signal.severity === 'high' ? toast.warning : toast.info;
  toastFn(
    <div>
      <p className="font-bold">{signal.title}</p>
      <p className="text-sm mt-1">{signal.body}</p>
    </div>,
    {
      position: 'top-right',
      autoClose: signal.severity === 'high' ? 9000 : 6500,
      hideProgressBar: false,
    }
  );
}

export async function ensureNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  const result = await Notification.requestPermission();
  return result;
}

export function notifyWeatherCondition(weatherData) {
  if (!weatherData?.current) return;

  const { current } = weatherData;

  // Notify if severe conditions
  if (current.windSpeed > 10) {
    toast.info(
      <div className="flex items-center gap-2">
        <Wind className="w-5 h-5" />
        <div>
          <p className="font-bold">Strong Winds</p>
          <p className="text-sm">
            {Math.round(current.windSpeed)} m/s detected
          </p>
        </div>
      </div>,
      {
        position: 'bottom-right',
        autoClose: 5000,
        hideProgressBar: false,
      }
    );
  }

  if (current.humidity > 80) {
    toast.info(
      <div className="flex items-center gap-2">
        <Droplets className="w-5 h-5" />
        <div>
          <p className="font-bold">High Humidity</p>
          <p className="text-sm">{current.humidity}% humidity</p>
        </div>
      </div>,
      {
        position: 'bottom-right',
        autoClose: 5000,
        hideProgressBar: false,
      }
    );
  }
}

export function notifyLocationUpdate(location) {
  toast.success(
    <div>
      <p className="font-bold">Weather Updated</p>
      <p className="text-sm">
        {location.name}, {location.country}
      </p>
    </div>,
    {
      position: 'bottom-left',
      autoClose: 3000,
      hideProgressBar: false,
    }
  );
}

export function notifyError(error) {
  toast.error(
    <div>
      <p className="font-bold">Error</p>
      <p className="text-sm">{error}</p>
    </div>,
    {
      position: 'bottom-left',
      autoClose: 5000,
      hideProgressBar: false,
    }
  );
}
