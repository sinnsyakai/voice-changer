'use client';

import { VoicePreset, voicePresets, presetCategories } from '@/lib/presets';

interface PresetSelectorProps {
    selectedPreset: VoicePreset | null;
    onPresetSelect: (preset: VoicePreset) => void;
    disabled: boolean;
}

export default function PresetSelector({
    selectedPreset,
    onPresetSelect,
    disabled
}: PresetSelectorProps) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {presetCategories.map((category) => {
                const categoryPresets = voicePresets.filter(p => p.category === category.id);

                return (
                    <div key={category.id} className="space-y-2">
                        <h3 className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                            <span>{category.icon}</span>
                            {category.name}
                        </h3>
                        <div className="space-y-1.5">
                            {categoryPresets.map((preset) => (
                                <button
                                    key={preset.id}
                                    onClick={() => onPresetSelect(preset)}
                                    disabled={disabled}
                                    className={`
                    w-full px-3 py-2 rounded-lg border transition-all duration-150
                    flex items-center gap-2 text-left
                    ${selectedPreset?.id === preset.id
                                            ? 'border-purple-500 bg-purple-500/20 shadow-md'
                                            : 'border-gray-700 hover:border-gray-500 bg-gray-800/50'
                                        }
                    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                  `}
                                >
                                    <span className="text-lg">{preset.icon}</span>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-medium text-gray-200 truncate">
                                            {preset.name.replace(/^(子ども|中学生|女性|男性)\s*/, '')}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            {preset.pitchShift > 0 ? `+${preset.pitchShift}` : preset.pitchShift}半音
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
