import { motion } from 'framer-motion';
import { Heart, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';

export function FavoriteLocations({ favorites, onSelectLocation, onRemove }) {
  if (!favorites || favorites.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500 fill-red-500" />
            Favorite Locations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {favorites.map((location) => (
              <motion.div
                key={location.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.02 }}
                className="glass p-4 rounded-xl flex items-center justify-between cursor-pointer hover:bg-white/10 transition-colors group"
                onClick={() => onSelectLocation(location)}
              >
                <div className="flex-1">
                  <p className="font-semibold text-white">
                    {location.name}
                    {location.country && (
                      <span className="text-slate-400 text-sm ml-1">
                        , {location.country}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-400">
                    {location.state || 'Location'}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(location.id);
                  }}
                  className="p-2 rounded-lg hover:bg-red-500/20 transition-colors"
                >
                  <X className="w-4 h-4 text-red-400" />
                </button>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
