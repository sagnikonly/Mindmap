import { useCallback, useState, useEffect, useMemo } from 'react'
import { ThemeProvider } from "@/components/theme-provider"
import { ReactFlow, Controls, useNodesState, useEdgesState, addEdge, type Connection, ReactFlowProvider, useReactFlow } from '@xyflow/react'
import { AnimatePresence } from 'framer-motion'
import '@xyflow/react/dist/style.css'
import CustomNode from '@/components/mindmap/custom-node'
import ImageNode from '@/components/mindmap/image-node'
import CustomEdge from '@/components/mindmap/custom-edge'
import { Moon, Sun, Plus, Menu, ArrowLeft, Download, ChevronDown, Search, ZoomIn, ZoomOut, Settings, Presentation } from 'lucide-react'
import { toPng, toJpeg } from 'html-to-image'
import { jsPDF } from 'jspdf'
import Dagre from '@dagrejs/dagre'
import { useTheme } from "next-themes"
import { useDragToCreate } from '@/hooks/use-drag-to-create'
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts'
import { useUndoRedo } from '@/hooks/use-undo-redo'
import { useMindMapStore } from '@/store/mindmap-store'
import { MindMapList } from '@/components/mindmap/mind-map-list'
import { NodeToolbar } from '@/components/mindmap/node-toolbar'
import { Dashboard } from '@/components/dashboard/dashboard'
import { ContextMenu } from '@/components/mindmap/context-menu'
import { SearchBar } from '@/components/mindmap/search-bar'
import { QuickCaptureFAB } from '@/components/mindmap/quick-capture-fab'
import { FocusMode } from '@/components/mindmap/focus-mode'
import { NotesPanel } from '@/components/mindmap/notes-panel'
import { ImageEditorPanel } from '@/components/mindmap/image-editor-panel'
import { KeyboardShortcutsPanel } from '@/components/keyboard-shortcuts-panel'
import { SettingsModal, type BackgroundSettings } from '@/components/settings-modal'
import { AutoSaveIndicator } from '@/components/auto-save-indicator'
import { MiniMap, Background, BackgroundVariant } from '@xyflow/react'
import { v4 as uuidv4 } from 'uuid'

// Node Types Registration
const nodeTypes = {
  custom: CustomNode,
  image: ImageNode,
};

// Edge Types Registration
const edgeTypes = {
  custom: CustomEdge,
  default: CustomEdge,
  smoothstep: CustomEdge,
};

type ViewMode = 'dashboard' | 'editor';

