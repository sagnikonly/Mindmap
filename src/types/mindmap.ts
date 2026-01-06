// Mind Map Type Definitions

export interface NodeStyle {
    bold?: boolean;
    italic?: boolean;
    strikethrough?: boolean;
    fontSize?: number; // default 14
    color?: string; // text color or accent color
    background?: string; // node background
}

export interface MindMapNode {
    id: string;
    type: string;
    position: { x: number; y: number };
    data: {
        label: string;
        subLabel?: string;
        icon?: string;
        isRoot?: boolean;
        style?: NodeStyle;
        collapsed?: boolean;
        imageUrl?: string;
        isImageNode?: boolean;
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
    };
    // ReactFlow specific for dragging/selection
    selected?: boolean;
    dragging?: boolean;
}

export interface MindMapEdge {
    id: string;
    source: string;
    target: string;
    type?: string;
    animated?: boolean;
    style?: Record<string, any>;
    branchStyle?: {
        thickness?: number; // 1-5
        gradient?: boolean; // Use gradient from parent to child color
    };
}

export interface MindMap {
    id: string;
    name: string;
    nodes: MindMapNode[];
    edges: MindMapEdge[];
    viewport: { x: number; y: number; zoom: number };
    createdAt: number;
    updatedAt: number;
}

export interface MindMapStore {
    mindMaps: Record<string, MindMap>;
    currentMindMapId: string | null;

    // Mind Map Operations
    createMindMap: (name?: string) => string;
    deleteMindMap: (id: string) => void;
    renameMindMap: (id: string, name: string) => void;
    setCurrentMindMap: (id: string) => void;

    // Current Mind Map Operations
    getCurrentMindMap: () => MindMap | null;
    updateNodes: (nodes: MindMapNode[]) => void;
    updateEdges: (edges: MindMapEdge[]) => void;
    updateNodeData: (id: string, data: Partial<MindMapNode['data']>) => void; // Optimized helper
    updateViewport: (viewport: { x: number; y: number; zoom: number }) => void;
}
