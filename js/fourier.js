/**
 * Fourier Analysis Module
 * Core mathematical functions for Fourier analysis
 */

const FourierAnalyzer = {
    // Configuration
    config: {
        sampleRate: 100,      // Samples per second
        maxFreq: 50,          // Maximum frequency to analyze (Hz)
        basicFreq: 10         // Basic mode frequency range (Hz)
    },

    /**
     * Generate a composite waveform from frequency components
     * @param {Array} components - Array of {freq, amplitude, phase} objects
     * @param {number} duration - Duration in seconds
     * @returns {Object} {time: [], signal: []}
     */
    generateWaveform(components, duration = 1) {
        const numSamples = this.config.sampleRate * duration;
        const time = [];
        const signal = [];

        for (let i = 0; i < numSamples; i++) {
            const t = i / this.config.sampleRate;
            time.push(t);

            let value = 0;
            for (const comp of components) {
                if (comp.amplitude !== 0) {
                    // y = A * sin(2πft + φ)
                    value += comp.amplitude * Math.sin(2 * Math.PI * comp.freq * t + comp.phase);
                }
            }
            signal.push(value);
        }

        return { time, signal };
    },

    /**
     * Perform Fourier analysis on a signal
     * @param {Array} signal - Input signal array
     * @returns {Object} Analysis results
     */
    analyze(signal) {
        const N = signal.length;
        const sampleRate = this.config.sampleRate;
        const maxFreq = this.config.maxFreq;

        const sinCoeffs = [];
        const cosCoeffs = [];
        const amplitudes = [];
        const powerSpectrum = [];
        const phasesRad = [];
        const phasesDeg = [];

        // Calculate DC component (average value)
        let sum = 0;
        for (let i = 0; i < N; i++) {
            sum += signal[i];
        }
        const dcComponent = sum / N;

        // Analyze each frequency from 1 to maxFreq Hz
        for (let freq = 1; freq <= maxFreq; freq++) {
            let sinSum = 0;
            let cosSum = 0;

            for (let i = 0; i < N; i++) {
                const t = i / sampleRate;
                const angle = 2 * Math.PI * freq * t;
                sinSum += signal[i] * Math.sin(angle);
                cosSum += signal[i] * Math.cos(angle);
            }

            // Fourier coefficients (normalized)
            const bn = (2 / N) * sinSum;  // Sin coefficient
            const an = (2 / N) * cosSum;  // Cos coefficient

            sinCoeffs.push(bn);
            cosCoeffs.push(an);

            // Amplitude: sqrt(an² + bn²)
            const amplitude = Math.sqrt(an * an + bn * bn);
            amplitudes.push(amplitude);

            // Power spectrum: amplitude²
            powerSpectrum.push(amplitude * amplitude);

            // Phase: atan2(bn, an)
            const phaseRad = Math.atan2(bn, an);
            phasesRad.push(phaseRad);
            phasesDeg.push(phaseRad * (180 / Math.PI));
        }

        return {
            frequencies: Array.from({ length: maxFreq }, (_, i) => i + 1),
            dcComponent,
            sinCoeffs,
            cosCoeffs,
            amplitudes,
            powerSpectrum,
            phasesRad,
            phasesDeg
        };
    },

    /**
     * Reconstruct a signal from Fourier coefficients
     * @param {Object} analysisResult - Result from analyze()
     * @param {number} maxReconstructFreq - Max frequency to use for reconstruction
     * @returns {Object} {time: [], signal: []}
     */
    reconstruct(analysisResult, maxReconstructFreq = null) {
        const maxFreq = maxReconstructFreq || this.config.maxFreq;
        const numSamples = this.config.sampleRate;
        const time = [];
        const signal = [];

        for (let i = 0; i < numSamples; i++) {
            const t = i / this.config.sampleRate;
            time.push(t);

            // Start with DC component
            let value = analysisResult.dcComponent || 0;

            for (let freqIdx = 0; freqIdx < Math.min(maxFreq, analysisResult.frequencies.length); freqIdx++) {
                const freq = analysisResult.frequencies[freqIdx];
                const an = analysisResult.cosCoeffs[freqIdx];
                const bn = analysisResult.sinCoeffs[freqIdx];

                // Reconstruct: an*cos(2πft) + bn*sin(2πft)
                const angle = 2 * Math.PI * freq * t;
                value += an * Math.cos(angle) + bn * Math.sin(angle);
            }
            signal.push(value);
        }

        return { time, signal };
    },


    /**
     * Calculate reconstruction error (RMSE)
     * @param {Array} original - Original signal
     * @param {Array} reconstructed - Reconstructed signal
     * @returns {number} Root mean square error
     */
    calculateError(original, reconstructed) {
        if (original.length !== reconstructed.length) {
            throw new Error('Signal lengths must match');
        }

        let sumSquaredError = 0;
        for (let i = 0; i < original.length; i++) {
            const error = original[i] - reconstructed[i];
            sumSquaredError += error * error;
        }

        return Math.sqrt(sumSquaredError / original.length);
    },

    /**
     * Get subset of results for basic mode (1-10Hz)
     * @param {Object} analysisResult - Full analysis result
     * @returns {Object} Subset for basic mode
     */
    getBasicResults(analysisResult) {
        const basicFreq = this.config.basicFreq;
        return {
            frequencies: analysisResult.frequencies.slice(0, basicFreq),
            sinCoeffs: analysisResult.sinCoeffs.slice(0, basicFreq),
            cosCoeffs: analysisResult.cosCoeffs.slice(0, basicFreq),
            amplitudes: analysisResult.amplitudes.slice(0, basicFreq),
            powerSpectrum: analysisResult.powerSpectrum.slice(0, basicFreq),
            phasesRad: analysisResult.phasesRad.slice(0, basicFreq),
            phasesDeg: analysisResult.phasesDeg.slice(0, basicFreq)
        };
    },

    /**
     * Format number for display
     * @param {number} value - Number to format
     * @param {number} decimals - Number of decimal places
     * @returns {string} Formatted string
     */
    formatNumber(value, decimals = 4) {
        if (Math.abs(value) < 1e-10) {
            return '0.0000';
        }
        return value.toFixed(decimals);
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FourierAnalyzer;
}
