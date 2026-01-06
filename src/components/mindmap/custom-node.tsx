import { memo, useRef, useState, useEffect } from 'react';
import { Handle, Position, useReactFlow } from '@xyflow/react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMindMapStore } from '@/store/mindmap-store';

type CustomNodeData = {
    label: string;
    subLabel?: string;
    icon?: string;
    isRoot?: boolean;
    collapsed?: boolean;
    style?: {
        bold?: boolean;
        italic?: boolean;
        strikethrough?: boolean;
        fontSize?: number;
        color?: string;
    }
};

type CustomNodeProps = {
    id: string;
    data: CustomNodeData;
    selected?: boolean;
    isConnectable?: boolean;
};

const CustomNode = ({ id, data, selected }: CustomNodeProps) => {
    const { updateNodeData } = useMindMapStore();
    const { setNodes, getEdges } = useReactFlow();
    const [isEditing, setIsEditing] = useState(false);
    const [label, setLabel] = useState(data.label);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    // Get child count
    const edges = getEdges();
    const childCount = edges.filter(e => e.source === id).length;
    const hasChildren = childCount > 0;

    // Toggle collapse
    const toggleCollapse = (e: React.MouseEvent) => {
        e.stopPropagation();
        updateNodeData(id, { collapsed: !data.collapsed });
    };

    // Sync internal state if external data changes
    useEffect(() => {
        setLabel(data.label);
    }, [data.label]);

    // Focus input when entering edit mode
    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isEditing]);

    const handleDoubleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsEditing(true);
    };

    const handleBlur = () => {
        setIsEditing(false);
        if (label !== data.label) {
            updateNodeData(id, { label });
            setNodes((nds) =>
                nds.map((node) =>
                    node.id === id
                        ? { ...node, data: { ...node.data, label } }
                        : node
                )
            );
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleBlur();
        }
    };

    const style = data.style || {};
    const nodeColor = style.color || (data.isRoot ? '#2563eb' : '#64748b'); // Default blue for root, slate for others

    // --- ROOT NODE DESIGN (Solid Box) ---
    if (data.isRoot) {
        return (
            <div
                onDoubleClick={handleDoubleClick}
                className={cn(
                    "relative group min-w-[140px] px-6 py-4 rounded-xl shadow-lg transition-all duration-200",
                    selected ? "translate-y-[-2px]" : "hover:translate-y-[-1px]"
                )}
                style={{
                    backgroundColor: nodeColor,
                    // Minimalistic Sharp Selection: White border + Color border (No blur)
                    boxShadow: selected
                        ? `0 0 0 3px white, 0 0 0 6px ${nodeColor}, 0 10px 20px -5px rgba(0,0,0,0.15)`
                        : `0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)`,
                    zIndex: selected ? 50 : 0
                }}
            >
                {/* Visual Label */}
                <div className="flex items-center justify-center text-center">
                    {isEditing ? (
                        <textarea
                            ref={inputRef}
                            value={label}
                            onChange={(e) => setLabel(e.target.value)}
                            onBlur={handleBlur}
                            onKeyDown={handleKeyDown}
                            className="bg-transparent border-none p-0 text-white text-xl font-bold text-center focus:ring-0 resize-none overflow-hidden outline-none w-full leading-tight selection:bg-white/30"
                            style={{ height: 'auto', minHeight: '28px' }}
                            rows={1}
                        />
                    ) : (
                        <span
                            className="tracking-wide cursor-text select-none leading-tight block"
                            style={{
                                color: 'white', // Root always white for contrast on colored block
                                fontSize: style.fontSize ? `${style.fontSize}px` : '20px',
                                fontWeight: style.bold ? 'bold' : '700',
                                fontStyle: style.italic ? 'italic' : 'normal',
                                textDecoration: style.strikethrough ? 'line-through' : 'none',
                            }}
                        >
                            {label}
                        </span>
                    )}
                </div>

                {/* Collapse Button & Child Count */}
                {hasChildren && (
                    <button
                        onClick={toggleCollapse}
                        className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center hover:scale-110 transition-transform z-10 border-2"
                        style={{ borderColor: nodeColor }}
                    >
                        {data.collapsed ? (
                            <ChevronRight className="h-3 w-3" style={{ color: nodeColor }} />
                        ) : (
                            <ChevronDown className="h-3 w-3" style={{ color: nodeColor }} />
                        )}
                    </button>
                )}
                {hasChildren && data.collapsed && (
                    <div className="absolute -bottom-3 -right-2 w-5 h-5 rounded-full bg-white shadow-sm flex items-center justify-center text-xs font-bold z-10 border" style={{ color: nodeColor, borderColor: nodeColor }}>
                        {childCount}
                    </div>
                )}

                {/* Handles */}
                <Handle type="source" position={Position.Right} id="right" className="!w-4 !h-4 !-right-2 !bg-white !border-2 !opacity-0 hover:!opacity-100 transition-opacity z-50 rounded-full cursor-crosshair" style={{ borderColor: nodeColor }} />
                <Handle type="source" position={Position.Left} id="left" className="!w-4 !h-4 !-left-2 !bg-white !border-2 !opacity-0 hover:!opacity-100 transition-opacity z-50 rounded-full cursor-crosshair" style={{ borderColor: nodeColor }} />
                <Handle type="source" position={Position.Top} id="top" className="!w-4 !h-4 !-top-2 !bg-white !border-2 !opacity-0 hover:!opacity-100 transition-opacity z-50 rounded-full cursor-crosshair" style={{ borderColor: nodeColor }} />
                <Handle type="source" position={Position.Bottom} id="bottom" className="!w-4 !h-4 !-bottom-2 !bg-white !border-2 !opacity-0 hover:!opacity-100 transition-opacity z-50 rounded-full cursor-crosshair" style={{ borderColor: nodeColor }} />
                <Handle type="target" position={Position.Top} className="!opacity-0" />
            </div>
        );
    }

    // --- CHILD NODE DESIGN (Minimalist Ring + Clean Border) ---
    return (
        <div
            onDoubleClick={handleDoubleClick}
            className={cn(
                "group flex items-center gap-3 transition-opacity duration-200",
                selected ? "opacity-100 z-50" : "opacity-90 hover:opacity-100"
            )}
        >
            {/* CONNECTION RING (Anchor) */}
            <div className="relative flex items-center justify-center -mr-1.5">
                <div
                    className={cn(
                        "w-4 h-4 rounded-full bg-background border-[3px] transition-all duration-200",
                        selected ? "scale-100" : "group-hover:scale-100"
                    )}
                    style={{
                        borderColor: nodeColor,
                        // Sharp ring effect when selected
                        boxShadow: selected ? `0 0 0 2px white, 0 0 0 4px ${nodeColor}` : 'none'
                    }}
                />
            </div>

            {/* TEXT LABEL - Minimalist Box */}
            <div className="relative min-w-[50px] max-w-[400px]">
                <motion.div
                    layout
                    className={cn(
                        "relative px-3 py-1.5 rounded-lg border transition-all duration-200",
                        selected
                            ? "bg-background" // Solid background instead of blur
                            : "border-transparent bg-transparent"
                    )}
                    style={{
                        borderColor: selected ? nodeColor : 'transparent',
                        // Optional: Subtle sharp shadow for selected state
                        boxShadow: selected ? `0 2px 0 0 ${nodeColor}20` : 'none',
                    }}
                >
                    {isEditing ? (
                        <textarea
                            ref={inputRef}
                            value={label}
                            onChange={(e) => setLabel(e.target.value)}
                            onBlur={handleBlur}
                            onKeyDown={handleKeyDown}
                            className="bg-transparent border-none p-0 focus:ring-0 resize-none overflow-hidden outline-none w-full text-foreground leading-normal"
                            style={{
                                fontSize: style.fontSize ? `${style.fontSize}px` : '18px',
                                fontWeight: style.bold ? 'bold' : '500',
                                fontStyle: style.italic ? 'italic' : 'normal',
                                textDecoration: style.strikethrough ? 'line-through' : 'none',
                                color: style.color || 'hsl(var(--foreground))',
                            }}
                            rows={1}
                            onInput={(e) => {
                                const target = e.target as HTMLTextAreaElement;
                                target.style.height = 'auto';
                                target.style.height = `${target.scrollHeight}px`;
                            }}
                        />
                    ) : (
                        <span
                            className="block cursor-pointer select-none leading-normal transition-colors duration-200"
                            style={{
                                color: selected ? nodeColor : (style.color || 'hsl(var(--foreground))'),
                                fontSize: style.fontSize ? `${style.fontSize}px` : '18px',
                                fontWeight: style.bold ? 'bold' : '500',
                                fontStyle: style.italic ? 'italic' : 'normal',
                                textDecoration: style.strikethrough ? 'line-through' : 'none',
                            }}
                        >
                            {label}
                        </span>
                    )}
                </motion.div>
            </div>

            {/* SOURCE HANDLES - All four sides for multi-directional node creation */}
            <Handle type="source" position={Position.Right} id="right" className="!w-4 !h-8 !-right-3 !bg-transparent !border-none !opacity-0 cursor-crosshair" />
            <Handle type="source" position={Position.Left} id="left" className="!w-4 !h-8 !-left-3 !bg-transparent !border-none !opacity-0 cursor-crosshair" />
            <Handle type="source" position={Position.Top} id="top" className="!w-8 !h-4 !-top-3 !bg-transparent !border-none !opacity-0 cursor-crosshair" />
            <Handle type="source" position={Position.Bottom} id="bottom" className="!w-8 !h-4 !-bottom-3 !bg-transparent !border-none !opacity-0 cursor-crosshair" />

            {/* TARGET HANDLES - All four sides to receive connections from any direction */}
            <Handle type="target" position={Position.Left} id="left" className="!w-4 !h-8 !-left-3 !bg-transparent !border-none !opacity-0" />
            <Handle type="target" position={Position.Right} id="right" className="!w-4 !h-8 !-right-3 !bg-transparent !border-none !opacity-0" />
            <Handle type="target" position={Position.Top} id="top" className="!w-8 !h-4 !-top-3 !bg-transparent !border-none !opacity-0" />
            <Handle type="target" position={Position.Bottom} id="bottom" className="!w-8 !h-4 !-bottom-3 !bg-transparent !border-none !opacity-0" />
        </div>
    );
};

export default memo(CustomNode);
