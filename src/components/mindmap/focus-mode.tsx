import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect } from 'react';

interface FocusModeProps {
    isActive: boolean;
    focusedNodeId: string | null;
    descendantIds: string[];
    onExit: () => void;
}

export function FocusMode({ isActive, focusedNodeId, descendantIds, onExit }: FocusModeProps) {
    // Handle Escape key to exit
    useEffect(() => {
        if (!isActive) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                onExit();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isActive, onExit]);

    if (!isActive || !focusedNodeId) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[60] pointer-events-none"
            >
                {/* Dimmed overlay - only over non-focused nodes */}
                <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />

                {/* Exit button */}
                <motion.button
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    onClick={onExit}
                    className="fixed top-6 left-1/2 -translate-x-1/2 z-[70] px-6 py-3 bg-background/95 backdrop-blur-xl border border-border/50 rounded-full shadow-2xl hover:shadow-violet-500/20 transition-all flex items-center gap-3 pointer-events-auto group"
                >
                    <span className="text-sm font-medium">Focus Mode Active</span>
                    <div className="h-5 w-px bg-border" />
                    <div className="flex items-center gap-2 text-muted-foreground group-hover:text-foreground transition-colors">
                        <span className="text-xs">Press ESC or</span>
                        <X className="h-4 w-4" />
                    </div>
                </motion.button>

                {/* Visual indicator pulse */}
                <style>{`
          [data-id="${focusedNodeId}"],
          ${descendantIds.map(id => `[data-id="${id}"]`).join(', ')} {
            position: relative;
            z-index: 61 !important;
            filter: none !important;
          }
          
          .react-flow__node:not([data-id="${focusedNodeId}"])${descendantIds.length > 0 ? descendantIds.map(id => `:not([data-id="${id}"])`).join('') : ''} {
            opacity: 0.15 !important;
            pointer-events: none !important;
            filter: blur(2px) !important;
          }

          .react-flow__edge {
            opacity: 0.2 !important;
          }
        `}</style>
            </motion.div>
        </AnimatePresence>
    );
}
