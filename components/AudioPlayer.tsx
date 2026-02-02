'use client';

import { useRef, useState, useEffect } from 'react';

interface AudioPlayerProps {
    label: string;
    audioUrl: string | null;
    onDownload?: () => void;
    showDownload?: boolean;
}

export default function AudioPlayer({
    label,
    audioUrl,
    onDownload,
    showDownload = false
}: AudioPlayerProps) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        setIsPlaying(false);
        setCurrentTime(0);
        setDuration(0);
    }, [audioUrl]);

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const formatTime = (time: number) => {
        if (isNaN(time)) return '0:00';
        const mins = Math.floor(time / 60);
        const secs = Math.floor(time % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (!audioUrl) {
        return (
            <div className="flex items-center gap-3 p-3 bg-gray-800/30 rounded-lg opacity-50">
                <span className="text-xs font-medium text-gray-400 w-12">{label}</span>
                <span className="text-xs text-gray-500">音声なし</span>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg">
            <audio
                ref={audioRef}
                src={audioUrl}
                onTimeUpdate={() => audioRef.current && setCurrentTime(audioRef.current.currentTime)}
                onLoadedMetadata={() => audioRef.current && setDuration(audioRef.current.duration)}
                onEnded={() => { setIsPlaying(false); setCurrentTime(0); }}
            />

            <span className="text-xs font-medium text-gray-400 w-12">{label}</span>

            <button
                onClick={togglePlay}
                className="w-8 h-8 flex items-center justify-center bg-purple-500 
                   hover:bg-purple-600 rounded-full transition-colors text-sm"
            >
                {isPlaying ? '⏸️' : '▶️'}
            </button>

            <div className="flex-1 flex items-center gap-2">
                <input
                    type="range"
                    min={0}
                    max={duration || 0}
                    value={currentTime}
                    onChange={(e) => {
                        const time = parseFloat(e.target.value);
                        if (audioRef.current) {
                            audioRef.current.currentTime = time;
                            setCurrentTime(time);
                        }
                    }}
                    className="flex-1 h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none
                     [&::-webkit-slider-thumb]:w-3
                     [&::-webkit-slider-thumb]:h-3
                     [&::-webkit-slider-thumb]:rounded-full
                     [&::-webkit-slider-thumb]:bg-purple-500"
                />
                <span className="text-xs text-gray-400 font-mono w-10">
                    {formatTime(currentTime)}
                </span>
            </div>

            {showDownload && onDownload && (
                <button
                    onClick={onDownload}
                    className="px-3 py-1.5 bg-green-500 hover:bg-green-600 rounded-lg 
                     text-xs font-medium transition-colors"
                >
                    💾 保存
                </button>
            )}
        </div>
    );
}
