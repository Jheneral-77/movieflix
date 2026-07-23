import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

/**
 * TrailerModal — full-screen glass modal embedding a YouTube trailer.
 * Controlled component: pass `video` (TMDB video object with a `key` field,
 * or null to hide) and `onClose`.
 */
export default function TrailerModal({ video, onClose }) {
  return (
    <AnimatePresence>
      {video && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Movie trailer"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="relative w-full max-w-4xl aspect-video rounded-xl overflow-hidden shadow-glass"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              aria-label="Close trailer"
              className="absolute -top-10 right-0 md:top-2 md:right-2 z-10 glass rounded-full p-2 hover:bg-white/20"
            >
              <X size={20} />
            </button>
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${video.key}?autoplay=1&rel=0`}
              title={video.name}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
