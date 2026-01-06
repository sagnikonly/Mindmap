import { useState, useCallback, useMemo } from 'react';
import { Search, X, Replace } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Node } from '@xyflow/react';

interface SearchBarProps {
    nodes: Node[];
    onNodeSelect: (nodeId: string) => void;
    onReplace: (findText: string, replaceText: string, replaceAll: boolean) => void;
    onClose: () => void;
}

export function SearchBar({ nodes, onNodeSelect, onReplace, onClose }: SearchBarProps) {
    const [query, setQuery] = useState('');
    const [replaceText, setReplaceText] = useState('');
    const [showReplace, setShowReplace] = useState(false);

    // Fuzzy search implementation
    const searchResults = useMemo(() => {
        if (!query.trim()) return [];

        const lowerQuery = query.toLowerCase();
        return nodes
            .filter((node) => {
                const label = ((node.data as any)?.label || '').toLowerCase();
                return label.includes(lowerQuery);
            })
            .slice(0, 5); // Limit to 5 results
    }, [query, nodes]);

    const handleSelect = useCallback((nodeId: string) => {
        onNodeSelect(nodeId);
        setQuery('');
        onClose();
    }, [onNodeSelect, onClose]);

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4"
        >
            <div className="bg-background/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl overflow-hidden">
                {/* Search Input */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50">
                    <Search className="h-5 w-5 text-foreground/50" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search nodes..."
                        className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-foreground/40"
                        autoFocus
                    />
                    <button
                        onClick={onClose}
                        className="p-1 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                        <X className="h-4 w-4 text-foreground/50" />
                    </button>
                </div>

                {/* Replace Input (Toggle) */}
                <div className="px-4 py-2 border-b border-border/50 flex items-center gap-2">
                    <button
                        onClick={() => setShowReplace(!showReplace)}
                        className={`p-1.5 rounded-lg transition-colors ${showReplace ? 'bg-primary text-primary-foreground' : 'hover:bg-muted/50'}`}
                        title="Toggle Replace"
                    >
                        <Replace className="h-4 w-4" />
                    </button>
                    {showReplace && (
                        <>
                            <input
                                type="text"
                                value={replaceText}
                                onChange={(e) => setReplaceText(e.target.value)}
                                placeholder="Replace with..."
                                className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-foreground/40 text-sm"
                            />
                            <button
                                onClick={() => onReplace(query, replaceText, false)}
                                disabled={!query || !replaceText}
                                className="px-3 py-1 text-xs bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                Replace
                            </button>
                            <button
                                onClick={() => onReplace(query, replaceText, true)}
                                disabled={!query || !replaceText}
                                className="px-3 py-1 text-xs bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                All
                            </button>
                        </>
                    )}
                </div>

                {/* Results */}
                <AnimatePresence>
                    {searchResults.length > 0 && (
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: 'auto' }}
                            exit={{ height: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="max-h-64 overflow-y-auto">
                                {searchResults.map((node, index) => (
                                    <motion.button
                                        key={node.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        onClick={() => handleSelect(node.id)}
                                        className="w-full px-4 py-3 text-left hover:bg-muted/50 transition-colors flex items-center gap-3 group"
                                    >
                                        <div
                                            className="w-3 h-3 rounded-full flex-shrink-0"
                                            style={{ backgroundColor: (node.data as any)?.style?.color || '#6366F1' }}
                                        />
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium text-foreground truncate">
                                                {(node.data as any)?.label || 'Untitled'}
                                            </div>
                                            <div className="text-xs text-foreground/50">
                                                {(node.data as any)?.isRoot ? 'Root node' : 'Child node'}
                                            </div>
                                        </div>
                                        <div className="text-xs text-foreground/30 opacity-0 group-hover:opacity-100 transition-opacity">
                                            Jump →
                                        </div>
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* No Results */}
                {query.trim() && searchResults.length === 0 && (
                    <div className="px-4 py-8 text-center text-foreground/40 text-sm">
                        No nodes found
                    </div>
                )}

                {/* Hint */}
                {!query.trim() && (
                    <div className="px-4 py-3 text-xs text-foreground/40 text-center border-t border-border/50">
                        Press <kbd className="px-1.5 py-0.5 bg-muted/50 rounded text-foreground/60">Esc</kbd> to close
                    </div>
                )}
            </div>
        </motion.div>
    );
}
