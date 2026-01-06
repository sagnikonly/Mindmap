
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    Settings,
    Monitor,
    Palette,
    Grid3X3,
    Download,
    Moon,
    Sun,
    LayoutTemplate,
    Spline
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SettingsSlider, SettingsSwitch, SettingsSelect, SettingsColorPicker } from '@/components/ui/settings-controls';

// Types
export interface BackgroundSettings {
    type: 'dots' | 'grid' | 'lines' | 'plain';
    color: string;
    opacity: number;
    gap: number;
}

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    // General
    theme: string;
    setTheme: (theme: string) => void;
    // Editor
    bgSettings: BackgroundSettings;
    onBgSettingsChange: (settings: BackgroundSettings) => void;
    showMiniMap: boolean;
    onShowMiniMapChange: (show: boolean) => void;
    snapToGrid: boolean;
    onSnapToGridChange: (snap: boolean) => void;
    showGrid: boolean;
    onShowGridChange: (show: boolean) => void;
    defaultEdgeType: string;
    onDefaultEdgeTypeChange: (type: string) => void;
    // Export
    onExportPNG: () => void;
    onExportJPG: () => void;
    onExportPDF: () => void;
}

type TabId = 'general' | 'editor' | 'export';

export function SettingsModal({
    isOpen,
    onClose,
    theme,
    setTheme,
    bgSettings,
    onBgSettingsChange,
    showMiniMap,
    onShowMiniMapChange,
    snapToGrid,
    onSnapToGridChange,
    showGrid,
    onShowGridChange,
    defaultEdgeType,
    onDefaultEdgeTypeChange,
    onExportPNG,
    onExportJPG,
    onExportPDF,
}: SettingsModalProps) {
    const [activeTab, setActiveTab] = useState<TabId>('editor');

    const tabs = [
        { id: 'general', label: 'General', icon: <Settings className="w-4 h-4" /> },
        { id: 'editor', label: 'Editor', icon: <Palette className="w-4 h-4" /> },
        { id: 'export', label: 'Export', icon: <Download className="w-4 h-4" /> },
    ] as const;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed inset-0 m-auto w-[calc(100%-2rem)] md:w-full max-w-2xl h-[600px] md:h-[500px] bg-background/95 backdrop-blur-2xl border border-border/50 rounded-2xl shadow-2xl z-[101] overflow-hidden flex flex-col md:flex-row"
                    >
                        {/* Sidebar */}
                        <div className="w-full md:w-48 border-b md:border-b-0 md:border-r border-border/50 bg-muted/30 p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-x-visible">
                            <div className="hidden md:flex items-center gap-2 mb-6 px-2 opacity-70">
                                <LayoutTemplate className="w-5 h-5" />
                                <span className="font-bold text-sm tracking-wide uppercase">Preferences</span>
                            </div>
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all whitespace-nowrap md:whitespace-normal",
                                        activeTab === tab.id
                                            ? "bg-primary text-primary-foreground shadow-sm"
                                            : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    {tab.icon}
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* Content Area */}
                        <div className="flex-1 flex flex-col min-w-0">
                            {/* Header */}
                            <div className="flex items-center justify-between p-6 border-b border-border/50 bg-background/50">
                                <h2 className="text-xl font-bold tracking-tight">
                                    {tabs.find(t => t.id === activeTab)?.label} Settings
                                </h2>
                                <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted/50 transition-colors">
                                    <X className="h-5 w-5 opacity-70" />
                                </button>
                            </div>

                            {/* Scrollable Content */}
                            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">

                                {/* General Tab */}
                                {activeTab === 'general' && (
                                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                                        <section className="space-y-4">
                                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                                <Monitor className="w-4 h-4" /> Appearance
                                            </h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <button
                                                    onClick={() => setTheme('light')}
                                                    className={cn(
                                                        "relative p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 hover:scale-[1.02]",
                                                        theme === 'light'
                                                            ? "border-primary bg-primary/5 shadow-md"
                                                            : "border-border/50 bg-muted/20 hover:border-border"
                                                    )}
                                                >
                                                    <div className="w-full h-24 bg-[#f8fafc] rounded-lg border border-slate-200 shadow-sm flex items-center justify-center overflow-hidden relative">
                                                        <div className="absolute top-0 w-full h-4 bg-white border-b border-slate-100"></div>
                                                        <Sun className="w-8 h-8 text-amber-500" />
                                                    </div>
                                                    <span className="font-medium text-sm">Light Mode</span>
                                                </button>

                                                <button
                                                    onClick={() => setTheme('dark')}
                                                    className={cn(
                                                        "relative p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 hover:scale-[1.02]",
                                                        theme === 'dark'
                                                            ? "border-primary bg-primary/5 shadow-md"
                                                            : "border-border/50 bg-muted/20 hover:border-border"
                                                    )}
                                                >
                                                    <div className="w-full h-24 bg-[#0f172a] rounded-lg border border-slate-800 shadow-sm flex items-center justify-center overflow-hidden relative">
                                                        <div className="absolute top-0 w-full h-4 bg-[#1e293b] border-b border-slate-800"></div>
                                                        <Moon className="w-8 h-8 text-indigo-400" />
                                                    </div>
                                                    <span className="font-medium text-sm">Dark Mode</span>
                                                </button>
                                            </div>
                                        </section>
                                    </div>
                                )}

                                {/* Editor Tab */}
                                {activeTab === 'editor' && (
                                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                                        {/* Background Section */}
                                        <section className="space-y-4">
                                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                                <Grid3X3 className="w-4 h-4" /> Canvas Background
                                            </h3>

                                            <SettingsSelect
                                                label="Pattern Style"
                                                options={[
                                                    { label: 'Dots', value: 'dots' },
                                                    { label: 'Grid', value: 'grid' },
                                                    { label: 'Lines', value: 'lines' },
                                                    { label: 'Plain', value: 'plain' },
                                                ]}
                                                value={bgSettings.type}
                                                onChange={(val) => onBgSettingsChange({ ...bgSettings, type: val as any })}
                                            />

                                            <SettingsColorPicker
                                                label="Pattern Color"
                                                color={bgSettings.color}
                                                onChange={(color) => onBgSettingsChange({ ...bgSettings, color })}
                                            />

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <SettingsSlider
                                                    label="Pattern Opacity"
                                                    value={bgSettings.opacity}
                                                    min={0}
                                                    max={100}
                                                    formatValue={(v) => `${v}%`}
                                                    onChange={(e) => onBgSettingsChange({ ...bgSettings, opacity: parseInt(e.target.value) })}
                                                />
                                                <SettingsSlider
                                                    label="Grid/Dot Gap"
                                                    value={bgSettings.gap || 20}
                                                    min={10}
                                                    max={50}
                                                    formatValue={(v) => `${v}px`}
                                                    onChange={(e) => onBgSettingsChange({ ...bgSettings, gap: parseInt(e.target.value) })}
                                                />
                                            </div>
                                        </section>

                                        <div className="h-px bg-border/50" />

                                        {/* View Options */}
                                        <section className="space-y-4">
                                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                                <Monitor className="w-4 h-4" /> View Options
                                            </h3>

                                            <div className="space-y-3">
                                                <SettingsSwitch
                                                    label="Mini Map"
                                                    description="Show a navigation overview in the bottom corner"
                                                    checked={showMiniMap}
                                                    onCheckedChange={onShowMiniMapChange}
                                                />
                                                <SettingsSwitch
                                                    label="Snap to Grid"
                                                    description="Align nodes automatically when dragging"
                                                    checked={snapToGrid}
                                                    onCheckedChange={onSnapToGridChange}
                                                />
                                                <SettingsSwitch
                                                    label="Show Grid Lines"
                                                    description="Toggle visibility of the background grid"
                                                    checked={showGrid}
                                                    onCheckedChange={onShowGridChange}
                                                />
                                            </div>
                                        </section>

                                        <div className="h-px bg-border/50" />

                                        {/* Connections */}
                                        <section className="space-y-4">
                                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                                <Spline className="w-4 h-4" /> Connections
                                            </h3>

                                            <SettingsSelect
                                                label="Default Edge Style"
                                                description="Choose how new connections look by default"
                                                options={[
                                                    { label: 'Bezier Curve', value: 'default' },
                                                    { label: 'Straight Line', value: 'straight' },
                                                    { label: 'Step (Right Angle)', value: 'step' },
                                                    { label: 'Smooth Step', value: 'smoothstep' },
                                                ]}
                                                value={defaultEdgeType}
                                                onChange={onDefaultEdgeTypeChange}
                                            />
                                        </section>
                                    </div>
                                )}

                                {/* Export Tab */}
                                {activeTab === 'export' && (
                                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                        <section className="space-y-4">
                                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                                <Download className="w-4 h-4" /> Quick Export
                                            </h3>
                                            <p className="text-sm text-muted-foreground">
                                                Download your mind map in various formats. For best results, ensure your map content is centered.
                                            </p>

                                            <div className="grid gap-3">
                                                <button
                                                    onClick={onExportPNG}
                                                    className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-muted/20 hover:bg-muted/40 transition-colors group"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                                                            <span className="font-bold text-xs">PNG</span>
                                                        </div>
                                                        <div className="text-left">
                                                            <span className="block font-medium">Export as Image (PNG)</span>
                                                            <span className="block text-xs text-muted-foreground">Best for sharing online. Transparent background supported.</span>
                                                        </div>
                                                    </div>
                                                    <Download className="w-5 h-5 opacity-50 group-hover:opacity-100 transition-opacity" />
                                                </button>

                                                <button
                                                    onClick={onExportJPG}
                                                    className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-muted/20 hover:bg-muted/40 transition-colors group"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center">
                                                            <span className="font-bold text-xs">JPG</span>
                                                        </div>
                                                        <div className="text-left">
                                                            <span className="block font-medium">Export as Image (JPG)</span>
                                                            <span className="block text-xs text-muted-foreground">Smaller file size. White background.</span>
                                                        </div>
                                                    </div>
                                                    <Download className="w-5 h-5 opacity-50 group-hover:opacity-100 transition-opacity" />
                                                </button>

                                                <button
                                                    onClick={onExportPDF}
                                                    className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-muted/20 hover:bg-muted/40 transition-colors group"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-10 w-10 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center">
                                                            <span className="font-bold text-xs">PDF</span>
                                                        </div>
                                                        <div className="text-left">
                                                            <span className="block font-medium">Export as PDF</span>
                                                            <span className="block text-xs text-muted-foreground">Best for printing and documents.</span>
                                                        </div>
                                                    </div>
                                                    <Download className="w-5 h-5 opacity-50 group-hover:opacity-100 transition-opacity" />
                                                </button>
                                            </div>
                                        </section>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
