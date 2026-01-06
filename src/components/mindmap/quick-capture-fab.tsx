import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { useReactFlow } from '@xyflow/react';
import { v4 as uuidv4 } from 'uuid';

interface QuickCaptureFABProps {
    onNodeCreated?: () => void;
}

export function QuickCaptureFAB({ onNodeCreated }: QuickCaptureFABProps) {
    const { setNodes, getViewport } = useReactFlow();

    const handleQuickCapture = () => {
        const viewport = getViewport();
        const COLORS = [
            '#EF4444', '#F97316', '#F59E0B', '#10B981', '#3B82F6',
            '#6366F1', '#8B5CF6', '#EC4899', '#14B8A6',
        ];
        const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];

        // Create node at center of current viewport
        const centerX = -viewport.x / viewport.zoom + (window.innerWidth / 2) / viewport.zoom;
        const centerY = -viewport.y / viewport.zoom + (window.innerHeight / 2) / viewport.zoom;

        const newNode = {
            id: uuidv4(),
            type: 'custom',
            position: { x: centerX, y: centerY },
            data: {
                label: 'Quick Idea',
                isRoot: false,
                style: {
                    color: randomColor,
                },
            },
            selected: true, // Auto-select for immediate editing
        };

        setNodes((nds) => [
            ...nds.map(n => ({ ...n, selected: false })), // Deselect all others
            newNode
        ]);

        // Trigger double-click on new node to start editing immediately
        setTimeout(() => {
            const nodeElement = document.querySelector(`[data-id="${newNode.id}"]`);
            if (nodeElement) {
                const dblClickEvent = new MouseEvent('dblclick', {
                    bubbles: true,
                    cancelable: true,
                    view: window,
                });
                nodeElement.dispatchEvent(dblClickEvent);
            }
        }, 100);

        onNodeCreated?.();
    };

    return (
        <motion.button
            onClick={handleQuickCapture}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className="fixed bottom-8 right-8 z-40 h-14 w-14 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-2xl shadow-violet-500/30 flex items-center justify-center hover:shadow-violet-500/50 transition-shadow group"
            title="Quick Capture (Create floating node)"
        >
            <Zap className="h-6 w-6 group-hover:rotate-12 transition-transform" fill="currentColor" />

            {/* Pulse ring animation */}
            <span className="absolute inset-0 rounded-full bg-violet-500 opacity-0 group-hover:opacity-20 group-hover:animate-ping" />
        </motion.button>
    );
}
