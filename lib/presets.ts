export interface VoicePreset {
    id: string;
    name: string;
    icon: string;
    description: string;
    pitchShift: number; // semitones (-12 to +12)
    tempo: number; // speed multiplier (0.5 to 2.0, 1.0 = unchanged)
    formantShift: number; // ratio (0 = no change, positive = higher formants)
    category: 'child' | 'teen' | 'woman' | 'man';
    effects?: {
        reverb?: number;
        robot?: boolean;
        compressor?: boolean;
    };
}

export const voicePresets: VoicePreset[] = [
    // 子供の声 (2種類)
    {
        id: 'child-1',
        name: '子ども (高め)',
        icon: '👶',
        description: '元気で明るい子供の声',
        pitchShift: 7,
        tempo: 1.05,
        formantShift: 0.4,
        category: 'child',
    },
    {
        id: 'child-2',
        name: '子ども (落ち着き)',
        icon: '🧒',
        description: '少し落ち着いた子供の声',
        pitchShift: 5,
        tempo: 1.0,
        formantShift: 0.3,
        category: 'child',
    },

    // 中学生の声 (2種類)
    {
        id: 'teen-1',
        name: '中学生 (明るい)',
        icon: '👦',
        description: '活発な中学生の声',
        pitchShift: 3,
        tempo: 1.02,
        formantShift: 0.2,
        category: 'teen',
    },
    {
        id: 'teen-2',
        name: '中学生 (クール)',
        icon: '🧑',
        description: 'クールな感じの中学生',
        pitchShift: 2,
        tempo: 0.98,
        formantShift: 0.15,
        category: 'teen',
    },

    // 女性の声 (2種類)
    {
        id: 'woman-1',
        name: '女性 (可愛い)',
        icon: '👩',
        description: '可愛らしい女性の声',
        pitchShift: 4,
        tempo: 1.0,
        formantShift: 0.25,
        category: 'woman',
    },
    {
        id: 'woman-2',
        name: '女性 (大人)',
        icon: '👩‍💼',
        description: '落ち着いた大人の女性',
        pitchShift: 2,
        tempo: 0.97,
        formantShift: 0.15,
        category: 'woman',
    },

    // 男性の声 (2種類)
    {
        id: 'man-1',
        name: '男性 (若い)',
        icon: '👨',
        description: '若々しい男性の声',
        pitchShift: -1,
        tempo: 1.0,
        formantShift: -0.1,
        category: 'man',
    },
    {
        id: 'man-2',
        name: '男性 (重厚)',
        icon: '🧔',
        description: '低く重厚感のある声',
        pitchShift: -4,
        tempo: 0.95,
        formantShift: -0.25,
        category: 'man',
    },
];

export const presetCategories = [
    { id: 'child', name: '子ども', icon: '👶' },
    { id: 'teen', name: '中学生', icon: '👦' },
    { id: 'woman', name: '女性', icon: '👩' },
    { id: 'man', name: '男性', icon: '👨' },
];
