'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

interface AudioRecorderProps {
    onRecordingComplete: (blob: Blob) => void;
    isProcessing: boolean;
}

export default function AudioRecorder({ onRecordingComplete, isProcessing }: AudioRecorderProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [hasRecording, setHasRecording] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    const startRecording = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                onRecordingComplete(blob);
                setHasRecording(true);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);
            timerRef.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
        } catch (err) {
            console.error('Failed to start recording:', err);
            alert('マイクへのアクセスが許可されていません');
        }
    }, [onRecordingComplete]);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        }
    }, [isRecording]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className={`
      border-2 border-dashed rounded-xl p-4 text-center transition-all duration-200
      ${isRecording ? 'border-red-500 bg-red-500/10' : 'border-gray-600'}
      ${isProcessing ? 'opacity-50 pointer-events-none' : ''}
    `}>
            <div className="flex items-center justify-center gap-3">
                <span className="text-2xl">{isRecording ? '🔴' : '🎤'}</span>

                {isRecording ? (
                    <div className="flex items-center gap-3">
                        <span className="text-lg font-mono text-red-400">{formatTime(recordingTime)}</span>
                        <button
                            onClick={stopRecording}
                            className="px-3 py-1 bg-red-500 hover:bg-red-600 rounded-full text-sm font-medium"
                        >
                            停止
                        </button>
                    </div>
                ) : (
                    <div className="text-left">
                        <button
                            onClick={startRecording}
                            disabled={isProcessing}
                            className="text-sm font-medium text-gray-200 hover:text-white"
                        >
                            {hasRecording ? '再録音' : 'マイクで録音'}
                        </button>
                        <div className="text-xs text-gray-500">クリックして開始</div>
                    </div>
                )}
            </div>
        </div>
    );
}
