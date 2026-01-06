import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, RotateCw, FlipHorizontal, FlipVertical, Sun, Contrast, CornerUpLeft, Crop } from 'lucide-react';

interface ImageEditorPanelProps {
    nodeId: string | null;
    imageUrl: string | null;
    imageStyle?: {
        width?: number;
        height?: number;
        brightness?: number;
        contrast?: number;
        rotation?: number;
        borderRadius?: number;
        flipH?: boolean;
        flipV?: boolean;
        cropX?: number;
        cropY?: number;
        cropW?: number;
        cropH?: number;
    };
    onClose: () => void;
    setNodes: (fn: (nodes: any[]) => any[]) => void;
}

export function ImageEditorPanel({ nodeId, imageUrl, imageStyle, onClose, setNodes }: ImageEditorPanelProps) {
    const [brightness, setBrightness] = useState(imageStyle?.brightness ?? 100);
    const [contrast, setContrast] = useState(imageStyle?.contrast ?? 100);
    const [rotation, setRotation] = useState(imageStyle?.rotation ?? 0);
    const [borderRadius, setBorderRadius] = useState(imageStyle?.borderRadius ?? 12);
    const [flipH, setFlipH] = useState(imageStyle?.flipH ?? false);
    const [flipV, setFlipV] = useState(imageStyle?.flipV ?? false);

    // Crop state
    const [cropMode, setCropMode] = useState(false);
    const [cropX, setCropX] = useState(imageStyle?.cropX ?? 0);
    const [cropY, setCropY] = useState(imageStyle?.cropY ?? 0);
    const [cropW, setCropW] = useState(imageStyle?.cropW ?? 100);
    const [cropH, setCropH] = useState(imageStyle?.cropH ?? 100);

    const cropRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setBrightness(imageStyle?.brightness ?? 100);
        setContrast(imageStyle?.contrast ?? 100);
        setRotation(imageStyle?.rotation ?? 0);
        setBorderRadius(imageStyle?.borderRadius ?? 12);
        setFlipH(imageStyle?.flipH ?? false);
        setFlipV(imageStyle?.flipV ?? false);
        setCropX(imageStyle?.cropX ?? 0);
        setCropY(imageStyle?.cropY ?? 0);
        setCropW(imageStyle?.cropW ?? 100);
        setCropH(imageStyle?.cropH ?? 100);
    }, [nodeId, imageStyle]);

    // Update node data directly for real-time sync
    const updateNodeStyle = useCallback((updates: Partial<typeof imageStyle>) => {
        if (!nodeId) return;

        setNodes((nds) => nds.map(node => {
            if (node.id === nodeId) {
                return {
                    ...node,
                    data: {
                        ...node.data,
                        imageStyle: {
                            ...(node.data as any).imageStyle,
                            ...updates,
                        }
                    }
                };
            }
            return node;
        }));
    }, [nodeId, setNodes]);

    const handleReset = () => {
        setBrightness(100);
        setContrast(100);
        setRotation(0);
        setBorderRadius(12);
        setFlipH(false);
        setFlipV(false);
        setCropX(0);
        setCropY(0);
        setCropW(100);
        setCropH(100);
        updateNodeStyle({
            brightness: 100,
            contrast: 100,
            rotation: 0,
            borderRadius: 12,
            flipH: false,
            flipV: false,
            cropX: 0,
            cropY: 0,
            cropW: 100,
            cropH: 100,
        });
    };

    if (!nodeId || !imageUrl) return null;

    const previewStyle = {
        filter: `brightness(${brightness}%) contrast(${contrast}%)`,
        transform: `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
        borderRadius: `${borderRadius}px`,
        objectPosition: `${-cropX}% ${-cropY}%`,
        objectFit: 'cover' as const,
        width: `${100 + cropX}%`,
        height: `${100 + cropY}%`,
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ x: 400, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 400, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="fixed right-0 top-0 h-full w-full md:w-80 bg-background/95 backdrop-blur-2xl border-l border-border/50 shadow-2xl z-[100] flex flex-col"
            >
                {/* Header */}
                <div className="p-4 border-b border-border/50 bg-background/50">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold text-base">Edit Image</h3>
                        <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted/50 transition-colors">
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* Preview */}
                <div className="p-4 border-b border-border/50">
                    <div
                        ref={cropRef}
                        className="relative bg-muted/30 rounded-xl p-2 flex items-center justify-center overflow-hidden"
                        style={{ height: 140 }}
                    >
                        <div
                            className="relative overflow-hidden"
                            style={{
                                borderRadius: `${borderRadius}px`,
                                width: `${cropW}%`,
                                height: `${cropH}%`,
                            }}
                        >
                            <img
                                src={imageUrl}
                                alt="Preview"
                                className="max-w-full max-h-32 object-cover"
                                style={previewStyle}
                            />
                        </div>
                        {cropMode && (
                            <div className="absolute inset-0 border-2 border-dashed border-violet-500 pointer-events-none" />
                        )}
                    </div>
                </div>

                {/* Controls */}
                <div className="flex-1 overflow-y-auto p-4 space-y-5">
                    {/* Crop Controls */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <Crop className="h-3.5 w-3.5" /> Crop
                            </label>
                            <button
                                onClick={() => setCropMode(!cropMode)}
                                className={`px-3 py-1 text-xs rounded-full transition-colors ${cropMode ? 'bg-violet-500 text-white' : 'bg-muted/50 hover:bg-muted'
                                    }`}
                            >
                                {cropMode ? 'Done' : 'Edit'}
                            </button>
                        </div>
                        {cropMode && (
                            <div className="space-y-3 pt-2">
                                <div className="flex gap-2">
                                    <div className="flex-1 space-y-1">
                                        <label className="text-xs text-muted-foreground">Left %</label>
                                        <input
                                            type="range" min="0" max="50" value={cropX}
                                            onChange={(e) => {
                                                const val = Number(e.target.value);
                                                setCropX(val);
                                                updateNodeStyle({ cropX: val });
                                            }}
                                            className="w-full h-1.5 bg-muted/50 rounded-full accent-violet-500"
                                        />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <label className="text-xs text-muted-foreground">Top %</label>
                                        <input
                                            type="range" min="0" max="50" value={cropY}
                                            onChange={(e) => {
                                                const val = Number(e.target.value);
                                                setCropY(val);
                                                updateNodeStyle({ cropY: val });
                                            }}
                                            className="w-full h-1.5 bg-muted/50 rounded-full accent-violet-500"
                                        />
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <div className="flex-1 space-y-1">
                                        <label className="text-xs text-muted-foreground">Width %</label>
                                        <input
                                            type="range" min="50" max="100" value={cropW}
                                            onChange={(e) => {
                                                const val = Number(e.target.value);
                                                setCropW(val);
                                                updateNodeStyle({ cropW: val });
                                            }}
                                            className="w-full h-1.5 bg-muted/50 rounded-full accent-violet-500"
                                        />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <label className="text-xs text-muted-foreground">Height %</label>
                                        <input
                                            type="range" min="50" max="100" value={cropH}
                                            onChange={(e) => {
                                                const val = Number(e.target.value);
                                                setCropH(val);
                                                updateNodeStyle({ cropH: val });
                                            }}
                                            className="w-full h-1.5 bg-muted/50 rounded-full accent-violet-500"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Brightness */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <Sun className="h-3.5 w-3.5" /> Brightness
                            </label>
                            <span className="text-xs text-muted-foreground">{brightness}%</span>
                        </div>
                        <input
                            type="range" min="0" max="200" value={brightness}
                            onChange={(e) => {
                                const val = Number(e.target.value);
                                setBrightness(val);
                                updateNodeStyle({ brightness: val });
                            }}
                            className="w-full h-2 bg-muted/50 rounded-full appearance-none cursor-pointer accent-violet-500"
                        />
                    </div>

                    {/* Contrast */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <Contrast className="h-3.5 w-3.5" /> Contrast
                            </label>
                            <span className="text-xs text-muted-foreground">{contrast}%</span>
                        </div>
                        <input
                            type="range" min="0" max="200" value={contrast}
                            onChange={(e) => {
                                const val = Number(e.target.value);
                                setContrast(val);
                                updateNodeStyle({ contrast: val });
                            }}
                            className="w-full h-2 bg-muted/50 rounded-full appearance-none cursor-pointer accent-violet-500"
                        />
                    </div>

                    {/* Border Radius */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium">Corner Radius</label>
                            <span className="text-xs text-muted-foreground">{borderRadius}px</span>
                        </div>
                        <input
                            type="range" min="0" max="50" value={borderRadius}
                            onChange={(e) => {
                                const val = Number(e.target.value);
                                setBorderRadius(val);
                                updateNodeStyle({ borderRadius: val });
                            }}
                            className="w-full h-2 bg-muted/50 rounded-full appearance-none cursor-pointer accent-violet-500"
                        />
                    </div>

                    {/* Rotation */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <RotateCw className="h-3.5 w-3.5" /> Rotation
                        </label>
                        <div className="flex gap-2">
                            {[0, 90, 180, 270].map((deg) => (
                                <button
                                    key={deg}
                                    onClick={() => {
                                        setRotation(deg);
                                        updateNodeStyle({ rotation: deg });
                                    }}
                                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${rotation === deg ? 'bg-violet-500 text-white' : 'bg-muted/30 hover:bg-muted/50'
                                        }`}
                                >
                                    {deg}°
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Flip */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Flip</label>
                        <div className="flex gap-2">
                            <button
                                onClick={() => {
                                    const newVal = !flipH;
                                    setFlipH(newVal);
                                    updateNodeStyle({ flipH: newVal });
                                }}
                                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${flipH ? 'bg-violet-500 text-white' : 'bg-muted/30 hover:bg-muted/50'
                                    }`}
                            >
                                <FlipHorizontal className="h-4 w-4" /> Horizontal
                            </button>
                            <button
                                onClick={() => {
                                    const newVal = !flipV;
                                    setFlipV(newVal);
                                    updateNodeStyle({ flipV: newVal });
                                }}
                                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${flipV ? 'bg-violet-500 text-white' : 'bg-muted/30 hover:bg-muted/50'
                                    }`}
                            >
                                <FlipVertical className="h-4 w-4" /> Vertical
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-border/50">
                    <button
                        onClick={handleReset}
                        className="w-full py-2.5 rounded-lg bg-muted/30 hover:bg-muted/50 text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                        <CornerUpLeft className="h-4 w-4" /> Reset All
                    </button>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
