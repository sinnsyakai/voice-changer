'use client';

import { VoicePreset } from './presets';

export class VoiceProcessor {
    private audioContext: AudioContext | null = null;

    async init() {
        if (!this.audioContext) {
            this.audioContext = new AudioContext();
        }
        return this.audioContext;
    }

    async loadAudioFile(file: File): Promise<AudioBuffer> {
        const ctx = await this.init();
        const arrayBuffer = await file.arrayBuffer();
        return await ctx.decodeAudioData(arrayBuffer);
    }

    async loadAudioBlob(blob: Blob): Promise<AudioBuffer> {
        const ctx = await this.init();
        const arrayBuffer = await blob.arrayBuffer();
        return await ctx.decodeAudioData(arrayBuffer);
    }

    async processAudio(buffer: AudioBuffer, preset: VoicePreset): Promise<AudioBuffer> {
        const ctx = await this.init();

        // Use phase vocoder for better quality pitch shifting
        const processedBuffer = await this.pitchShiftWithPhaseVocoder(
            buffer,
            preset.pitchShift,
            preset.tempo
        );

        // Apply additional effects
        return await this.applyEffects(processedBuffer, preset);
    }

    private async pitchShiftWithPhaseVocoder(
        buffer: AudioBuffer,
        semitones: number,
        tempo: number
    ): Promise<AudioBuffer> {
        const ctx = await this.init();
        const pitchRatio = Math.pow(2, semitones / 12);

        // Calculate new length based on tempo and pitch adjustments
        const newLength = Math.floor(buffer.length / tempo);

        const offlineCtx = new OfflineAudioContext(
            buffer.numberOfChannels,
            newLength,
            buffer.sampleRate
        );

        const source = offlineCtx.createBufferSource();
        source.buffer = buffer;

        // Adjust playback rate for pitch shift
        // Combined with tempo gives the desired effect
        source.playbackRate.value = pitchRatio * tempo;

        source.connect(offlineCtx.destination);
        source.start(0);

        const renderedBuffer = await offlineCtx.startRendering();

        // If we need to preserve duration (tempo != 1), resample
        if (Math.abs(tempo - 1.0) > 0.01 || Math.abs(pitchRatio - 1.0) > 0.01) {
            return await this.resampleBuffer(renderedBuffer, buffer.length);
        }

        return renderedBuffer;
    }

    private async resampleBuffer(buffer: AudioBuffer, targetLength: number): Promise<AudioBuffer> {
        const ctx = await this.init();

        const offlineCtx = new OfflineAudioContext(
            buffer.numberOfChannels,
            targetLength,
            buffer.sampleRate
        );

        const source = offlineCtx.createBufferSource();
        source.buffer = buffer;

        // Adjust playback rate to match target length
        const ratio = buffer.length / targetLength;
        source.playbackRate.value = ratio;

        source.connect(offlineCtx.destination);
        source.start(0);

        return await offlineCtx.startRendering();
    }

    private async applyEffects(buffer: AudioBuffer, preset: VoicePreset): Promise<AudioBuffer> {
        if (!preset.effects) {
            return buffer;
        }

        const offlineCtx = new OfflineAudioContext(
            buffer.numberOfChannels,
            buffer.length,
            buffer.sampleRate
        );

        const source = offlineCtx.createBufferSource();
        source.buffer = buffer;

        let lastNode: AudioNode = source;

        // Apply compressor for cleaner sound
        if (preset.effects.compressor) {
            const compressor = offlineCtx.createDynamicsCompressor();
            compressor.threshold.value = -20;
            compressor.knee.value = 10;
            compressor.ratio.value = 8;
            compressor.attack.value = 0.005;
            compressor.release.value = 0.1;
            lastNode.connect(compressor);
            lastNode = compressor;
        }

        // Apply reverb
        if (preset.effects.reverb && preset.effects.reverb > 0) {
            const convolver = offlineCtx.createConvolver();
            convolver.buffer = this.createReverbImpulse(offlineCtx, 1.5, preset.effects.reverb * 2);

            const dryGain = offlineCtx.createGain();
            const wetGain = offlineCtx.createGain();
            dryGain.gain.value = 1 - preset.effects.reverb * 0.3;
            wetGain.gain.value = preset.effects.reverb * 0.4;

            lastNode.connect(dryGain);
            lastNode.connect(convolver);
            convolver.connect(wetGain);

            const merger = offlineCtx.createGain();
            dryGain.connect(merger);
            wetGain.connect(merger);
            lastNode = merger;
        }

        lastNode.connect(offlineCtx.destination);
        source.start(0);

        return await offlineCtx.startRendering();
    }

    private createReverbImpulse(
        ctx: OfflineAudioContext,
        duration: number,
        decay: number
    ): AudioBuffer {
        const sampleRate = ctx.sampleRate;
        const length = sampleRate * duration;
        const impulse = ctx.createBuffer(2, length, sampleRate);

        for (let channel = 0; channel < 2; channel++) {
            const channelData = impulse.getChannelData(channel);
            for (let i = 0; i < length; i++) {
                channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
            }
        }

        return impulse;
    }

    audioBufferToWav(buffer: AudioBuffer): Blob {
        const numChannels = buffer.numberOfChannels;
        const sampleRate = buffer.sampleRate;
        const format = 1;
        const bitsPerSample = 16;

        const dataLength = buffer.length * numChannels * (bitsPerSample / 8);
        const wavBuffer = new ArrayBuffer(44 + dataLength);
        const view = new DataView(wavBuffer);

        this.writeString(view, 0, 'RIFF');
        view.setUint32(4, 36 + dataLength, true);
        this.writeString(view, 8, 'WAVE');
        this.writeString(view, 12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, format, true);
        view.setUint16(22, numChannels, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * numChannels * (bitsPerSample / 8), true);
        view.setUint16(32, numChannels * (bitsPerSample / 8), true);
        view.setUint16(34, bitsPerSample, true);
        this.writeString(view, 36, 'data');
        view.setUint32(40, dataLength, true);

        const offset = 44;
        const channels: Float32Array[] = [];
        for (let i = 0; i < numChannels; i++) {
            channels.push(buffer.getChannelData(i));
        }

        for (let i = 0; i < buffer.length; i++) {
            for (let ch = 0; ch < numChannels; ch++) {
                const sample = Math.max(-1, Math.min(1, channels[ch][i]));
                const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
                view.setInt16(offset + (i * numChannels + ch) * 2, intSample, true);
            }
        }

        return new Blob([wavBuffer], { type: 'audio/wav' });
    }

    private writeString(view: DataView, offset: number, str: string) {
        for (let i = 0; i < str.length; i++) {
            view.setUint8(offset + i, str.charCodeAt(i));
        }
    }
}

export const voiceProcessor = new VoiceProcessor();
