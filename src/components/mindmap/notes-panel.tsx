import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Edit3, Eye } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useMindMapStore } from '@/store/mindmap-store';

interface NotesPanelProps {
    nodeId: string | null;
    onClose: () => void;
}

export function NotesPanel({ nodeId, onClose }: NotesPanelProps) {
    const { getCurrentMindMap, updateNodeData } = useMindMapStore();
    const [notes, setNotes] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    const currentMap = getCurrentMindMap();
    const node = currentMap?.nodes.find(n => n.id === nodeId);

    useEffect(() => {
        if (node) {
            setNotes((node.data as any).notes || '');
            setIsEditing(!(node.data as any).notes); // Auto-edit if empty
        }
    }, [node, nodeId]);

    const handleSave = () => {
        if (nodeId) {
            updateNodeData(nodeId, { notes } as any);
        }
    };

    const handleBlur = () => {
        handleSave();
        setIsEditing(false);
    };

    if (!nodeId || !node) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ x: 400, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 400, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="fixed right-0 top-0 h-full w-full md:w-96 bg-background/95 backdrop-blur-2xl border-l border-border/50 shadow-2xl z-[100] flex flex-col"
            >
                {/* Header */}
                <div className="p-6 border-b border-border/50 bg-background/50">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-lg">Node Notes</h3>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg hover:bg-muted/50 transition-colors"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-1">{node.data.label}</p>

                    {/* Toggle Edit/Preview */}
                    <div className="flex items-center gap-2 mt-4">
                        <button
                            onClick={() => setIsEditing(true)}
                            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isEditing
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted/30 hover:bg-muted/50'
                                }`}
                        >
                            <Edit3 className="h-4 w-4 inline mr-2" />
                            Edit
                        </button>
                        <button
                            onClick={() => {
                                handleSave();
                                setIsEditing(false);
                            }}
                            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${!isEditing
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted/30 hover:bg-muted/50'
                                }`}
                        >
                            <Eye className="h-4 w-4 inline mr-2" />
                            Preview
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {isEditing ? (
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            onBlur={handleBlur}
                            placeholder="Write your notes here... (Markdown supported)&#10;&#10;**Bold**, *italic*, [links](url), lists, etc."
                            className="w-full h-full bg-transparent border border-border/30 rounded-lg p-4 resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 font-mono text-sm leading-relaxed"
                            autoFocus
                        />
                    ) : (
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                            {notes ? (
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {notes}
                                </ReactMarkdown>
                            ) : (
                                <p className="text-muted-foreground italic">No notes yet. Click "Edit" to add notes.</p>
                            )}
                        </div>
                    )}
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
