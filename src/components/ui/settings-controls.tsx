
import React from 'react';
import { cn } from '@/lib/utils';
import { HexColorPicker } from 'react-colorful';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';

// --- Types ---
interface SettingsControlProps {
    label?: string;
    description?: string;
    className?: string;
}

// --- Slider ---
interface SliderProps extends SettingsControlProps, React.InputHTMLAttributes<HTMLInputElement> {
    value: number;
    min: number;
    max: number;
    formatValue?: (val: number) => string;
}

export function SettingsSlider({
    label,
    description,
    value,
    min,
    max,
    formatValue = (v) => v.toString(),
    className,
    ...props
}: SliderProps) {
    const percentage = ((value - min) / (max - min)) * 100;

    return (
        <div className={cn("space-y-3", className)}>
            <div className="flex items-center justify-between">
                <div>
                    {label && <label className="text-sm font-medium text-foreground/90">{label}</label>}
                    {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
                </div>
                <span className="text-sm font-mono text-muted-foreground bg-muted/30 px-2 py-0.5 rounded">
                    {formatValue(value)}
                </span>
            </div>
            <div className="relative h-6 flex items-center group">
                <div className="absolute w-full h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                        className="h-full bg-primary/80 group-hover:bg-primary transition-colors"
                        style={{ width: `${percentage}%` }}
                    />
                </div>
                <input
                    type="range"
                    min={min}
                    max={max}
                    value={value}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                    {...props}
                />
                <div
                    className="absolute h-4 w-4 bg-background border-2 border-primary rounded-full shadow-md pointer-events-none transition-transform group-hover:scale-110"
                    style={{ left: `calc(${percentage}% - 8px)` }}
                />
            </div>
        </div>
    );
}

// --- Switch ---
interface SwitchProps extends SettingsControlProps {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
}

export function SettingsSwitch({
    label,
    description,
    checked,
    onCheckedChange,
    className
}: SwitchProps) {
    return (
        <div className={cn("flex items-center justify-between", className)}>
            <div>
                {label && <label className="text-sm font-medium text-foreground/90 block">{label}</label>}
                {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => onCheckedChange(!checked)}
                className={cn(
                    "relative h-7 w-12 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                    checked ? "bg-primary" : "bg-muted hover:bg-muted/80"
                )}
            >
                <span
                    className={cn(
                        "block h-5 w-5 rounded-full bg-background shadow-lg transition-transform duration-300 border border-border/10",
                        checked ? "translate-x-6" : "translate-x-1"
                    )}
                />
            </button>
        </div>
    );
}

// --- Select ---
interface SelectOption<T> {
    label: string;
    value: T;
    icon?: React.ReactNode;
}

interface SelectProps<T> extends SettingsControlProps {
    value: T;
    options: SelectOption<T>[];
    onChange: (value: T) => void;
}

export function SettingsSelect<T extends string | number>({
    label,
    description,
    value,
    options,
    onChange,
    className
}: SelectProps<T>) {
    const [isOpen, setIsOpen] = React.useState(false);
    const containerRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedOption = options.find(opt => opt.value === value);

    return (
        <div className={cn("space-y-2", className)} ref={containerRef}>
            {label && (
                <div>
                    <label className="text-sm font-medium text-foreground/90">{label}</label>
                    {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
                </div>
            )}
            <div className="relative">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full flex items-center justify-between px-3 py-2 bg-muted/30 border border-border/50 rounded-lg hover:bg-muted/50 hover:border-border transition-all text-sm group"
                >
                    <div className="flex items-center gap-2">
                        {selectedOption?.icon}
                        <span>{selectedOption?.label}</span>
                    </div>
                    <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform duration-200", isOpen && "rotate-180")} />
                </button>

                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: -10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                            transition={{ duration: 0.15 }}
                            className="absolute top-[calc(100%+4px)] left-0 right-0 py-1 bg-background/95 backdrop-blur-xl border border-border/50 rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto"
                        >
                            {options.map((option) => (
                                <button
                                    key={String(option.value)}
                                    onClick={() => {
                                        onChange(option.value);
                                        setIsOpen(false);
                                    }}
                                    className={cn(
                                        "w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors",
                                        value === option.value
                                            ? "bg-primary/10 text-primary font-medium"
                                            : "hover:bg-muted/50 text-foreground"
                                    )}
                                >
                                    <div className="flex-1 text-left flex items-center gap-2">
                                        {option.icon}
                                        {option.label}
                                    </div>
                                    {value === option.value && <Check className="h-3.5 w-3.5" />}
                                </button>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

// --- Color Picker ---
interface ColorPickerProps extends SettingsControlProps {
    color: string;
    onChange: (color: string) => void;
    presetColors?: string[];
}

export function SettingsColorPicker({
    label,
    description,
    color,
    onChange,
    presetColors = [
        '#94a3b8', '#ef4444', '#f97316', '#f59e0b', '#10b981',
        '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899'
    ],
    className
}: ColorPickerProps) {
    const [isOpen, setIsOpen] = React.useState(false);
    const containerRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className={cn("space-y-3", className)} ref={containerRef}>
            <div className="flex items-center justify-between">
                <div>
                    {label && <label className="text-sm font-medium text-foreground/90">{label}</label>}
                    {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
                </div>
                <div className="flex items-start gap-2">
                    <div className="relative">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="h-8 w-16 rounded-md border border-border shadow-sm flex items-center justify-center gap-2 hover:scale-105 transition-transform overflow-hidden"
                            style={{ backgroundColor: color }}
                        >
                            {/* Checkerboard pattern for transparency visualization if needed, though mostly solid colors here */}
                        </button>
                        <AnimatePresence>
                            {isOpen && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9, y: 10 }}
                                    className="absolute top-[calc(100%+8px)] right-0 p-3 bg-background/95 backdrop-blur-2xl border border-border/50 rounded-xl shadow-2xl z-50 w-[200px]"
                                >
                                    <HexColorPicker color={color} onChange={onChange} style={{ width: '100%', height: '150px' }} />

                                    <div className="mt-3 flex items-center gap-2">
                                        <div className="flex-1 h-8 rounded-md border border-border flex items-center px-2 bg-muted/20">
                                            <span className="text-xs text-muted-foreground mr-1">#</span>
                                            <input
                                                type="text"
                                                value={color.replace('#', '')}
                                                onChange={(e) => onChange(`#${e.target.value}`)}
                                                className="w-full bg-transparent border-none outline-none text-xs font-mono uppercase"
                                                maxLength={6}
                                            />
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Presets */}
            <div className="flex flex-wrap gap-1.5">
                {presetColors.map((preset) => (
                    <button
                        key={preset}
                        onClick={() => onChange(preset)}
                        className={cn(
                            "h-6 w-6 rounded-full border border-border hover:scale-110 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                            color === preset && "ring-2 ring-primary ring-offset-2 scale-110"
                        )}
                        style={{ backgroundColor: preset }}
                        aria-label={`Select color ${preset}`}
                    />
                ))}
            </div>
        </div>
    );
}
