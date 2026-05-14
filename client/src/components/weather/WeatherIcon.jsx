import { getWeatherInfo } from '../../utils/helpers';

export function WeatherIcon({ iconCode, size = 'md', className = '' }) {
  const sizes = {
    sm: 'text-3xl',
    md: 'text-5xl',
    lg: 'text-7xl',
    xl: 'text-9xl'
  };

  const info = getWeatherInfo(iconCode);

  return (
    <span className={`${sizes[size]} ${className}`}>
      {info.emoji}
    </span>
  );
}
