import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';
import { useMindMapStore } from '@/store/mindmap-store';

export function AutoSaveIndicator() {
    const { getCurrentMindMap } = useMindMapStore();
    const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
    const [lastUpdated, setLastUpdated] = useState<number>(0);

    useEffect(() => {
        const currentMap = getCurrentMindMap();
        if (!currentMap) return;

        const newUpdated = currentMap.updatedAt;

        // If timestamp changed, something was updated
        if (newUpdated !== lastUpdated && lastUpdated !== 0) {
            setSaveState('saving');

            // Show "saving" for 300ms, then "saved" for 2s
            const savingTimer = setTimeout(() => {
                setSaveState('saved');

                const savedTimer = setTimeout(() => {
                    setSaveState('idle');
                }, 2000);

                return () => clearTimeout(savedTimer);
            }, 300);

            return () => clearTimeout(savingTimer);
        }

        setLastUpdated(newUpdated);
    }, [getCurrentMindMap()?.updatedAt, lastUpdated]);

    return (
        <AnimatePresence>
            {saveState !== 'idle' && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, x: 20 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.9, x: 20 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/50 backdrop-blur-xl border border-border/50 shadow-sm"
                >
                    {saveState === 'saving' ? (
                        <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                            <span className="text-xs font-medium text-muted-foreground">Saving...</span>
                        </>
                    ) : (
                        <>
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                            >
                                <Check className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                            </motion.div>
                            <span className="text-xs font-medium text-green-600 dark:text-green-400">Saved</span>
                        </>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
}
