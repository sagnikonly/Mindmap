import { useCallback } from 'react';
import { useReactFlow, type Node, type Edge } from '@xyflow/react';
import { v4 as uuidv4 } from 'uuid';

const COLORS = [
    '#EF4444', '#F97316', '#F59E0B', '#10B981', '#3B82F6',
    '#6366F1', '#8B5CF6', '#EC4899', '#14B8A6',
];

const getRandomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

export function useNodeOperations() {
    const { addNodes, addEdges, getNode, getEdges, setNodes } = useReactFlow();

    // Add a child node to the right of the parent
    const addChildNode = useCallback((parentId: string) => {
        const parent = getNode(parentId);
        if (!parent) return;

        const newNodeId = uuidv4();
        const color = getRandomColor();

        // Get existing children to calculate vertical offset
        const edges = getEdges();
        const childEdges = edges.filter(e => e.source === parentId);
        const childCount = childEdges.length;

        // Position: to the right, with vertical staggering for multiple children
        const xOffset = 220;
        const yOffset = childCount * 60 - (childCount > 0 ? 30 : 0);

        const newNode: Node = {
            id: newNodeId,
            type: 'custom',
            position: {
                x: parent.position.x + xOffset,
                y: parent.position.y + yOffset
            },
            data: {
                label: 'New Idea',
                style: { color }
            },
            selected: true,
        };

        const newEdge: Edge = {
            id: `e${parentId}-${newNodeId}`,
            source: parentId,
            target: newNodeId,
            type: 'custom',
            style: { stroke: color }
        };

        // Deselect all other nodes, select the new one
        setNodes((nds) => nds.map(n => ({ ...n, selected: false })));
        addNodes(newNode);
        addEdges(newEdge);

        return newNodeId;
    }, [addNodes, addEdges, getNode, getEdges, setNodes]);

    // Add a sibling node (same parent as selected node)
    const addSiblingNode = useCallback((nodeId: string) => {
        const node = getNode(nodeId);
        if (!node) return;

        // Find the parent of this node
        const edges = getEdges();
        const incomingEdge = edges.find(e => e.target === nodeId);

        if (!incomingEdge) {
            // This is a root node or detached node, create sibling below it
            const newNodeId = uuidv4();
            const color = getRandomColor();

            const newNode: Node = {
                id: newNodeId,
                type: 'custom',
                position: {
                    x: node.position.x,
                    y: node.position.y + 80
                },
                data: {
                    label: 'New Idea',
                    style: { color }
                },
                selected: true,
            };

            setNodes((nds) => nds.map(n => ({ ...n, selected: false })));
            addNodes(newNode);
            return newNodeId;
        }

        // Has a parent - create a sibling (another child of the same parent)
        const parentId = incomingEdge.source;
        return addChildNode(parentId);
    }, [addNodes, getNode, getEdges, setNodes, addChildNode]);

    return { addChildNode, addSiblingNode };
}
