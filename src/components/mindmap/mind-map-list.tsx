import { useState } from 'react';
import { useMindMapStore } from '@/store/mindmap-store';
import { Pencil, Trash2, Plus, X, Check, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

export function MindMapList({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const { mindMaps, currentMindMapId, createMindMap, deleteMindMap, renameMindMap, setCurrentMindMap } = useMindMapStore();
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');

    const mindMapList = Object.values(mindMaps).sort((a, b) => b.updatedAt - a.updatedAt);

    const handleRename = (id: string) => {
        if (editName.trim()) {
            renameMindMap(id, editName.trim());
        }
        setEditingId(null);
        setEditName('');
    };

    const handleDelete = (id: string) => {
        if (mindMapList.length === 1) {
            alert('Cannot delete the last mind map!');
            return;
        }
        if (confirm('Are you sure you want to delete this mind map?')) {
            deleteMindMap(id);
        }
    };

    const handleCreate = () => {
        createMindMap();
    };

    return (
        <>
            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Sidebar Panel */}
            <div
                className={cn(
                    "fixed top-0 left-0 h-screen w-80 bg-background border-r border-border shadow-2xl z-50 transition-transform duration-300 ease-out",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                {/* Header */}
                <div className="h-16 border-b border-border flex items-center justify-between px-4">
                    <h2 className="text-lg font-semibold">My Mind Maps</h2>
                    <button
                        onClick={onClose}
                        className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Create New Button */}
                <div className="p-4 border-b border-border">
                    <button
                        onClick={handleCreate}
                        className="w-full flex items-center gap-2 px-4 py-3 bg-violet-500 text-white rounded-lg hover:bg-violet-600 transition-all shadow-lg shadow-violet-500/20"
                    >
                        <Plus className="h-4 w-4" />
                        <span className="font-medium">Create New Mind Map</span>
                    </button>
                </div>

                {/* Mind Map List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {mindMapList.map((map) => (
                        <div
                            key={map.id}
                            className={cn(
                                "group relative p-3 rounded-lg border transition-all cursor-pointer",
                                currentMindMapId === map.id
                                    ? "bg-violet-500/10 border-violet-500/50 shadow-sm"
                                    : "bg-card border-border hover:border-violet-500/30 hover:bg-muted/50"
                            )}
                            onClick={() => {
                                if (!editingId) {
                                    setCurrentMindMap(map.id);
                                    onClose();
                                }
                            }}
                        >
                            <div className="flex items-start gap-3">
                                <div className="mt-1">
                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                </div>

                                <div className="flex-1 min-w-0">
                                    {editingId === map.id ? (
                                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                            <input
                                                type="text"
                                                value={editName}
                                                onChange={(e) => setEditName(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') handleRename(map.id);
                                                    if (e.key === 'Escape') setEditingId(null);
                                                }}
                                                className="flex-1 px-2 py-1 text-sm bg-background border border-border rounded focus:outline-none focus:ring-1 focus:ring-violet-500"
                                                autoFocus
                                            />
                                            <button
                                                onClick={() => handleRename(map.id)}
                                                className="p-1 hover:bg-muted rounded"
                                            >
                                                <Check className="h-3 w-3 text-green-500" />
                                            </button>
                                            <button
                                                onClick={() => setEditingId(null)}
                                                className="p-1 hover:bg-muted rounded"
                                            >
                                                <X className="h-3 w-3 text-red-500" />
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <h3 className="text-sm font-medium truncate">{map.name}</h3>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {map.nodes.length} nodes • Updated {new Date(map.updatedAt).toLocaleDateString()}
                                            </p>
                                        </>
                                    )}
                                </div>

                                {/* Action Buttons */}
                                {!editingId && (
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setEditingId(map.id);
                                                setEditName(map.name);
                                            }}
                                            className="p-1.5 hover:bg-muted rounded transition-colors"
                                            title="Rename"
                                        >
                                            <Pencil className="h-3 w-3" />
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDelete(map.id);
                                            }}
                                            className="p-1.5 hover:bg-red-500/10 hover:text-red-500 rounded transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
