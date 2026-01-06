
import { BaseEdge, type EdgeProps, getBezierPath, useReactFlow } from '@xyflow/react';
import { useMemo } from 'react';

const COLORS = [
    '#EF4444', '#F97316', '#F59E0B', '#10B981', '#3B82F6',
    '#6366F1', '#8B5CF6', '#EC4899', '#14B8A6',
];

const getRandomColor = (id: string) => {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    return COLORS[Math.abs(hash) % COLORS.length];
};

export default function CustomEdge({
    id,
    source,
    target,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style = {},
    markerEnd,
    data,
}: EdgeProps) {
    const { getNode } = useReactFlow();
    const [edgePath] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    });

    // Get parent (source) node color for inheritance
    const sourceNode = getNode(source);
    const targetNode = getNode(target);
    const parentColor = (sourceNode?.data as any)?.style?.color || style.stroke || getRandomColor(id);
    const childColor = (targetNode?.data as any)?.style?.color || parentColor;

    // Branch styling options (from data or defaults)
    const branchStyle = (data as any)?.branchStyle;
    const thickness = branchStyle?.thickness || 3;
    const useGradient = branchStyle?.gradient || false;

    // Create gradient ID for this specific edge
    const gradientId = `edge-gradient-${id}`;

    const edgeStyles = useMemo(() => {
        const baseStyle = {
            strokeLinecap: 'round' as const,
            ...style,
        };

        if (useGradient) {
            return {
                background: {
                    ...baseStyle,
                    strokeWidth: thickness + 3,
                    stroke: `url(#${gradientId})`,
                    strokeOpacity: 0.2,
                },
                main: {
                    ...baseStyle,
                    strokeWidth: thickness,
                    stroke: `url(#${gradientId})`,
                },
            };
        }

        return {
            background: {
                ...baseStyle,
                strokeWidth: thickness + 3,
                stroke: parentColor,
                strokeOpacity: 0.2,
            },
            main: {
                ...baseStyle,
                strokeWidth: thickness,
                stroke: parentColor,
            },
        };
    }, [useGradient, thickness, parentColor, gradientId, style]);

    return (
        <g>
            {/* Define gradient if enabled */}
            {useGradient && (
                <defs>
                    <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={parentColor} />
                        <stop offset="100%" stopColor={childColor} />
                    </linearGradient>
                </defs>
            )}

            {/* Background stroke for depth */}
            <BaseEdge path={edgePath} style={edgeStyles.background} />

            {/* Main stroke */}
            <BaseEdge path={edgePath} markerEnd={markerEnd} style={edgeStyles.main} />
        </g>
    );
}
