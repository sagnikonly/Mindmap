'use client'

import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus } from 'lucide-react'

interface ContextMenuProps {
    x: number;
    y: number;
    onClose: () => void;
    onCreateNode: () => void;
}

export function ContextMenu({ x, y, onClose, onCreateNode }: ContextMenuProps) {
    const menuRef = useRef<HTMLDivElement>(null);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                onClose();
            }
        };

        // Close on escape
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    const menuItems = [
        {
            icon: Plus,
            label: 'Create Node',
            shortcut: 'N',
            action: onCreateNode,
            description: 'Add a standalone node'
        },
        // Future options can be added here:
        // { icon: GitBranch, label: 'Create Branch', shortcut: 'B', action: () => {}, description: 'Create connected branch' },
        // { icon: Copy, label: 'Paste', shortcut: '⌘V', action: () => {}, description: 'Paste copied nodes' },
    ];

    return (
        <AnimatePresence>
            <motion.div
                ref={menuRef}
                initial={{ opacity: 0, scale: 0.95, y: -5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -5 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className="fixed z-[100] min-w-[200px] py-2 rounded-xl bg-background/95 backdrop-blur-xl border border-border/50 shadow-2xl shadow-black/20"
                style={{
                    left: x,
                    top: y,
                    // Prevent menu from going off-screen
                    transform: `translate(${x + 200 > window.innerWidth ? '-100%' : '0'}, ${y + 150 > window.innerHeight ? '-100%' : '0'})`
                }}
            >
                {menuItems.map((item, index) => (
                    <button
                        key={index}
                        onClick={() => {
                            item.action();
                            onClose();
                        }}
                        className="w-full px-3 py-2 flex items-center gap-3 hover:bg-muted/50 transition-colors group"
                    >
                        <div className="h-8 w-8 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-500 group-hover:bg-violet-500 group-hover:text-white transition-colors">
                            <item.icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 text-left">
                            <div className="text-sm font-medium text-foreground">{item.label}</div>
                            <div className="text-xs text-muted-foreground">{item.description}</div>
                        </div>
                        <span className="text-xs text-muted-foreground/50 font-mono">{item.shortcut}</span>
                    </button>
                ))}
            </motion.div>
        </AnimatePresence>
    );
}
