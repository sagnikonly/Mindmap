import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface KeyboardShortcutsPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

const shortcuts = [
    {
        category: 'Navigation',
        items: [
            { key: '→', description: 'Go to first child' },
            { key: '←', description: 'Go to parent' },
            { key: '↑', description: 'Previous sibling' },
            { key: '↓', description: 'Next sibling' },
            { key: 'Tab', description: 'Next node' },
            { key: 'Shift+Tab', description: 'Previous node' },
        ]
    },
    {
        category: 'Editing',
        items: [
            { key: 'Enter', description: 'Edit selected node' },
            { key: 'Delete', description: 'Remove node' },
            { key: 'Escape', description: 'Deselect / Close' },
        ]
    },
    {
        category: 'Actions',
        items: [
            { key: 'Ctrl+C', description: 'Copy node' },
            { key: 'Ctrl+V', description: 'Paste node' },
            { key: 'Ctrl+Z', description: 'Undo' },
            { key: 'Ctrl+Y', description: 'Redo' },
            { key: 'Ctrl+F', description: 'Search nodes' },
        ]
    },
    {
        category: 'View',
        items: [
            { key: '+', description: 'Zoom in' },
            { key: '-', description: 'Zoom out' },
            { key: 'P', description: 'Presentation mode' },
            { key: '?', description: 'Show shortcuts' },
        ]
    },
];

export function KeyboardShortcutsPanel({ isOpen, onClose }: KeyboardShortcutsPanelProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]"
                    />

                    {/* Panel */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl max-h-[80vh] overflow-y-auto bg-background/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl z-[101]"
                    >
                        {/* Header */}
                        <div className="sticky top-0 bg-background/95 backdrop-blur-xl border-b border-border/50 px-6 py-4 flex items-center justify-between">
                            <h2 className="text-xl font-bold">Keyboard Shortcuts</h2>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-lg hover:bg-muted/50 transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-6">
                            {shortcuts.map((section) => (
                                <div key={section.category}>
                                    <h3 className="text-sm font-semibold text-foreground/60 uppercase tracking-wider mb-3">
                                        {section.category}
                                    </h3>
                                    <div className="grid grid-cols-2 gap-3">
                                        {section.items.map((shortcut) => (
                                            <div
                                                key={shortcut.key}
                                                className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                                            >
                                                <span className="text-sm text-foreground/80">
                                                    {shortcut.description}
                                                </span>
                                                <kbd className="px-2 py-1 text-xs font-mono bg-background border border-border rounded shadow-sm">
                                                    {shortcut.key}
                                                </kbd>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Footer */}
                        <div className="sticky bottom-0 bg-background/95 backdrop-blur-xl border-t border-border/50 px-6 py-3 text-center text-xs text-foreground/50">
                            Press <kbd className="px-1.5 py-0.5 bg-muted/50 rounded">?</kbd> or <kbd className="px-1.5 py-0.5 bg-muted/50 rounded">Esc</kbd> to close
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
