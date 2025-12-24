/**
 * UI Module
 * Handles all DOM interactions and UI updates
 */

const UI = {
    // DOM element references
    elements: {},

    // Current input mode: 'slider', 'template', 'custom'
    currentMode: 'slider',

    /**
     * Initialize UI elements and event listeners
     */
    init() {
        this.cacheElements();
        this.generateWaveControls();
        this.setupEventListeners();
        this.updateTemplateParams('square');
    },

    /**
     * Cache frequently used DOM elements
     */
    cacheElements() {
        this.elements = {
            waveControls: document.getElementById('waveControls'),
            resetBtn: document.getElementById('resetBtn'),
            analyzeBtn: document.getElementById('analyzeBtn'),
            reconstructBtn: document.getElementById('reconstructBtn'),
            loadingOverlay: document.getElementById('loadingOverlay'),
            resultsSection: document.getElementById('resultsSection'),
            tabBtns: document.querySelectorAll('.tab-btn'),
            tabContents: document.querySelectorAll('.tab-content'),
            detailToggles: document.querySelectorAll('.detail-toggle'),
            phaseUnitRadios: document.querySelectorAll('input[name="phaseUnit"]'),
            clearResultsBtn: document.getElementById('clearResultsBtn'),
            // Input mode elements
            inputModeBtns: document.querySelectorAll('.input-mode-btn'),
            inputModeContents: document.querySelectorAll('.input-mode-content'),
            // Template elements
            templateSelect: document.getElementById('templateSelect'),
            templateParams: document.getElementById('templateParams'),
            templateDescription: document.getElementById('templateDescription'),
            // Custom input elements
            customDataInput: document.getElementById('customDataInput'),
            dataCount: document.getElementById('dataCount'),
            loadSampleBtn: document.getElementById('loadSampleBtn'),
            applyCustomBtn: document.getElementById('applyCustomBtn'),
            nyquistWarning: document.getElementById('nyquistWarning'),
            discreteDisplay: document.getElementById('discreteDisplay')
        };
    },

    /**
     * Generate wave control sliders for 1-10Hz
     */
    generateWaveControls() {
        const container = this.elements.waveControls;
        container.innerHTML = '';

        for (let freq = 1; freq <= 10; freq++) {
            const control = document.createElement('div');
            control.className = 'wave-control';
            control.innerHTML = `
                <div class="wave-control-header">
                    <span class="wave-label">${freq} Hz</span>
                    <span class="wave-value" id="value-${freq}">A=0.00, φ=0°</span>
                </div>
                <div class="slider-group">
                    <div class="slider-row">
                        <span class="slider-label">係数</span>
                        <input type="range" class="slider amplitude-slider" 
                               id="amp-${freq}" data-freq="${freq}"
                               min="-2" max="2" step="0.1" value="0">
                    </div>
                    <div class="slider-row">
                        <span class="slider-label">位相</span>
                        <input type="range" class="slider phase-slider"
                               id="phase-${freq}" data-freq="${freq}"
                               min="0" max="360" step="5" value="0">
                    </div>
                </div>
            `;
            container.appendChild(control);
        }
    },

    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        // Wave control sliders
        document.querySelectorAll('.amplitude-slider, .phase-slider').forEach(slider => {
            slider.addEventListener('input', (e) => {
                const freq = parseInt(e.target.dataset.freq);
                this.updateValueDisplay(freq);
                if (typeof App !== 'undefined' && this.currentMode === 'slider') {
                    App.onWaveSettingsChange();
                }
            });
        });

        // Reset button
        this.elements.resetBtn.addEventListener('click', () => {
            this.resetControls();
            if (typeof App !== 'undefined') {
                App.onReset();
            }
        });

        // Analyze button
        this.elements.analyzeBtn.addEventListener('click', () => {
            if (typeof App !== 'undefined') {
                App.analyze();
            }
        });

        // Reconstruct button
        this.elements.reconstructBtn.addEventListener('click', () => {
            if (typeof App !== 'undefined') {
                App.reconstruct();
            }
        });


        // Tab buttons
        this.elements.tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Detail toggles
        this.elements.detailToggles.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.toggleDetail(e.target.dataset.detail);
            });
        });

        // Phase unit radios
        this.elements.phaseUnitRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                if (typeof App !== 'undefined') {
                    App.onPhaseUnitChange(e.target.value === 'deg');
                }
            });
        });

        // Clear results button
        if (this.elements.clearResultsBtn) {
            this.elements.clearResultsBtn.addEventListener('click', () => {
                if (typeof App !== 'undefined') {
                    App.clearResults();
                }
            });
        }

        // Discrete display toggle
        if (this.elements.discreteDisplay) {
            this.elements.discreteDisplay.addEventListener('change', (e) => {
                if (typeof App !== 'undefined') {
                    App.onDiscreteDisplayChange(e.target.checked);
                }
            });
        }

        // Input mode buttons
        this.elements.inputModeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchInputMode(e.target.dataset.mode);
            });
        });

        // Template select
        if (this.elements.templateSelect) {
            this.elements.templateSelect.addEventListener('change', (e) => {
                this.updateTemplateParams(e.target.value);
                if (typeof App !== 'undefined' && this.currentMode === 'template') {
                    App.onTemplateChange();
                }
            });
        }

        // Template parameter sliders
        document.querySelectorAll('#templateParams .slider').forEach(slider => {
            slider.addEventListener('input', (e) => {
                this.updateTemplateParamDisplay(e.target.id);
                if (typeof App !== 'undefined' && this.currentMode === 'template') {
                    App.onTemplateChange();
                }
            });
        });

        // Custom data input
        if (this.elements.customDataInput) {
            this.elements.customDataInput.addEventListener('input', () => {
                this.updateDataCount();
            });
        }

        // Load sample button
        if (this.elements.loadSampleBtn) {
            this.elements.loadSampleBtn.addEventListener('click', () => {
                this.loadSampleData();
            });
        }

        // Apply custom data button
        if (this.elements.applyCustomBtn) {
            this.elements.applyCustomBtn.addEventListener('click', () => {
                if (typeof App !== 'undefined') {
                    App.onCustomDataApply();
                }
            });
        }
    },

    /**
     * Switch input mode (slider, template, custom)
     * @param {string} mode - Input mode
     */
    switchInputMode(mode) {
        this.currentMode = mode;

        // Update buttons
        this.elements.inputModeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });

        // Update content
        this.elements.inputModeContents.forEach(content => {
            content.classList.toggle('active', content.id === `mode-${mode}`);
        });

        // Trigger wave update based on mode
        if (typeof App !== 'undefined') {
            if (mode === 'slider') {
                App.onWaveSettingsChange();
            } else if (mode === 'template') {
                App.onTemplateChange();
            }
            // For custom mode, wait for user to apply
        }
    },

    /**
     * Update template parameters panel based on selected template
     * @param {string} templateType - Template type
     */
    updateTemplateParams(templateType) {
        // Show/hide parameter groups
        document.querySelectorAll('.param-group').forEach(group => {
            const templates = group.dataset.templates.split(',');
            group.style.display = templates.includes(templateType) ? 'block' : 'none';
        });

        // Update description
        if (typeof TemplateGenerator !== 'undefined') {
            const desc = TemplateGenerator.getDescription(templateType);
            if (this.elements.templateDescription) {
                this.elements.templateDescription.innerHTML = `
                    <p class="desc-title">${desc.title}</p>
                    <p class="desc-text">${desc.text}</p>
                `;
            }
        }
    },

    /**
     * Update template parameter value display
     * @param {string} sliderId - Slider element ID
     */
    updateTemplateParamDisplay(sliderId) {
        const slider = document.getElementById(sliderId);
        const valueEl = document.getElementById(`${sliderId}-val`);

        if (slider && valueEl) {
            const value = parseFloat(slider.value);
            let displayValue = value.toString();

            // Format based on parameter type
            if (sliderId.includes('freq') || sliderId.includes('f1') || sliderId.includes('f2') ||
                sliderId.includes('fc') || sliderId.includes('fm')) {
                displayValue = `${value} Hz`;
            } else if (sliderId.includes('duty')) {
                displayValue = `${value}%`;
            } else if (sliderId.includes('center')) {
                displayValue = `${value.toFixed(2)} s`;
            } else if (sliderId.includes('sigma')) {
                displayValue = value.toFixed(2);
            } else if (sliderId.includes('amp') || sliderId.includes('m')) {
                displayValue = value.toFixed(1);
            }

            valueEl.textContent = displayValue;
        }
    },

    /**
     * Get current template settings
     * @returns {object} Template type and parameters
     */
    getTemplateSettings() {
        const type = this.elements.templateSelect ? this.elements.templateSelect.value : 'square';
        const params = {};

        switch (type) {
            case 'square':
            case 'triangle':
            case 'sawtooth':
                params.freq = parseFloat(document.getElementById('tpl-freq')?.value || 1);
                params.amp = parseFloat(document.getElementById('tpl-amp')?.value || 1);
                break;
            case 'pulse':
                params.freq = parseFloat(document.getElementById('tpl-pulse-freq')?.value || 1);
                params.amp = parseFloat(document.getElementById('tpl-pulse-amp')?.value || 1);
                params.duty = parseFloat(document.getElementById('tpl-duty')?.value || 50);
                break;
            case 'gaussian':
                params.amp = parseFloat(document.getElementById('tpl-gauss-amp')?.value || 1);
                params.center = parseFloat(document.getElementById('tpl-gauss-center')?.value || 0.5);
                params.sigma = parseFloat(document.getElementById('tpl-gauss-sigma')?.value || 0.05);
                break;
            case 'beat':
                params.f1 = parseFloat(document.getElementById('tpl-beat-f1')?.value || 8);
                params.f2 = parseFloat(document.getElementById('tpl-beat-f2')?.value || 10);
                params.amp = parseFloat(document.getElementById('tpl-beat-amp')?.value || 1);
                break;
            case 'am':
                params.fc = parseFloat(document.getElementById('tpl-am-fc')?.value || 20);
                params.fm = parseFloat(document.getElementById('tpl-am-fm')?.value || 2);
                params.m = parseFloat(document.getElementById('tpl-am-m')?.value || 0.5);
                break;
            case 'noise':
                params.amp = parseFloat(document.getElementById('tpl-noise-amp')?.value || 1);
                break;
            case 'delta':
                params.amp = parseFloat(document.getElementById('tpl-delta-amp')?.value || 1);
                params.position = parseFloat(document.getElementById('tpl-delta-pos')?.value || 0.5);
                break;
            case 'step':
                params.amp = parseFloat(document.getElementById('tpl-step-amp')?.value || 1);
                params.position = parseFloat(document.getElementById('tpl-step-pos')?.value || 0.5);
                break;
        }

        return { type, params };
    },

    /**
     * Update data count display for custom input
     */
    updateDataCount() {
        const data = this.parseCustomData();
        const count = data.length;

        if (this.elements.dataCount) {
            this.elements.dataCount.textContent = `データ数: ${count} / 100`;
            this.elements.dataCount.style.color = count < 100 ? 'var(--warning)' : 'var(--success)';
        }

        // Show/hide Nyquist warning
        if (this.elements.nyquistWarning) {
            this.elements.nyquistWarning.style.display = (count > 0 && count < 100) ? 'flex' : 'none';
        }
    },

    /**
     * Parse custom data from textarea
     * @returns {Array} Array of numbers
     */
    parseCustomData() {
        if (!this.elements.customDataInput) return [];

        const text = this.elements.customDataInput.value.trim();
        if (!text) return [];

        // Split by comma, newline, or whitespace
        const values = text.split(/[,\s\n]+/)
            .map(v => parseFloat(v.trim()))
            .filter(v => !isNaN(v));

        return values.slice(0, 100); // Limit to 100 values
    },

    /**
     * Load sample data into textarea
     */
    loadSampleData() {
        // Generate a sample signal (combination of 3Hz and 7Hz)
        const sampleData = [];
        for (let i = 0; i < 100; i++) {
            const t = i / 100;
            const value = Math.sin(2 * Math.PI * 3 * t) + 0.5 * Math.sin(2 * Math.PI * 7 * t);
            sampleData.push(value.toFixed(4));
        }

        if (this.elements.customDataInput) {
            this.elements.customDataInput.value = sampleData.join('\n');
            this.updateDataCount();
        }
    },

    /**
     * Update value display for a frequency (slider mode)
     * @param {number} freq - Frequency
     */
    updateValueDisplay(freq) {
        const ampSlider = document.getElementById(`amp-${freq}`);
        const phaseSlider = document.getElementById(`phase-${freq}`);
        const valueDisplay = document.getElementById(`value-${freq}`);

        if (ampSlider && phaseSlider && valueDisplay) {
            const amp = parseFloat(ampSlider.value).toFixed(2);
            const phase = parseInt(phaseSlider.value);
            valueDisplay.textContent = `A=${amp}, φ=${phase}°`;
        }
    },

    /**
     * Get current wave settings from sliders
     * @returns {Array} Array of {freq, amplitude, phase} objects
     */
    getWaveSettings() {
        const settings = [];
        for (let freq = 1; freq <= 10; freq++) {
            const ampSlider = document.getElementById(`amp-${freq}`);
            const phaseSlider = document.getElementById(`phase-${freq}`);

            if (ampSlider && phaseSlider) {
                settings.push({
                    freq: freq,
                    amplitude: parseFloat(ampSlider.value),
                    phase: parseFloat(phaseSlider.value) * (Math.PI / 180) // Convert to radians
                });
            }
        }
        return settings;
    },

    /**
     * Reset all controls to default values
     */
    resetControls() {
        // Reset slider mode
        for (let freq = 1; freq <= 10; freq++) {
            const ampSlider = document.getElementById(`amp-${freq}`);
            const phaseSlider = document.getElementById(`phase-${freq}`);

            if (ampSlider) ampSlider.value = 0;
            if (phaseSlider) phaseSlider.value = 0;

            this.updateValueDisplay(freq);
        }

        // Reset template mode
        if (this.elements.templateSelect) {
            this.elements.templateSelect.value = 'square';
            this.updateTemplateParams('square');
        }

        // Reset custom mode
        if (this.elements.customDataInput) {
            this.elements.customDataInput.value = '';
            this.updateDataCount();
        }
    },

    /**
     * Get current input mode
     * @returns {string} Current mode
     */
    getCurrentMode() {
        return this.currentMode;
    },

    /**
     * Switch active tab
     * @param {string} tabId - Tab identifier
     */
    switchTab(tabId) {
        // Update tab buttons
        this.elements.tabBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabId);
        });

        // Update tab content
        this.elements.tabContents.forEach(content => {
            content.classList.toggle('active', content.id === `tab-${tabId}`);
        });
    },

    /**
     * Toggle detail panel visibility
     * @param {string} detailId - Detail panel identifier
     */
    toggleDetail(detailId) {
        const panel = document.getElementById(`detail-${detailId}`);
        const btn = document.querySelector(`[data-detail="${detailId}"]`);

        if (panel && btn) {
            const isActive = panel.classList.toggle('active');
            btn.textContent = isActive ? '詳細を閉じる' : '詳細モード (1-50Hz)';
        }
    },

    /**
     * Update data tables with analysis results
     * @param {Object} results - Full analysis results
     */
    updateTables(results) {
        this.updateTable('sinTable', results.frequencies, ['Sin係数'], [results.sinCoeffs]);
        this.updateTable('cosTable', results.frequencies, ['Cos係数'], [results.cosCoeffs]);
        this.updateTable('amplitudeTable', results.frequencies, ['振幅'], [results.amplitudes]);
        this.updateTable('powerTable', results.frequencies, ['パワー'], [results.powerSpectrum]);
        this.updateTable('phaseTable', results.frequencies,
            ['位相 (rad)', '位相 (°)'],
            [results.phasesRad, results.phasesDeg]);
    },

    /**
     * Update a single data table
     * @param {string} tableId - Table element ID
     * @param {Array} frequencies - Frequency values
     * @param {Array} headers - Column headers (excluding frequency)
     * @param {Array} dataArrays - Arrays of data for each column
     */
    updateTable(tableId, frequencies, headers, dataArrays) {
        const table = document.getElementById(tableId);
        if (!table) return;

        const thead = table.querySelector('thead tr');
        const tbody = table.querySelector('tbody');

        // Update headers
        thead.innerHTML = '<th>周波数 (Hz)</th>';
        headers.forEach(header => {
            thead.innerHTML += `<th>${header}</th>`;
        });

        // Update body
        tbody.innerHTML = '';
        frequencies.forEach((freq, i) => {
            let row = `<tr><td>${freq}</td>`;
            dataArrays.forEach(data => {
                row += `<td>${FourierAnalyzer.formatNumber(data[i])}</td>`;
            });
            row += '</tr>';
            tbody.innerHTML += row;
        });
    },

    /**
     * Show loading overlay
     */
    showLoading() {
        this.elements.loadingOverlay.classList.remove('hidden');
    },

    /**
     * Hide loading overlay
     */
    hideLoading() {
        this.elements.loadingOverlay.classList.add('hidden');
    },

    /**
     * Enable reconstruct button
     */
    enableReconstruct() {
        this.elements.reconstructBtn.disabled = false;
    },

    /**
     * Show results section
     */
    showResults() {
        this.elements.resultsSection.style.display = 'block';
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UI;
}

