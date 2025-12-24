/**
 * Template Waveform Generator
 * Generates various template waveforms for Fourier analysis
 */

const TemplateGenerator = {
    // Template descriptions
    descriptions: {
        square: {
            title: '矩形波',
            text: '奇数次高調波のみを含む波形。フーリエ級数の典型的な例です。'
        },
        triangle: {
            title: '三角波',
            text: '奇数次高調波のみを含み、1/n²で減衰。急速に収束します。'
        },
        sawtooth: {
            title: 'のこぎり波',
            text: '全ての高調波を含み、1/nで減衰。偶数・奇数両方の成分を持ちます。'
        },
        pulse: {
            title: 'パルス波',
            text: 'デューティ比を変更可能な矩形波。スペクトル形状が変化します。'
        },
        gaussian: {
            title: 'ガウシアンパルス',
            text: '時間領域でも周波数領域でもガウス分布。時間-周波数の関係を示します。'
        },
        beat: {
            title: 'ビート波',
            text: '2つの近接した周波数の合成波。うなり現象を観察できます。'
        },
        am: {
            title: 'AM変調波',
            text: '振幅変調波。キャリアと側帯波の関係を理解できます。'
        },
        noise: {
            title: '白色ノイズ',
            text: '全周波数成分が均等に含まれるランダム信号。'
        },
        delta: {
            title: 'デルタ関数',
            text: 'インパルス応答。全ての周波数成分を均等に含みます。'
        },
        step: {
            title: 'ステップ関数',
            text: '単位ステップ関数（階段関数）。DCオフセットと1/f減衰の高調波を含みます。'
        }
    },

    /**
     * Generate waveform based on template type and parameters
     * @param {string} type - Template type
     * @param {object} params - Template parameters
     * @returns {object} {time: [], signal: []}
     */
    generate(type, params) {
        const sampleRate = FourierAnalyzer.config.sampleRate;
        const duration = 1;
        const numSamples = sampleRate * duration;
        const time = [];
        const signal = [];

        for (let i = 0; i < numSamples; i++) {
            const t = i / sampleRate;
            time.push(t);
            signal.push(this.getSampleValue(type, t, params));
        }

        return { time, signal };
    },

    /**
     * Get sample value for a given time and template type
     * @param {string} type - Template type
     * @param {number} t - Time in seconds
     * @param {object} params - Template parameters
     * @returns {number} Sample value
     */
    getSampleValue(type, t, params) {
        switch (type) {
            case 'square':
                return this.squareWave(t, params.freq, params.amp);
            case 'triangle':
                return this.triangleWave(t, params.freq, params.amp);
            case 'sawtooth':
                return this.sawtoothWave(t, params.freq, params.amp);
            case 'pulse':
                return this.pulseWave(t, params.freq, params.amp, params.duty);
            case 'gaussian':
                return this.gaussianPulse(t, params.amp, params.center, params.sigma);
            case 'beat':
                return this.beatWave(t, params.f1, params.f2, params.amp);
            case 'am':
                return this.amWave(t, params.fc, params.fm, params.m);
            case 'noise':
                return this.whiteNoise(params.amp);
            case 'delta':
                return this.deltaFunction(t, params.amp, params.position);
            case 'step':
                return this.stepFunction(t, params.amp, params.position);
            default:
                return 0;
        }
    },

    /**
     * Square wave: sgn(sin(2πft))
     */
    squareWave(t, freq, amp) {
        const sinValue = Math.sin(2 * Math.PI * freq * t);
        return amp * (sinValue >= 0 ? 1 : -1);
    },

    /**
     * Triangle wave: (2/π)arcsin(sin(2πft))
     */
    triangleWave(t, freq, amp) {
        const sinValue = Math.sin(2 * Math.PI * freq * t);
        return amp * (2 / Math.PI) * Math.asin(sinValue);
    },

    /**
     * Sawtooth wave: 2(ft - floor(ft + 0.5))
     */
    sawtoothWave(t, freq, amp) {
        const phase = freq * t;
        return amp * 2 * (phase - Math.floor(phase + 0.5));
    },

    /**
     * Pulse wave with adjustable duty cycle
     */
    pulseWave(t, freq, amp, duty) {
        const period = 1 / freq;
        const phase = (t % period) / period;
        return amp * (phase < duty / 100 ? 1 : -1);
    },

    /**
     * Gaussian pulse: A * exp(-(t-center)²/(2σ²))
     */
    gaussianPulse(t, amp, center, sigma) {
        const exponent = -Math.pow(t - center, 2) / (2 * Math.pow(sigma, 2));
        return amp * Math.exp(exponent);
    },

    /**
     * Beat wave: sin(2πf₁t) + sin(2πf₂t)
     */
    beatWave(t, f1, f2, amp) {
        return amp * (Math.sin(2 * Math.PI * f1 * t) + Math.sin(2 * Math.PI * f2 * t)) / 2;
    },

    /**
     * AM modulated wave: (1 + m·sin(2πf_m·t))·sin(2πf_c·t)
     */
    amWave(t, fc, fm, m) {
        const carrier = Math.sin(2 * Math.PI * fc * t);
        const modulator = 1 + m * Math.sin(2 * Math.PI * fm * t);
        return modulator * carrier;
    },

    /**
     * White noise: random values
     */
    whiteNoise(amp) {
        return amp * (2 * Math.random() - 1);
    },

    /**
     * Delta function (discrete impulse)
     */
    deltaFunction(t, amp, position) {
        const sampleRate = FourierAnalyzer.config.sampleRate;
        const sampleIndex = Math.round(t * sampleRate);
        const targetIndex = Math.round(position * sampleRate);
        return sampleIndex === targetIndex ? amp : 0;
    },

    /**
     * Step function (unit step / Heaviside)
     */
    stepFunction(t, amp, position) {
        return t >= position ? amp : 0;
    },

    /**
     * Get description for a template type
     * @param {string} type - Template type
     * @returns {object} {title, text}
     */
    getDescription(type) {
        return this.descriptions[type] || { title: '', text: '' };
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TemplateGenerator;
}
