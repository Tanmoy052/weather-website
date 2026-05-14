import { useLocalStorage } from './useLocalStorage';
import { useCallback } from 'react';

export function useFavoritesAndHistory() {
  const [favorites, setFavorites] = useLocalStorage('weatherFavorites', []);
  const [history, setHistory] = useLocalStorage('weatherHistory', []);

  const addToFavorites = useCallback((location) => {
    setFavorites((prev) => {
      const exists = prev.some((fav) => fav.id === location.id);
      if (exists) {
        return prev.filter((fav) => fav.id !== location.id);
      }
      return [...prev, { ...location, addedAt: new Date().toISOString() }];
    });
  }, [setFavorites]);

  const isFavorite = useCallback(
    (locationId) => {
      return favorites.some((fav) => fav.id === locationId);
    },
    [favorites]
  );

  const addToHistory = useCallback((location) => {
    setHistory((prev) => {
      const filtered = prev.filter((h) => h.id !== location.id);
      return [
        { ...location, viewedAt: new Date().toISOString() },
        ...filtered,
      ].slice(0, 20);
    });
  }, [setHistory]);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, [setHistory]);

  const removeFavorite = useCallback((locationId) => {
    setFavorites((prev) => prev.filter((fav) => fav.id !== locationId));
  }, [setFavorites]);

  return {
    favorites,
    history,
    addToFavorites,
    isFavorite,
    addToHistory,
    clearHistory,
    removeFavorite,
  };
}
