/**
 * Main Application Module
 * Coordinates all modules and manages application state
 */

const App = {
    // Application state
    state: {
        currentWaveform: null,
        analysisResults: null,
        basicResults: null,
        reconstructedWaveform: null,
        useDegrees: false,
        customData: null,
        discreteDisplay: false
    },

    /**
     * Initialize the application
     */
    init() {
        console.log('Fourier Analyzer initializing...');

        // Initialize modules
        UI.init();
        ChartManager.initWaveformChart('waveformChart');
        ChartManager.initAnalysisCharts();

        // Generate initial waveform
        this.onWaveSettingsChange();

        console.log('Fourier Analyzer ready!');
    },

    /**
     * Handle wave settings change (slider mode)
     */
    onWaveSettingsChange() {
        const settings = UI.getWaveSettings();

        // Generate waveform
        const waveform = FourierAnalyzer.generateWaveform(settings);
        this.state.currentWaveform = waveform;

        // Update waveform chart
        ChartManager.updateWaveformChart(waveform.time, waveform.signal);
    },

    /**
     * Handle template change (template mode)
     */
    onTemplateChange() {
        if (typeof TemplateGenerator === 'undefined') {
            console.warn('TemplateGenerator not loaded');
            return;
        }

        const { type, params } = UI.getTemplateSettings();

        // Generate waveform from template
        const waveform = TemplateGenerator.generate(type, params);
        this.state.currentWaveform = waveform;

        // Update waveform chart
        ChartManager.updateWaveformChart(waveform.time, waveform.signal);
    },

    /**
     * Handle custom data apply (custom mode)
     */
    onCustomDataApply() {
        const customData = UI.parseCustomData();

        if (customData.length === 0) {
            alert('データを入力してください。');
            return;
        }

        // Store custom data
        this.state.customData = customData;

        // Create waveform from custom data
        const time = [];
        for (let i = 0; i < customData.length; i++) {
            time.push(i / FourierAnalyzer.config.sampleRate);
        }

        const waveform = {
            time: time,
            signal: customData
        };

        this.state.currentWaveform = waveform;

        // Update waveform chart (with discrete display option)
        ChartManager.updateWaveformChart(waveform.time, waveform.signal, null, this.state.discreteDisplay);

        console.log(`Custom data applied: ${customData.length} samples`);
    },

    /**
     * Handle discrete display toggle change
     * @param {boolean} discrete - Whether to use discrete (bar) display
     */
    onDiscreteDisplayChange(discrete) {
        this.state.discreteDisplay = discrete;

        // Re-render waveform if custom data exists
        if (this.state.currentWaveform && UI.getCurrentMode() === 'custom') {
            ChartManager.updateWaveformChart(
                this.state.currentWaveform.time,
                this.state.currentWaveform.signal,
                null,
                discrete
            );
        }
    },

    /**
     * Clear all analysis results and reconstructed waveform
     */
    clearResults() {
        // Clear state
        this.state.analysisResults = null;
        this.state.basicResults = null;
        this.state.reconstructedWaveform = null;

        // Hide results section
        const resultsSection = document.getElementById('resultsSection');
        if (resultsSection) {
            resultsSection.style.display = 'none';
        }

        // Disable reconstruct button
        const reconstructBtn = document.getElementById('reconstructBtn');
        if (reconstructBtn) {
            reconstructBtn.disabled = true;
        }



        // Clear reconstructed waveform data from chart
        ChartManager.clearReconstructedWaveform();

        console.log('Analysis results cleared');
    },

    /**
     * Handle reset button
     */
    onReset() {
        const mode = UI.getCurrentMode();

        if (mode === 'slider') {
            this.onWaveSettingsChange();
        } else if (mode === 'template') {
            this.onTemplateChange();
        } else if (mode === 'custom') {
            // Clear custom data and chart
            this.state.customData = null;
            this.state.currentWaveform = null;
            ChartManager.updateWaveformChart([], []);
        }

        // Reset analysis results
        this.state.analysisResults = null;
        this.state.basicResults = null;
        this.state.reconstructedWaveform = null;
    },

    /**
     * Perform Fourier analysis
     */
    analyze() {
        if (!this.state.currentWaveform || this.state.currentWaveform.signal.length === 0) {
            alert('解析する波形がありません。');
            return;
        }

        UI.showLoading();

        // Use setTimeout to allow UI to update
        setTimeout(() => {
            try {
                // Perform analysis
                const results = FourierAnalyzer.analyze(this.state.currentWaveform.signal);
                this.state.analysisResults = results;
                this.state.basicResults = FourierAnalyzer.getBasicResults(results);

                // Update charts
                ChartManager.updateAnalysisCharts(
                    this.state.basicResults,
                    this.state.analysisResults,
                    this.state.useDegrees
                );

                // Update tables
                UI.updateTables(this.state.analysisResults);

                // Show results and enable reconstruct
                UI.showResults();
                UI.enableReconstruct();

                console.log('Analysis complete:', results);
            } catch (error) {
                console.error('Analysis error:', error);
                alert('解析中にエラーが発生しました: ' + error.message);
            } finally {
                UI.hideLoading();
            }
        }, 100);
    },

    /**
     * Reconstruct waveform from analysis results
     */
    reconstruct() {
        if (!this.state.analysisResults) {
            console.warn('No analysis results for reconstruction');
            return;
        }

        UI.showLoading();

        setTimeout(() => {
            try {
                // Reconstruct waveform
                const reconstructed = FourierAnalyzer.reconstruct(this.state.analysisResults);
                this.state.reconstructedWaveform = reconstructed;

                // Calculate error
                const error = FourierAnalyzer.calculateError(
                    this.state.currentWaveform.signal,
                    reconstructed.signal
                );
                console.log('Reconstruction RMSE:', error);

                // Update chart with both waveforms
                ChartManager.updateWaveformChart(
                    this.state.currentWaveform.time,
                    this.state.currentWaveform.signal,
                    reconstructed.signal
                );

                // Show reconstructed waveform
                document.getElementById('showReconstructed').checked = true;
                ChartManager.setWaveformVisibility(1, true);

                console.log('Reconstruction complete');
            } catch (error) {
                console.error('Reconstruction error:', error);
                alert('復元中にエラーが発生しました: ' + error.message);
            } finally {
                UI.hideLoading();
            }
        }, 100);
    },

    /**
     * Handle phase unit change
     * @param {boolean} useDegrees - Use degrees instead of radians
     */
    onPhaseUnitChange(useDegrees) {
        this.state.useDegrees = useDegrees;

        if (this.state.analysisResults && this.state.basicResults) {
            ChartManager.updatePhaseCharts(
                this.state.basicResults,
                this.state.analysisResults,
                useDegrees
            );
        }
    }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = App;
}

