import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { MindMap, MindMapStore, MindMapNode, MindMapEdge } from '@/types/mindmap';

const createDefaultMindMap = (name?: string): MindMap => ({
    id: uuidv4(),
    name: name || `Mind Map ${new Date().toLocaleDateString()}`,
    nodes: [
        {
            id: 'root',
            type: 'custom',
            position: { x: 0, y: 0 },
            data: { label: 'Central Idea', isRoot: true, subLabel: 'Main Theme' }
        }
    ],
    edges: [],
    viewport: { x: 0, y: 0, zoom: 1 },
    createdAt: Date.now(),
    updatedAt: Date.now(),
});

export const useMindMapStore = create<MindMapStore>()(
    persist(
        (set, get) => ({
            mindMaps: {},
            currentMindMapId: null,

            // Initialize with a default mind map if none exists
            ...(Object.keys(get?.()?.mindMaps || {}).length === 0 ? (() => {
                const defaultMap = createDefaultMindMap();
                return {
                    mindMaps: { [defaultMap.id]: defaultMap },
                    currentMindMapId: defaultMap.id,
                };
            })() : {}),

            createMindMap: (name?: string) => {
                const newMap = createDefaultMindMap(name);
                set((state) => ({
                    mindMaps: {
                        ...state.mindMaps,
                        [newMap.id]: newMap,
                    },
                    currentMindMapId: newMap.id,
                }));
                return newMap.id;
            },

            deleteMindMap: (id: string) => {
                set((state) => {
                    const { [id]: deleted, ...remainingMaps } = state.mindMaps;
                    const mapIds = Object.keys(remainingMaps);

                    // If deleting current map, switch to another or create new
                    let newCurrentId = state.currentMindMapId;
                    if (state.currentMindMapId === id) {
                        if (mapIds.length > 0) {
                            newCurrentId = mapIds[0];
                        } else {
                            // Create new default map if all deleted
                            const defaultMap = createDefaultMindMap();
                            return {
                                mindMaps: { [defaultMap.id]: defaultMap },
                                currentMindMapId: defaultMap.id,
                            };
                        }
                    }

                    return {
                        mindMaps: remainingMaps,
                        currentMindMapId: newCurrentId,
                    };
                });
            },

            renameMindMap: (id: string, name: string) => {
                set((state) => ({
                    mindMaps: {
                        ...state.mindMaps,
                        [id]: {
                            ...state.mindMaps[id],
                            name,
                            updatedAt: Date.now(),
                        },
                    },
                }));
            },

            setCurrentMindMap: (id: string) => {
                set({ currentMindMapId: id });
            },

            getCurrentMindMap: () => {
                const state = get();
                return state.currentMindMapId ? state.mindMaps[state.currentMindMapId] : null;
            },

            updateNodes: (nodes: MindMapNode[]) => {
                set((state) => {
                    if (!state.currentMindMapId) return state;
                    return {
                        mindMaps: {
                            ...state.mindMaps,
                            [state.currentMindMapId]: {
                                ...state.mindMaps[state.currentMindMapId],
                                nodes,
                                updatedAt: Date.now(),
                            },
                        },
                    };
                });
            },

            updateEdges: (edges: MindMapEdge[]) => {
                set((state) => {
                    if (!state.currentMindMapId) return state;
                    return {
                        mindMaps: {
                            ...state.mindMaps,
                            [state.currentMindMapId]: {
                                ...state.mindMaps[state.currentMindMapId],
                                edges,
                                updatedAt: Date.now(),
                            },
                        },
                    };
                });
            },

            updateNodeData: (id: string, data: Partial<MindMapNode['data']>) => {
                set((state) => {
                    if (!state.currentMindMapId) return state;
                    const currentMap = state.mindMaps[state.currentMindMapId];
                    const nodes = currentMap.nodes.map((node) =>
                        node.id === id ? { ...node, data: { ...node.data, ...data } } : node
                    );

                    return {
                        mindMaps: {
                            ...state.mindMaps,
                            [state.currentMindMapId]: {
                                ...currentMap,
                                nodes,
                                updatedAt: Date.now(),
                            },
                        },
                    };
                });
            },

            updateViewport: (viewport: { x: number; y: number; zoom: number }) => {
                set((state) => {
                    if (!state.currentMindMapId) return state;
                    return {
                        mindMaps: {
                            ...state.mindMaps,
                            [state.currentMindMapId]: {
                                ...state.mindMaps[state.currentMindMapId],
                                viewport,
                                updatedAt: Date.now(),
                            },
                        },
                    };
                });
            },
        }),
        {
            name: 'mindmap-storage',
        }
    )
);
