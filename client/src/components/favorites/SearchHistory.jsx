import { motion } from 'framer-motion';
import { Clock, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';

export function SearchHistory({ history, onSelectLocation, onClearHistory }) {
  if (!history || history.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
    >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-slate-400" />
              Recent Searches
            </CardTitle>
            <Button
              onClick={onClearHistory}
              className="!px-2 !py-1 text-xs flex items-center gap-1 hover:bg-red-500/20"
            >
              <Trash2 className="w-3 h-3" />
              Clear
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {history.slice(0, 8).map((location) => (
              <motion.div
                key={`${location.id}-${location.viewedAt}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ scale: 1.02 }}
                className="glass p-3 rounded-lg cursor-pointer hover:bg-white/10 transition-colors"
                onClick={() => onSelectLocation(location)}
              >
                <p className="font-medium text-white text-sm">
                  {location.name}
                  {location.country && (
                    <span className="text-slate-400 ml-1">
                      , {location.country}
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {new Date(location.viewedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
