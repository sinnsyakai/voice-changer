'use client';

import { useCallback, useState } from 'react';

interface AudioUploaderProps {
    onFileLoaded: (file: File) => void;
    isProcessing: boolean;
}

export default function AudioUploader({ onFileLoaded, isProcessing }: AudioUploaderProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [fileName, setFileName] = useState<string | null>(null);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('audio/')) {
            setFileName(file.name);
            onFileLoaded(file);
        }
    }, [onFileLoaded]);

    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFileName(file.name);
            onFileLoaded(file);
        }
    }, [onFileLoaded]);

    return (
        <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
        relative border-2 border-dashed rounded-xl p-4 text-center
        transition-all duration-200 cursor-pointer
        ${isDragging
                    ? 'border-purple-500 bg-purple-500/10'
                    : 'border-gray-600 hover:border-purple-400'
                }
        ${isProcessing ? 'opacity-50 pointer-events-none' : ''}
      `}
        >
            <input
                type="file"
                accept="audio/*"
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={isProcessing}
            />

            <div className="flex items-center justify-center gap-3">
                <span className="text-2xl">📁</span>
                <div className="text-left">
                    <div className="text-sm font-medium text-gray-200">
                        {fileName || 'ファイルをアップロード'}
                    </div>
                    <div className="text-xs text-gray-500">MP3, WAV, OGG, M4A</div>
                </div>
            </div>
        </div>
    );
}
