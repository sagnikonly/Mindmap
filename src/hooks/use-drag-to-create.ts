import { useCallback, useState, useRef } from 'react';
import { useReactFlow, type XYPosition, type Node, type Edge } from '@xyflow/react';
import { v4 as uuidv4 } from 'uuid';

interface DragState {
    isDragging: boolean;
    sourceNodeId: string;
    sourceHandleId: string | null;
    startPosition: XYPosition;
    currentPosition: XYPosition;
}

const COLORS = [
    '#EF4444', // Red
    '#F97316', // Orange
    '#F59E0B', // Amber
    '#10B981', // Emerald
    '#3B82F6', // Blue
    '#6366F1', // Indigo
    '#8B5CF6', // Violet
    '#EC4899', // Pink
    '#14B8A6', // Teal
];

const getRandomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

export function useDragToCreate() {
    const { screenToFlowPosition, addNodes, addEdges, getNode, setNodes } = useReactFlow();
    const [dragState, setDragState] = useState<DragState | null>(null);
    const newNodeIdRef = useRef<string | null>(null);

    // Called when user starts dragging from a handle
    const onConnectStart = useCallback((event: any, { nodeId, handleId }: any) => {
        setDragState({
            isDragging: true,
            sourceNodeId: nodeId,
            sourceHandleId: handleId,
            startPosition: { x: event.clientX || 0, y: event.clientY || 0 },
            currentPosition: { x: event.clientX || 0, y: event.clientY || 0 },
        });
    }, []);

    // Called when drag ends WITHOUT connecting to existing node
    const onConnectEnd = useCallback((event: MouseEvent | TouchEvent) => {
        if (!dragState) return;

        const { sourceNodeId, sourceHandleId } = dragState;

        // Get mouse position
        const clientX = 'clientX' in event ? event.clientX : event.touches?.[0]?.clientX || 0;
        const clientY = 'clientY' in event ? event.clientY : event.touches?.[0]?.clientY || 0;

        // Check if we're not over an existing node (meaning we want to create new)
        const targetIsPane = (event.target as HTMLElement)?.classList?.contains('react-flow__pane');

        // Create new node at drop position with NO minimum distance requirement
        if (targetIsPane || !document.elementFromPoint(clientX, clientY)?.closest('.react-flow__node')) {
            const position = screenToFlowPosition({
                x: clientX,
                y: clientY,
            });

            const newNodeId = uuidv4();
            newNodeIdRef.current = newNodeId;

            const randomColor = getRandomColor();

            // Determine target handle based on source handle direction
            let targetHandleId: string | undefined;
            if (sourceHandleId === 'left') targetHandleId = 'right';
            else if (sourceHandleId === 'right') targetHandleId = 'left';
            else if (sourceHandleId === 'top') targetHandleId = 'bottom';
            else if (sourceHandleId === 'bottom') targetHandleId = 'top';

            const newNode: Node = {
                id: newNodeId,
                type: 'custom',
                position,
                data: {
                    label: 'New Idea',
                    isRoot: false,
                    style: {
                        color: randomColor
                    },
                    // Store direction for the child node to know which side it was created on
                    direction: sourceHandleId || 'right'
                },
            };

            const newEdge: Edge = {
                id: `e${sourceNodeId}-${newNodeId}`,
                source: sourceNodeId,
                sourceHandle: sourceHandleId || undefined,
                target: newNodeId,
                targetHandle: targetHandleId,
                type: 'custom',
                animated: false,
                style: {
                    stroke: randomColor
                }
            };

            addNodes(newNode);
            addEdges(newEdge);

            // Auto-select the new node and trigger edit mode after a short delay
            setTimeout(() => {
                // Select the node
                setNodes((nds) =>
                    nds.map((node) => ({
                        ...node,
                        selected: node.id === newNodeId,
                    }))
                );

                // Trigger edit mode by dispatching a double-click event on the node
                setTimeout(() => {
                    const nodeElement = document.querySelector(`[data-id="${newNodeId}"]`);
                    if (nodeElement) {
                        const dblClickEvent = new MouseEvent('dblclick', {
                            bubbles: true,
                            cancelable: true,
                            view: window,
                        });
                        nodeElement.dispatchEvent(dblClickEvent);
                    }
                }, 100);
            }, 50);
        }

        setDragState(null);
        newNodeIdRef.current = null;
    }, [dragState, screenToFlowPosition, addNodes, addEdges, getNode, setNodes]);

    return {
        isDragging: !!dragState,
        handlers: {
            onConnectStart,
            onConnectEnd,
        }
    };
}
