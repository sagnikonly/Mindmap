'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Clock, Trash2, Edit2, ArrowRight } from 'lucide-react'
import { useMindMapStore } from '@/store/mindmap-store'
import { formatDistanceToNow } from 'date-fns'

interface DashboardProps {
    onCreateNew: () => void;
    onOpenMap: (id: string) => void;
}

export function Dashboard({ onCreateNew, onOpenMap }: DashboardProps) {
    const { mindMaps, deleteMindMap, renameMindMap } = useMindMapStore();
    const sortedMaps = Object.values(mindMaps).sort((a, b) => b.updatedAt - a.updatedAt);

    // Local state for renaming
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');

    const handleStartRename = (id: string, currentName: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingId(id);
        setEditName(currentName);
    };

    const handleFinishRename = (id: string) => {
        if (editName.trim()) {
            renameMindMap(id, editName.trim());
        }
        setEditingId(null);
    };

    return (
        <div className="min-h-screen w-full relative overflow-y-auto overflow-x-hidden bg-transparent p-8 md:p-12 lg:p-16">
            {/* Background Pattern - Consistent with Editor */}
            <div
                className="fixed inset-0 pointer-events-none -z-10"
                style={{
                    backgroundImage: 'radial-gradient(circle, hsl(var(--foreground) / 0.15) 1.5px, transparent 1.5px)',
                    backgroundSize: '24px 24px',
                }}
            />

            <div className="max-w-7xl mx-auto space-y-12">
                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="space-y-4"
                >
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground/90 leading-tight">
                        Designed for <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">Thought Process</span>
                    </h1>
                    <p className="text-xl text-muted-foreground/80 max-w-2xl font-light">
                        Create, visualize, and organize your ideas with fluid, organic mind maps.
                    </p>
                </motion.div>

                {/* Actions Grid */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                    {/* Create New Card */}
                    <button
                        onClick={onCreateNew}
                        className="group relative h-64 rounded-3xl border border-dashed border-border/50 bg-background/30 hover:bg-background/50 backdrop-blur-sm transition-all duration-300 flex flex-col items-center justify-center gap-4 text-muted-foreground hover:text-foreground hover:border-violet-500/50 hover:shadow-2xl hover:shadow-violet-500/10 hover:-translate-y-1"
                    >
                        <div className="h-16 w-16 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-violet-500/30 group-hover:scale-110 transition-transform duration-300">
                            <Plus className="h-8 w-8" />
                        </div>
                        <span className="font-semibold text-lg tracking-tight">Create New Map</span>
                    </button>

                    {/* Existing Maps List */}
                    {sortedMaps.map((map, index) => (
                        <motion.div
                            key={map.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3, delay: 0.1 * index }}
                            onClick={() => onOpenMap(map.id)}
                            className="group relative h-64 rounded-3xl border border-border/40 bg-background/40 hover:bg-background/60 backdrop-blur-md p-6 flex flex-col justify-between transition-all duration-300 hover:border-violet-500/30 hover:shadow-xl hover:-translate-y-1 cursor-pointer"
                        >
                            {/* Card Content */}
                            <div className="space-y-4">
                                <div className="flex items-start justify-between">
                                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500/10 to-violet-500/10 flex items-center justify-center text-violet-500">
                                        <ArrowRight className="h-5 w-5 -rotate-45 group-hover:rotate-0 transition-transform duration-300" />
                                    </div>

                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={(e) => handleStartRename(map.id, map.name, e)}
                                            className="p-2 hover:bg-muted/50 rounded-lg text-muted-foreground hover:text-foreground transition-colors"
                                        >
                                            <Edit2 className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                deleteMindMap(map.id);
                                            }}
                                            className="p-2 hover:bg-red-500/10 rounded-lg text-muted-foreground hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                {editingId === map.id ? (
                                    <input
                                        autoFocus
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        onClick={(e) => e.stopPropagation()}
                                        onBlur={() => handleFinishRename(map.id)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleFinishRename(map.id)}
                                        className="w-full bg-transparent border-b border-violet-500 text-xl font-bold focus:outline-none p-0"
                                    />
                                ) : (
                                    <h3 className="text-xl font-bold tracking-tight text-foreground/90 line-clamp-2 leading-tight">
                                        {map.name}
                                    </h3>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground/70">
                                <div className="flex items-center gap-1.5 bg-muted/30 px-2.5 py-1 rounded-full">
                                    <Clock className="h-3 w-3" />
                                    <span>Updated {formatDistanceToNow(map.updatedAt)} ago</span>
                                </div>
                                <div className="flex items-center gap-1.5 bg-muted/30 px-2.5 py-1 rounded-full">
                                    <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                                    <span>{map.nodes.length} Items</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </div>
    );
}
