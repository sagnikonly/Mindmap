import { useReactFlow, type Node } from '@xyflow/react';
import { useMindMapStore } from '@/store/mindmap-store';
import { Bold, Italic, Strikethrough, Type, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

// Design System Colors for Nodes
const COLORS = [
    { name: 'Default', value: 'gray' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Orange', value: '#f97316' },
    { name: 'Amber', value: '#f59e0b' },
    { name: 'Green', value: '#10b981' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Indigo', value: '#6366f1' },
    { name: 'Violet', value: '#8b5cf6' },
    { name: 'Pink', value: '#ec4899' },
];

export function NodeToolbar() {
    const { getNodes, deleteElements, setNodes } = useReactFlow();
    const { updateNodeData } = useMindMapStore();
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);

    // Poll for selection changes (or use useOnSelectionChange hook if available in this version)
    // For simplicity/compatibility, we can use an interval or hook into ReactFlow event in App.tsx
    // OR simpler: Component inside ReactFlow which re-renders on selection?
    // Better: Pass selectedNodeId from App.tsx or use the store if we sync selection.
    // Actually, standard ReactFlow way: use the `NodeToolbar` component from library or custom overlay.
    // But we want a global floating toolbar.

    // Let's use a hook to track selection
    // NOTE: ReactFlow v12 has useOnSelectionChange
    // But for now, let's keep it simple: We'll modify App.tsx to pass selection or just use built-in hook here.

    // Wait, let's use the local state in App.tsx and render this conditionaly.
    // Actually, let's make this component smart.

    useEffect(() => {
        // We need to listen to selection changes. 
        // Ideally this component is inside ReactFlow provider.
        const interval = setInterval(() => {
            const nodes = getNodes();
            const selected = nodes.find(n => n.selected);
            if (selected?.id !== selectedNode?.id) {
                setSelectedNode(selected || null);
            }
        }, 200); // Polling is a bit hacky but robust if hooks fail. 
        // Better: useOnSelectionChange from @xyflow/react

        return () => clearInterval(interval);
    }, [getNodes, selectedNode]);

    // OR BETTER: 
    // We can use `useStore` from ReactFlow to select specific state
    // const selectedNodes = useStore((s) => s.nodeInternals...); 

    if (!selectedNode) return null;

    const data = selectedNode.data as any;
    const style = data.style || {};

    const handleStyleChange = (key: string, value: any) => {
        const newStyle = { ...style, [key]: value };

        // Update the store for persistence
        updateNodeData(selectedNode.id, { style: newStyle });

        // CRITICAL: Update ReactFlow's nodes state to trigger immediate re-render
        setNodes((nds) =>
            nds.map((node) =>
                node.id === selectedNode.id
                    ? { ...node, data: { ...node.data, style: newStyle } }
                    : node
            )
        );

        // Update local state to reflect the change in the toolbar
        setSelectedNode((prev) =>
            prev ? { ...prev, data: { ...prev.data, style: newStyle } } : null
        );
    };

    const toggleStyle = (key: 'bold' | 'italic' | 'strikethrough') => {
        handleStyleChange(key, !style[key]);
    };

    return (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 p-2 rounded-xl border border-border/50 bg-background/80 backdrop-blur-xl shadow-xl shadow-black/5 animate-fade-in-up">
            <div className="flex items-center gap-1 border-r border-border pr-2">
                <button
                    onClick={() => toggleStyle('bold')}
                    className={cn(
                        "p-2 rounded-lg transition-all hover:bg-muted text-muted-foreground hover:text-foreground",
                        style.bold && "bg-violet-500/10 text-violet-600 hover:bg-violet-500/20"
                    )}
                    title="Bold"
                >
                    <Bold className="h-4 w-4" />
                </button>
                <button
                    onClick={() => toggleStyle('italic')}
                    className={cn(
                        "p-2 rounded-lg transition-all hover:bg-muted text-muted-foreground hover:text-foreground",
                        style.italic && "bg-violet-500/10 text-violet-600 hover:bg-violet-500/20"
                    )}
                    title="Italic"
                >
                    <Italic className="h-4 w-4" />
                </button>
                <button
                    onClick={() => toggleStyle('strikethrough')}
                    className={cn(
                        "p-2 rounded-lg transition-all hover:bg-muted text-muted-foreground hover:text-foreground",
                        style.strikethrough && "bg-violet-500/10 text-violet-600 hover:bg-violet-500/20"
                    )}
                    title="Strikethrough"
                >
                    <Strikethrough className="h-4 w-4" />
                </button>
            </div>

            <div className="flex items-center gap-2 px-2">
                <Type className="h-4 w-4 text-muted-foreground" />
                <div className="flex items-center gap-1">
                    {[12, 14, 18, 24].map(size => (
                        <button
                            key={size}
                            onClick={() => handleStyleChange('fontSize', size)}
                            className={cn(
                                "h-8 w-8 flex items-center justify-center rounded-lg text-xs font-medium transition-colors hover:bg-muted text-muted-foreground",
                                (style.fontSize || 14) === size && "bg-card border border-violet-500 text-violet-500 shadow-sm"
                            )}
                        >
                            {size}
                        </button>
                    ))}
                </div>
            </div>

            <div className="w-[1px] h-8 bg-border"></div>

            <div className="flex items-center gap-1 pl-2">
                {COLORS.map(c => (
                    <button
                        key={c.name}
                        onClick={() => handleStyleChange('color', c.value === 'gray' ? undefined : c.value)}
                        className={cn(
                            "h-6 w-6 rounded-full border-2 border-transparent transition-all hover:scale-110",
                            (style.color === c.value || (!style.color && c.value === 'gray')) && "border-foreground ring-2 ring-background ring-offset-1"
                        )}
                        style={{ backgroundColor: c.value === 'gray' ? 'hsl(var(--muted-foreground))' : c.value }}
                        title={c.name}
                    />
                ))}
            </div>

            <div className="w-[1px] h-8 bg-border ml-2"></div>

            <button
                onClick={() => {
                    if (data.isRoot) return;
                    deleteElements({ nodes: [{ id: selectedNode.id }] });
                    setSelectedNode(null); // Clear selection
                }}
                className={cn(
                    "ml-2 p-2 rounded-lg transition-all hover:bg-destructive/10 text-muted-foreground hover:text-destructive",
                    data.isRoot && "opacity-50 cursor-not-allowed hover:bg-transparent hover:text-muted-foreground"
                )}
                title="Delete Node"
                disabled={data.isRoot}
            >
                <Trash2 className="h-4 w-4" />
            </button>
        </div>
    );
}
