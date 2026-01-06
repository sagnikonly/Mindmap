import { useState, useCallback, useRef, useEffect } from 'react';
import type { Node, Edge } from '@xyflow/react';

interface HistoryState {
    nodes: Node[];
    edges: Edge[];
}

const MAX_HISTORY = 50;

export function useUndoRedo(initialNodes: Node[], initialEdges: Edge[]) {
    const [history, setHistory] = useState<HistoryState[]>([{ nodes: initialNodes, edges: initialEdges }]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const isUndoRedoAction = useRef(false);

    // Track changes to nodes and edges
    useEffect(() => {
        if (isUndoRedoAction.current) {
            isUndoRedoAction.current = false;
            return;
        }

        const currentState = { nodes: initialNodes, edges: initialEdges };
        const lastState = history[currentIndex];

        // Check if state actually changed
        if (JSON.stringify(currentState) !== JSON.stringify(lastState)) {
            setHistory((prev) => {
                const newHistory = prev.slice(0, currentIndex + 1);
                newHistory.push(currentState);

                // Limit history size
                if (newHistory.length > MAX_HISTORY) {
                    newHistory.shift();
                    return newHistory;
                }

                return newHistory;
            });
            setCurrentIndex((prev) => Math.min(prev + 1, MAX_HISTORY - 1));
        }
    }, [initialNodes, initialEdges]);

    const undo = useCallback(() => {
        if (currentIndex > 0) {
            isUndoRedoAction.current = true;
            setCurrentIndex((prev) => prev - 1);
            return history[currentIndex - 1];
        }
        return null;
    }, [currentIndex, history]);

    const redo = useCallback(() => {
        if (currentIndex < history.length - 1) {
            isUndoRedoAction.current = true;
            setCurrentIndex((prev) => prev + 1);
            return history[currentIndex + 1];
        }
        return null;
    }, [currentIndex, history]);

    const canUndo = currentIndex > 0;
    const canRedo = currentIndex < history.length - 1;

    return {
        undo,
        redo,
        canUndo,
        canRedo,
    };
}
