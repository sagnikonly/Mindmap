import { memo, useCallback } from 'react';
import { Handle, Position, NodeResizer } from '@xyflow/react';
import { cn } from '@/lib/utils';

type ImageNodeData = {
    imageUrl: string;
    label?: string;
    isImageNode: boolean;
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
    onEdit?: (nodeId: string) => void;
};

type ImageNodeProps = {
    id: string;
    data: ImageNodeData;
    selected?: boolean;
};

const ImageNode = ({ id, data, selected }: ImageNodeProps) => {
    const style = data.imageStyle || {};
    const brightness = style.brightness ?? 100;
    const contrast = style.contrast ?? 100;
    const rotation = style.rotation ?? 0;
    const borderRadius = style.borderRadius ?? 12;
    const flipH = style.flipH ?? false;
    const flipV = style.flipV ?? false;
    const cropX = style.cropX ?? 0;
    const cropY = style.cropY ?? 0;
    const cropW = style.cropW ?? 100;
    const cropH = style.cropH ?? 100;

    const imageStyle = {
        filter: `brightness(${brightness}%) contrast(${contrast}%)`,
        transform: `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
        clipPath: cropX || cropY || cropW !== 100 || cropH !== 100
            ? `inset(${cropY}% ${100 - cropW - cropX}% ${100 - cropH - cropY}% ${cropX}%)`
            : undefined,
    };

    const handleClick = useCallback(() => {
        if (data.onEdit) {
            data.onEdit(id);
        }
    }, [data, id]);

    return (
        <>
            {/* Resizer */}
            <NodeResizer
                color="#8b5cf6"
                isVisible={selected}
                minWidth={80}
                minHeight={80}
                handleStyle={{
                    width: 10,
                    height: 10,
                    borderRadius: 4,
                }}
            />

            <div
                onClick={handleClick}
                className={cn(
                    "relative group transition-all duration-200 cursor-pointer",
                    selected ? "z-50" : "z-0"
                )}
                style={{
                    width: style.width || 'auto',
                    height: style.height || 'auto',
                }}
            >
                {/* Image Container */}
                <div
                    className={cn(
                        "relative w-full h-full overflow-hidden bg-background border-[3px] transition-all duration-200 shadow-lg",
                        selected
                            ? "border-violet-500 shadow-xl"
                            : "border-border/40 hover:border-violet-400"
                    )}
                    style={{
                        borderRadius: `${borderRadius}px`,
                        boxShadow: selected
                            ? '0 0 0 3px white, 0 0 0 6px #8b5cf6, 0 10px 20px -5px rgba(0,0,0,0.15)'
                            : undefined
                    }}
                >
                    <img
                        src={data.imageUrl}
                        alt={data.label || 'Image'}
                        className="w-full h-full object-cover"
                        style={imageStyle}
                        draggable={false}
                    />

                    {/* Edit hint on hover */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                        <span className="text-white text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                            Click to Edit
                        </span>
                    </div>

                    {/* Optional label overlay */}
                    {data.label && data.label !== 'Image' && (
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-3 py-2">
                            <span className="text-white text-sm font-medium line-clamp-1">
                                {data.label}
                            </span>
                        </div>
                    )}
                </div>

                {/* Handles for connections */}
                <Handle type="source" position={Position.Right} id="right"
                    className="!w-3 !h-3 !bg-violet-500 !border-2 !border-white !opacity-0 hover:!opacity-100 transition-opacity" />
                <Handle type="source" position={Position.Left} id="left"
                    className="!w-3 !h-3 !bg-violet-500 !border-2 !border-white !opacity-0 hover:!opacity-100 transition-opacity" />
                <Handle type="source" position={Position.Top} id="top"
                    className="!w-3 !h-3 !bg-violet-500 !border-2 !border-white !opacity-0 hover:!opacity-100 transition-opacity" />
                <Handle type="source" position={Position.Bottom} id="bottom"
                    className="!w-3 !h-3 !bg-violet-500 !border-2 !border-white !opacity-0 hover:!opacity-100 transition-opacity" />

                {/* Target handles */}
                <Handle type="target" position={Position.Right} id="right-target"
                    className="!w-3 !h-3 !bg-transparent !border-none !opacity-0" />
                <Handle type="target" position={Position.Left} id="left-target"
                    className="!w-3 !h-3 !bg-transparent !border-none !opacity-0" />
                <Handle type="target" position={Position.Top} id="top-target"
                    className="!w-3 !h-3 !bg-transparent !border-none !opacity-0" />
                <Handle type="target" position={Position.Bottom} id="bottom-target"
                    className="!w-3 !h-3 !bg-transparent !border-none !opacity-0" />
            </div>
        </>
    );
};

export default memo(ImageNode);