function MindMap() {
  const { setTheme, theme } = useTheme()
  const [isListOpen, setIsListOpen] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showBgSettings, setShowBgSettings] = useState(false);
  const [presentationMode, setPresentationMode] = useState(false);

  const [bgSettings, setBgSettings] = useState<BackgroundSettings>(() => {
    const saved = localStorage.getItem('mindmap-bg-settings');
    return saved ? JSON.parse(saved) : { type: 'dots', color: '#94a3b8', opacity: 15, gap: 20 };
  });

  // View Options
  const [showMiniMap, setShowMiniMap] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  // Edge Options
  const [defaultEdgeType, setDefaultEdgeType] = useState('custom');

  // Focus Mode
  const [focusModeActive, setFocusModeActive] = useState(false);
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);

  // Notes Panel
  const [selectedNodeForNotes, setSelectedNodeForNotes] = useState<string | null>(null);

  // Image Editor Panel
  const [editingImageNodeId, setEditingImageNodeId] = useState<string | null>(null);

  // Context Menu State
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; flowX: number; flowY: number } | null>(null);

  // Get ReactFlow instance for coordinate conversion
  const { screenToFlowPosition } = useReactFlow();

  // Navigation State
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');

  // Get current mind map from store
  const {
    getCurrentMindMap,
    updateNodes,
    updateEdges,
    createMindMap,
    setCurrentMindMap
  } = useMindMapStore();

  const currentMap = getCurrentMindMap();

  const [nodes, setNodes, onNodesChange] = useNodesState(currentMap?.nodes || []);
  const [edges, setEdges, onEdgesChange] = useEdgesState(currentMap?.edges || []);

  // Helper: Check if node should be visible (not hidden by collapsed ancestor)
  const isNodeVisible = useCallback((nodeId: string): boolean => {
    // Root is always visible
    const node = nodes.find(n => n.id === nodeId);
    if (node?.data?.isRoot) return true;

    // Check if any ancestor is collapsed
    let currentId = nodeId;
    while (true) {
      const parentEdge = edges.find(e => e.target === currentId);
      if (!parentEdge) break;

      const parent = nodes.find(n => n.id === parentEdge.source);
      if (parent?.data?.collapsed) return false;

      currentId = parentEdge.source;
    }

    return true;
  }, [nodes, edges]);

  // Filter visible nodes and edges
  const visibleNodes = useMemo(() => {
    return nodes.filter(node => isNodeVisible(node.id)).map(node => {
      // Inject onEdit callback for image nodes
      if (node.type === 'image') {
        return {
          ...node,
          data: {
            ...node.data,
            onEdit: (nodeId: string) => setEditingImageNodeId(nodeId),
          }
        };
      }
      return node;
    });
  }, [nodes, isNodeVisible, setEditingImageNodeId]);

  const visibleEdges = useMemo(() => {
    return edges.filter(edge => {
      const sourceVisible = isNodeVisible(edge.source);
      const targetVisible = isNodeVisible(edge.target);
      return sourceVisible && targetVisible;
    });
  }, [edges, isNodeVisible]);

  // Note: Collapse functionality is handled in custom-node component

  // Get ReactFlow instance
  const reactFlowInstance = useReactFlow();

  // Undo/Redo
  const { undo, redo, canUndo, canRedo } = useUndoRedo(nodes, edges);

  // Image drop handler
  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();

    const files = Array.from(event.dataTransfer.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));

    if (imageFiles.length === 0) return;

    // Get drop position relative to the ReactFlow pane
    const reactFlowBounds = event.currentTarget.getBoundingClientRect();
    const position = reactFlowInstance.screenToFlowPosition({
      x: event.clientX - reactFlowBounds.left,
      y: event.clientY - reactFlowBounds.top,
    });

    // Process each image file
    imageFiles.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        const newNode = {
          id: uuidv4(),
          type: 'image',
          position: {
            x: position.x + (index * 20), // Offset multiple images
            y: position.y + (index * 20),
          },
          data: {
            label: file.name.replace(/\.[^/.]+$/, ''), // Remove extension
            imageUrl: imageUrl,
            isImageNode: true,
          },
        };

        setNodes((nds) => [...nds, newNode]);
      };
      reader.readAsDataURL(file);
    });
  }, [reactFlowInstance, setNodes]);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleUndo = useCallback(() => {
    const previousState = undo();
    if (previousState) {
      setNodes(previousState.nodes as any);
      setEdges(previousState.edges as any);
    }
  }, [undo, setNodes, setEdges]);

  const handleRedo = useCallback(() => {
    const nextState = redo();
    if (nextState) {
      setNodes(nextState.nodes as any);
      setEdges(nextState.edges as any);
    }
  }, [redo, setNodes, setEdges]);

  // Copy/Paste state
  const [copiedNode, setCopiedNode] = useState<any>(null);

  // Comprehensive keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const selectedNode = nodes.find(n => n.selected);

      // Undo/Redo
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
        e.preventDefault();
        handleRedo();
        return;
      }

      // Search
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        setShowSearch(true);
        return;
      }

      // Show keyboard shortcuts
      if (e.key === '?') {
        e.preventDefault();
        setShowShortcuts(true);
        return;
      }

      // Presentation mode
      if (e.key === 'p' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setPresentationMode(!presentationMode);
        return;
      }

      // Copy
      if ((e.ctrlKey || e.metaKey) && e.key === 'c' && selectedNode) {
        e.preventDefault();
        setCopiedNode(selectedNode);
        return;
      }

      // Paste
      if ((e.ctrlKey || e.metaKey) && e.key === 'v' && copiedNode) {
        e.preventDefault();
        const newNode = {
          ...copiedNode,
          id: uuidv4(),
          position: {
            x: copiedNode.position.x + 50,
            y: copiedNode.position.y + 50,
          },
          selected: true,
        };
        setNodes((nds) => [...nds.map(n => ({ ...n, selected: false })), newNode]);
        return;
      }

      // Escape - Close search or deselect
      if (e.key === 'Escape') {
        if (showSearch) {
          setShowSearch(false);
        } else {
          setNodes((nds) => nds.map(n => ({ ...n, selected: false })));
        }
        return;
      }

      // Select All
      if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        e.preventDefault();
        setNodes((nds) => nds.map(n => ({ ...n, selected: true })));
        return;
      }

      // Delete selected node(s)
      if (e.key === 'Delete') {
        e.preventDefault();
        const selectedNodes = nodes.filter(n => n.selected && !n.data?.isRoot);
        if (selectedNodes.length > 0) {
          const selectedIds = selectedNodes.map(n => n.id);
          setNodes((nds) => nds.filter(n => !selectedIds.includes(n.id)));
          setEdges((eds) => eds.filter(e => !selectedIds.includes(e.source) && !selectedIds.includes(e.target)));
        }
        return;
      }

      // Enter - Edit selected node
      if (e.key === 'Enter' && selectedNode) {
        e.preventDefault();
        const nodeElement = document.querySelector(`[data-id="${selectedNode.id}"]`);
        if (nodeElement) {
          const dblClickEvent = new MouseEvent('dblclick', {
            bubbles: true,
            cancelable: true,
            view: window,
          });
          nodeElement.dispatchEvent(dblClickEvent);
        }
        return;
      }

      // Arrow key navigation
      if (selectedNode && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();

        let targetNode = null;

        if (e.key === 'ArrowRight') {
          // Navigate to first child
          const childEdge = edges.find(edge => edge.source === selectedNode.id);
          if (childEdge) {
            targetNode = nodes.find(n => n.id === childEdge.target);
          }
        } else if (e.key === 'ArrowLeft') {
          // Navigate to parent
          const parentEdge = edges.find(edge => edge.target === selectedNode.id);
          if (parentEdge) {
            targetNode = nodes.find(n => n.id === parentEdge.source);
          }
        } else if (e.key === 'ArrowDown') {
          // Navigate to next sibling
          const parentEdge = edges.find(edge => edge.target === selectedNode.id);
          if (parentEdge) {
            const siblings = edges.filter(edge => edge.source === parentEdge.source);
            const currentIndex = siblings.findIndex(edge => edge.target === selectedNode.id);
            if (currentIndex < siblings.length - 1) {
              targetNode = nodes.find(n => n.id === siblings[currentIndex + 1].target);
            }
          }
        } else if (e.key === 'ArrowUp') {
          // Navigate to previous sibling
          const parentEdge = edges.find(edge => edge.target === selectedNode.id);
          if (parentEdge) {
            const siblings = edges.filter(edge => edge.source === parentEdge.source);
            const currentIndex = siblings.findIndex(edge => edge.target === selectedNode.id);
            if (currentIndex > 0) {
              targetNode = nodes.find(n => n.id === siblings[currentIndex - 1].target);
            }
          }
        }

        if (targetNode) {
          setNodes((nds) => nds.map(n => ({ ...n, selected: n.id === targetNode.id })));
        }
        return;
      }

      // Tab - Select next node
      if (e.key === 'Tab') {
        e.preventDefault();
        const currentIndex = nodes.findIndex(n => n.selected);
        const nextIndex = e.shiftKey
          ? (currentIndex - 1 + nodes.length) % nodes.length
          : (currentIndex + 1) % nodes.length;
        setNodes((nds) => nds.map((n, i) => ({ ...n, selected: i === nextIndex })));
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo, showSearch, nodes, edges, setNodes, setEdges, copiedNode]);

  // Handle node selection from search
  const handleNodeSelect = useCallback((nodeId: string) => {
    // Select the node
    setNodes((nds) =>
      nds.map((node) => ({
        ...node,
        selected: node.id === nodeId,
      }))
    );

    // Zoom to node
    const node = nodes.find((n) => n.id === nodeId);
    if (node) {
      // Center and zoom to the node
      const x = node.position.x;
      const y = node.position.y;
      const zoom = 1.5;

      // Use ReactFlow's fitView or manually set viewport
      setTimeout(() => {
        const viewport = document.querySelector('.react-flow__viewport');
        if (viewport) {
          (viewport as HTMLElement).style.transform = `translate(${window.innerWidth / 2 - x * zoom}px, ${window.innerHeight / 2 - y * zoom}px) scale(${zoom})`;
        }
      }, 100);
    }
  }, [nodes, setNodes]);

  // Zoom controls
  const { zoomIn, zoomOut, fitView: reactFlowFitView } = useReactFlow();

  const handleZoomIn = useCallback(() => {
    zoomIn({ duration: 200 });
  }, [zoomIn]);

  const handleZoomOut = useCallback(() => {
    zoomOut({ duration: 200 });
  }, [zoomOut]);

  const handleFitView = useCallback(() => {
    reactFlowFitView({ duration: 800, padding: 0.2 });
  }, [reactFlowFitView]);

  // Handle navigation
  const handleOpenMap = (id: string) => {
    setCurrentMindMap(id);
    setViewMode('editor');
  };

  const handleCreateNew = () => {
    const newId = createMindMap();
    setCurrentMindMap(newId);
    setViewMode('editor');
  };

  const handleBackToDashboard = () => {
    setViewMode('dashboard');
  };

  // Update local state when current map changes
  useEffect(() => {
    if (currentMap && viewMode === 'editor') {
      setNodes(currentMap.nodes);
      setEdges(currentMap.edges);
    }
  }, [currentMap?.id, setNodes, setEdges, viewMode]);

  // Assign random colors to edges that don't have them AND ensure all use 'custom' type
  useEffect(() => {
    if (!currentMap || viewMode !== 'editor') return;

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

    // Check if any edges need updating
    const needsUpdate = currentMap.edges.some(
      (edge) => !edge.style?.stroke || edge.type !== 'custom'
    );

    if (needsUpdate) {
      const updatedEdges = currentMap.edges.map((edge) => {
        const needsColor = !edge.style?.stroke;
        const needsType = edge.type !== 'custom';

        if (needsColor || needsType) {
          return {
            ...edge,
            type: 'custom',
            style: {
              ...edge.style,
              stroke: edge.style?.stroke || getRandomColor(edge.id),
            },
          };
        }
        return edge;
      });

      // Update both ReactFlow state and the store 
      setEdges(updatedEdges);
      updateEdges(updatedEdges);
    }
  }, [currentMap?.id, viewMode]); // Added viewMode dependency

  // Auto-save nodes to store whenever they change
  useEffect(() => {
    if (currentMap && nodes.length > 0 && viewMode === 'editor') {
      updateNodes(nodes);
    }
  }, [nodes, viewMode]);

  // Auto-save edges to store whenever they change
  useEffect(() => {
    if (currentMap && edges.length >= 0 && viewMode === 'editor') {
      updateEdges(edges);
    }
  }, [edges, viewMode]);

  // Close export menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showExportMenu && !target.closest('.export-dropdown')) {
        setShowExportMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showExportMenu]);

  // Hooks (only active in editor)
  const { handlers } = useDragToCreate();
  // We can't conditionally call hooks, so let's handle their effects internally or keep them running safely
  useKeyboardShortcuts();

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, type: 'custom' }, eds)),
    [setEdges],
  );

  // Right-click context menu handler
  const onPaneContextMenu = useCallback((event: MouseEvent | React.MouseEvent) => {
    event.preventDefault();

    // Convert screen coordinates to flow coordinates
    const flowPosition = screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    });

    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      flowX: flowPosition.x,
      flowY: flowPosition.y,
    });
  }, [screenToFlowPosition]);

  // Create a standalone/detached node at the context menu position
  const handleCreateStandaloneNode = useCallback(() => {
    if (!contextMenu) return;

    const COLORS = [
      '#EF4444', '#F97316', '#F59E0B', '#10B981', '#3B82F6',
      '#6366F1', '#8B5CF6', '#EC4899', '#14B8A6',
    ];
    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];

    const newNode = {
      id: uuidv4(),
      type: 'custom',
      position: { x: contextMenu.flowX, y: contextMenu.flowY },
      data: {
        label: 'New Idea',
        isRoot: false,
        style: {
          color: randomColor,
        },
      },
    };

    setNodes((nds) => [...nds, newNode]);
    setContextMenu(null);
  }, [contextMenu, setNodes]);

  // Export Functions
  const downloadImage = (dataUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();
  };

  const handleExportPNG = useCallback(() => {
    const flowElement = document.querySelector('.react-flow') as HTMLElement;
    if (!flowElement) return;

    toPng(flowElement, {
      backgroundColor: theme === 'dark' ? '#0a0a0a' : '#ffffff',
      width: flowElement.scrollWidth,
      height: flowElement.scrollHeight,
    })
      .then((dataUrl) => {
        downloadImage(dataUrl, `${currentMap?.name || 'mindmap'}.png`);
        setShowExportMenu(false);
      })
      .catch((err) => {
        console.error('Failed to export PNG:', err);
      });
  }, [theme, currentMap]);

  const handleExportJPG = useCallback(() => {
    const flowElement = document.querySelector('.react-flow') as HTMLElement;
    if (!flowElement) return;

    toJpeg(flowElement, {
      backgroundColor: theme === 'dark' ? '#0a0a0a' : '#ffffff',
      width: flowElement.scrollWidth,
      height: flowElement.scrollHeight,
      quality: 0.95,
    })
      .then((dataUrl) => {
        downloadImage(dataUrl, `${currentMap?.name || 'mindmap'}.jpg`);
        setShowExportMenu(false);
      })
      .catch((err) => {
        console.error('Failed to export JPG:', err);
      });
  }, [theme, currentMap]);

  const handleExportPDF = useCallback(() => {
    const flowElement = document.querySelector('.react-flow') as HTMLElement;
    if (!flowElement) return;

    toPng(flowElement, {
      backgroundColor: theme === 'dark' ? '#0a0a0a' : '#ffffff',
      width: flowElement.scrollWidth,
      height: flowElement.scrollHeight,
    })
      .then((dataUrl) => {
        const pdf = new jsPDF({
          orientation: flowElement.scrollWidth > flowElement.scrollHeight ? 'landscape' : 'portrait',
          unit: 'px',
          format: [flowElement.scrollWidth, flowElement.scrollHeight],
        });

        pdf.addImage(dataUrl, 'PNG', 0, 0, flowElement.scrollWidth, flowElement.scrollHeight);
        pdf.save(`${currentMap?.name || 'mindmap'}.pdf`);
        setShowExportMenu(false);
      })
      .catch((err) => {
        console.error('Failed to export PDF:', err);
      });
  }, [theme, currentMap]);

  // Auto-organize layout using Dagre
  const handleOrganizeLayout = useCallback(() => {
    // Create a new directed graph
    const g = new Dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));

    // Configure the layout
    g.setGraph({
      rankdir: 'LR', // Left to Right (horizontal tree)
      nodesep: 80,   // Vertical spacing between nodes
      ranksep: 200,  // Horizontal spacing between ranks
      marginx: 50,
      marginy: 50,
    });

    // Add nodes to graph with their dimensions
    nodes.forEach((node) => {
      // Estimate node dimensions based on content
      const width = node.data?.isRoot ? 160 : 180;
      const height = node.data?.isRoot ? 60 : 40;
      g.setNode(node.id, { width, height });
    });

    // Add edges to graph
    edges.forEach((edge) => {
      g.setEdge(edge.source, edge.target);
    });

    // Run the layout algorithm
    Dagre.layout(g);

    // Apply the calculated positions to nodes
    const layoutedNodes = nodes.map((node) => {
      const nodeWithPosition = g.node(node.id);
      if (nodeWithPosition) {
        return {
          ...node,
          position: {
            x: nodeWithPosition.x - nodeWithPosition.width / 2,
            y: nodeWithPosition.y - nodeWithPosition.height / 2,
          },
        };
      }
      return node;
    });

    setNodes(layoutedNodes);

    // Trigger fit view after a short delay
    setTimeout(() => {
      const fitViewButton = document.querySelector('.react-flow__controls-button.react-flow__controls-fitview');
      if (fitViewButton instanceof HTMLElement) {
        fitViewButton.click();
      }
    }, 100);
  }, [nodes, edges, setNodes]);


  // Render Dashboard
  if (viewMode === 'dashboard') {
    return (
      <div className="w-full h-screen bg-background text-foreground flex flex-col overflow-hidden">
        {/* Theme Toggle for Dashboard */}
        <div className="fixed top-6 right-6 z-50 flex gap-2">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="h-10 w-10 flex items-center justify-center rounded-xl bg-background/50 hover:bg-background/80 backdrop-blur-xl border border-border/50 shadow-sm transition-all text-foreground"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </button>
        </div>
        <Dashboard onCreateNew={handleCreateNew} onOpenMap={handleOpenMap} />
      </div>
    );
  }

  // Render Editor
  return (
    <div className="w-full h-screen bg-background text-foreground flex flex-col overflow-hidden">
      {/* Floating Header */}
      {!presentationMode && (
        <header className="absolute top-4 left-4 right-4 h-16 rounded-2xl border border-transparent bg-background/0 z-50 flex items-center justify-between px-6 pointer-events-none">
          <div className="flex items-center gap-4 pointer-events-auto">
            {/* Back to Dashboard Button */}
            <button
              onClick={handleBackToDashboard}
              className="h-10 w-10 flex items-center justify-center rounded-xl bg-background/50 hover:bg-background/80 backdrop-blur-xl border border-border/50 shadow-sm transition-all hover:shadow-md hover:scale-105 active:scale-95 text-foreground group"
              title="Back to Dashboard"
            >
              <ArrowLeft className="h-5 w-5 group-hover:-translate-x-0.5 transition-transform" />
            </button>

            <button
              onClick={() => setIsListOpen(true)}
              className="h-10 w-10 hidden md:flex items-center justify-center rounded-xl bg-background/50 hover:bg-background/80 backdrop-blur-xl border border-border/50 shadow-sm transition-all hover:shadow-md hover:scale-105 active:scale-95 text-foreground"
              title="My Maps List (Legacy)"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="h-10 px-4 rounded-xl bg-background/50 backdrop-blur-xl border border-border/50 shadow-sm flex items-center gap-3">
              <div className="h-5 w-5 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 shadow-violet-500/20"></div>
              <h1 className="text-sm font-bold tracking-tight opacity-80">{currentMap?.name || 'Untitled Map'}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              onClick={() => setShowSearch(true)}
              className="h-10 w-10 flex items-center justify-center rounded-xl bg-background/50 hover:bg-background/80 backdrop-blur-xl border border-border/50 shadow-sm transition-all text-foreground"
              title="Search (Ctrl+F)"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              onClick={() => setShowBgSettings(true)}
              className="h-10 w-10 flex items-center justify-center rounded-xl bg-background/50 hover:bg-background/80 backdrop-blur-xl border border-border/50 shadow-sm transition-all text-foreground"
              title="Background Settings"
            >
              <Settings className="h-4 w-4" />
            </button>
            <button
              onClick={() => setPresentationMode(!presentationMode)}
              className={`h-10 w-10 flex items-center justify-center rounded-xl backdrop-blur-xl border border-border/50 shadow-sm transition-all ${presentationMode ? 'bg-primary text-primary-foreground' : 'bg-background/50 hover:bg-background/80 text-foreground'}`}
              title="Presentation Mode (P)"
            >
              <Presentation className="h-4 w-4" />
            </button>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="h-10 w-10 flex items-center justify-center rounded-xl bg-background/50 hover:bg-background/80 backdrop-blur-xl border border-border/50 shadow-sm transition-all text-foreground"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </button>

            {/* Auto-Save Indicator */}
            <AutoSaveIndicator />

            {/* Export Dropdown */}
            <div className="relative export-dropdown">
              <button
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="h-10 px-4 bg-foreground text-background text-sm font-bold rounded-xl hover:opacity-90 transition-all shadow-lg hover:shadow-xl active:scale-95 flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export
                <ChevronDown className={`h-3 w-3 transition-transform ${showExportMenu ? 'rotate-180' : ''}`} />
              </button>

              {showExportMenu && (
                <div className="absolute right-0 top-12 w-40 bg-background/95 backdrop-blur-xl border border-border/50 rounded-xl shadow-2xl overflow-hidden z-50">
                  <button
                    onClick={handleExportPNG}
                    className="w-full px-4 py-3 text-left text-sm font-medium hover:bg-muted/50 transition-colors flex items-center gap-2"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export as PNG
                  </button>
                  <button
                    onClick={handleExportJPG}
                    className="w-full px-4 py-3 text-left text-sm font-medium hover:bg-muted/50 transition-colors flex items-center gap-2"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export as JPG
                  </button>
                  <button
                    onClick={handleExportPDF}
                    className="w-full px-4 py-3 text-left text-sm font-medium hover:bg-muted/50 transition-colors flex items-center gap-2"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export as PDF
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
      )}

      {/* Mind Map List Panel (Legacy - Keeping for now) */}
      <MindMapList isOpen={isListOpen} onClose={() => setIsListOpen(false)} />

      {/* Search Bar */}
      <AnimatePresence>
        {showSearch && (
          <SearchBar
            nodes={nodes}
            onNodeSelect={handleNodeSelect}
            onReplace={(findText, replaceText, replaceAll) => {
              if (replaceAll) {
                setNodes((nds) => nds.map(n => ({
                  ...n,
                  data: {
                    ...n.data,
                    label: (n.data as any).label.replaceAll(findText, replaceText)
                  }
                })));
              } else {
                const firstMatch = nodes.find(n => (n.data as any).label.includes(findText));
                if (firstMatch) {
                  setNodes((nds) => nds.map(n =>
                    n.id === firstMatch.id
                      ? { ...n, data: { ...n.data, label: (n.data as any).label.replace(findText, replaceText) } }
                      : n
                  ));
                }
              }
            }}
            onClose={() => setShowSearch(false)}
          />
        )}
      </AnimatePresence>

      {/* Keyboard Shortcuts Panel */}
      <KeyboardShortcutsPanel isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showBgSettings}
        onClose={() => setShowBgSettings(false)}
        // General
        theme={theme || 'system'}
        setTheme={setTheme}
        // Editor
        bgSettings={bgSettings}
        onBgSettingsChange={(settings) => {
          setBgSettings(settings);
          localStorage.setItem('mindmap-bg-settings', JSON.stringify(settings));
        }}
        showMiniMap={showMiniMap}
        onShowMiniMapChange={setShowMiniMap}
        snapToGrid={snapToGrid}
        onSnapToGridChange={setSnapToGrid}
        showGrid={showGrid}
        onShowGridChange={setShowGrid}
        defaultEdgeType={defaultEdgeType}
        onDefaultEdgeTypeChange={setDefaultEdgeType}
        // Export
        onExportPNG={handleExportPNG}
        onExportJPG={handleExportJPG}
        onExportPDF={handleExportPDF}
      />

      {/* Canvas */}
      <div className={`flex-1 relative ${presentationMode ? 'fixed inset-0 z-50 bg-background' : ''}`}>
        <ReactFlow
          nodes={visibleNodes}
          edges={visibleEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          defaultEdgeOptions={{
            type: defaultEdgeType,
            animated: false,
          }}

          onDrop={handleDrop}
          onDragOver={handleDragOver}

          snapToGrid={snapToGrid}
          snapGrid={[20, 20]}

          // Drag-to-create handlers
          onConnectStart={handlers.onConnectStart}
          onConnectEnd={handlers.onConnectEnd}

          // Right-click context menu
          onPaneContextMenu={onPaneContextMenu}
          onPaneClick={() => setContextMenu(null)}

          fitView
          className="bg-transparent select-none"
          minZoom={0.1}
          maxZoom={4}
          proOptions={{ hideAttribution: true }}
        >
          {/* Background - inside ReactFlow for zoom independence */}
          {bgSettings.type !== 'plain' && (
            <Background
              color={bgSettings.color}
              gap={bgSettings.gap || 20}
              variant={
                bgSettings.type === 'dots' ? BackgroundVariant.Dots :
                  bgSettings.type === 'lines' ? BackgroundVariant.Lines :
                    BackgroundVariant.Cross
              }
              style={{ opacity: bgSettings.opacity / 100 }}
            />
          )}

          <Controls className="!bg-background/50 !backdrop-blur-xl !border-border/50 !shadow-lg !rounded-xl overflow-hidden [&>button]:!border-border/0 [&>button]:!bg-transparent [&>button]:text-foreground hover:[&>button]:!bg-muted/50" />

          <NodeToolbar />
          {showMiniMap && <MiniMap className="!bg-background/50 !backdrop-blur-xl !border-border/50 !rounded-xl !shadow-lg" zoomable pannable />}
        </ReactFlow>

        {/* Context Menu */}
        {contextMenu && (
          <ContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            onClose={() => setContextMenu(null)}
            onCreateNode={handleCreateStandaloneNode}
          />
        )}
      </div>

      {/* Floating Toolbar (Bottom Center) */}
      {!presentationMode && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50">
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-background/50 backdrop-blur-xl border border-border/50 shadow-lg shadow-black/5">
            <button
              onClick={handleUndo}
              disabled={!canUndo}
              className={`w-8 h-8 rounded-xl transition-colors flex items-center justify-center ${canUndo ? 'hover:bg-background/80 text-foreground/70' : 'text-foreground/30 cursor-not-allowed'}`}
              title="Undo (Ctrl+Z)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6" /><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" /></svg>
            </button>
            <button
              onClick={handleRedo}
              disabled={!canRedo}
              className={`w-8 h-8 rounded-xl transition-colors flex items-center justify-center ${canRedo ? 'hover:bg-background/80 text-foreground/70' : 'text-foreground/30 cursor-not-allowed'}`}
              title="Redo (Ctrl+Y)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 7v6h-6" /><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13" /></svg>
            </button>
            <div className="w-px h-4 bg-border/50 mx-1"></div>
            <button
              onClick={handleZoomIn}
              className="w-8 h-8 rounded-xl hover:bg-background/80 transition-colors flex items-center justify-center text-foreground/70"
              title="Zoom In (+)"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              onClick={handleZoomOut}
              className="w-8 h-8 rounded-xl hover:bg-background/80 transition-colors flex items-center justify-center text-foreground/70"
              title="Zoom Out (-)"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              onClick={handleFitView}
              className="w-8 h-8 rounded-xl hover:bg-background/80 transition-colors flex items-center justify-center text-foreground/70"
              title="Fit View"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M8 12h8" /><path d="M12 8v8" /></svg>
            </button>
            <button
              onClick={handleOrganizeLayout}
              className="w-8 h-8 rounded-xl hover:bg-background/80 transition-colors flex items-center justify-center text-foreground/70"
              title="Organize Layout"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
            </button>
            <button className="h-10 w-10 bg-violet-600 hover:bg-violet-700 text-white rounded-xl shadow-lg shadow-violet-500/30 flex items-center justify-center transition-all hover:scale-105 active:scale-95 ml-2">
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Quick Capture FAB */}
      {!presentationMode && <QuickCaptureFAB />}

      {/* Focus Mode Overlay */}
      <FocusMode
        isActive={focusModeActive}
        focusedNodeId={focusedNodeId}
        descendantIds={focusedNodeId ? edges
          .filter(e => e.source === focusedNodeId)
          .map(e => e.target)
          .concat(
            edges
              .filter(e => edges.some(edge => edge.source === focusedNodeId && edge.target === e.source))
              .map(e => e.target)
          ) : []}
        onExit={() => {
          setFocusModeActive(false);
          setFocusedNodeId(null);
        }}
      />

      {/* Notes Panel */}
      <NotesPanel
        nodeId={selectedNodeForNotes}
        onClose={() => setSelectedNodeForNotes(null)}
      />

      {/* Image Editor Panel */}
      {editingImageNodeId && (
        <ImageEditorPanel
          nodeId={editingImageNodeId}
          imageUrl={nodes.find(n => n.id === editingImageNodeId)?.data?.imageUrl as string | null}
          imageStyle={(nodes.find(n => n.id === editingImageNodeId)?.data as any)?.imageStyle}
          onClose={() => setEditingImageNodeId(null)}
          setNodes={setNodes}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <ReactFlowProvider>
        <MindMap />
      </ReactFlowProvider>
    </ThemeProvider>
  )
}
