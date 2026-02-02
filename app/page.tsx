'use client';

import { useState, useCallback } from 'react';
import AudioUploader from '@/components/AudioUploader';
import AudioRecorder from '@/components/AudioRecorder';
import PresetSelector from '@/components/PresetSelector';
import AudioPlayer from '@/components/AudioPlayer';
import { VoicePreset } from '@/lib/presets';
import { voiceProcessor } from '@/lib/voice-processor';

export default function Home() {
  const [originalAudioBuffer, setOriginalAudioBuffer] = useState<AudioBuffer | null>(null);
  const [originalAudioUrl, setOriginalAudioUrl] = useState<string | null>(null);
  const [processedAudioUrl, setProcessedAudioUrl] = useState<string | null>(null);
  const [processedBlob, setProcessedBlob] = useState<Blob | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<VoicePreset | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileLoaded = useCallback(async (file: File) => {
    try {
      const buffer = await voiceProcessor.loadAudioFile(file);
      setOriginalAudioBuffer(buffer);
      const url = URL.createObjectURL(file);
      setOriginalAudioUrl(url);
      setProcessedAudioUrl(null);
      setProcessedBlob(null);
    } catch (err) {
      console.error('Failed to load audio file:', err);
      alert('音声ファイルの読み込みに失敗しました');
    }
  }, []);

  const handleRecordingComplete = useCallback(async (blob: Blob) => {
    try {
      const buffer = await voiceProcessor.loadAudioBlob(blob);
      setOriginalAudioBuffer(buffer);
      const url = URL.createObjectURL(blob);
      setOriginalAudioUrl(url);
      setProcessedAudioUrl(null);
      setProcessedBlob(null);
    } catch (err) {
      console.error('Failed to load recording:', err);
      alert('録音の読み込みに失敗しました');
    }
  }, []);

  const handlePresetSelect = useCallback((preset: VoicePreset) => {
    setSelectedPreset(preset);
  }, []);

  const handleConvert = useCallback(async () => {
    if (!originalAudioBuffer || !selectedPreset) return;

    setIsProcessing(true);
    try {
      const processedBuffer = await voiceProcessor.processAudio(
        originalAudioBuffer,
        selectedPreset
      );

      const blob = voiceProcessor.audioBufferToWav(processedBuffer);
      setProcessedBlob(blob);

      const url = URL.createObjectURL(blob);
      setProcessedAudioUrl(url);
    } catch (err) {
      console.error('Failed to process audio:', err);
      alert('音声の変換に失敗しました');
    } finally {
      setIsProcessing(false);
    }
  }, [originalAudioBuffer, selectedPreset]);

  const handleDownload = useCallback(() => {
    if (!processedBlob) return;

    const a = document.createElement('a');
    a.href = URL.createObjectURL(processedBlob);
    a.download = `voice-changed-${selectedPreset?.id || 'audio'}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [processedBlob, selectedPreset]);

  const canConvert = originalAudioBuffer && selectedPreset && !isProcessing;

  return (
    <main className="min-h-screen py-6 px-4">
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Header */}
        <header className="text-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 
                         bg-clip-text text-transparent">
            🎙️ ボイスチェンジャー
          </h1>
        </header>

        {/* Audio Input Section */}
        <section className="grid md:grid-cols-2 gap-3">
          <AudioUploader onFileLoaded={handleFileLoaded} isProcessing={isProcessing} />
          <AudioRecorder onRecordingComplete={handleRecordingComplete} isProcessing={isProcessing} />
        </section>

        {/* Preset Selection */}
        <section>
          <PresetSelector
            selectedPreset={selectedPreset}
            onPresetSelect={handlePresetSelect}
            disabled={isProcessing}
          />
        </section>

        {/* Convert Button */}
        <section className="flex justify-center">
          <button
            onClick={handleConvert}
            disabled={!canConvert}
            className={`
              px-6 py-3 rounded-xl font-bold
              transition-all duration-200
              ${canConvert
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-lg'
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
              }
            `}
          >
            {isProcessing ? '⏳ 変換中...' : '✨ 変換する'}
          </button>
        </section>

        {/* Audio Players */}
        <section className="space-y-2">
          <AudioPlayer label="元" audioUrl={originalAudioUrl} />
          <AudioPlayer
            label="変換後"
            audioUrl={processedAudioUrl}
            onDownload={handleDownload}
            showDownload={!!processedAudioUrl}
          />
        </section>

        {/* Footer */}
        <footer className="text-center text-xs text-gray-500">
          すべての処理はブラウザ内で行われます
        </footer>
      </div>
    </main>
  );
}
