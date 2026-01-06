import { useEffect } from 'react';
import { useReactFlow } from '@xyflow/react';
import { useNodeOperations } from './use-node-operations';

export function useKeyboardShortcuts() {
    const { getNodes } = useReactFlow();
    const { addChildNode, addSiblingNode } = useNodeOperations();

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            // Ignore inputs
            const target = event.target as HTMLElement;
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

            const selectedNodes = getNodes().filter(n => n.selected);
            if (selectedNodes.length !== 1) return;

            const selectedNode = selectedNodes[0];

            // TAB: Create Child Node
            if (event.key === 'Tab') {
                event.preventDefault();
                addChildNode(selectedNode.id);
            }

            // ENTER: Create Sibling Node
            if (event.key === 'Enter') {
                event.preventDefault();
                addSiblingNode(selectedNode.id);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [getNodes, addChildNode, addSiblingNode]);

    return {};
}
