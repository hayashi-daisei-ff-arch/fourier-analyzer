/**
 * Chart Manager Module
 * Handles all Chart.js chart creation and updates
 */

const ChartManager = {
    charts: {},

    // Color palette
    colors: {
        primary: 'rgba(99, 102, 241, 1)',
        primaryFill: 'rgba(99, 102, 241, 0.3)',
        secondary: 'rgba(16, 185, 129, 1)',
        secondaryFill: 'rgba(16, 185, 129, 0.3)',
        accent: 'rgba(168, 85, 247, 1)',
        accentFill: 'rgba(168, 85, 247, 0.3)',
        warning: 'rgba(245, 158, 11, 1)',
        warningFill: 'rgba(245, 158, 11, 0.3)',
        text: 'rgba(160, 160, 176, 1)',
        grid: 'rgba(255, 255, 255, 0.1)'
    },

    // Default chart options
    getDefaultOptions(title = '') {
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: this.colors.text,
                        font: { size: 11 },
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                title: {
                    display: !!title,
                    text: title,
                    color: this.colors.text,
                    font: { size: 14, weight: '600' }
                },
                tooltip: {
                    backgroundColor: 'rgba(26, 26, 37, 0.95)',
                    titleColor: '#fff',
                    bodyColor: '#a0a0b0',
                    borderColor: 'rgba(99, 102, 241, 0.5)',
                    borderWidth: 1,
                    cornerRadius: 8,
                    padding: 12
                }
            },
            scales: {
                x: {
                    grid: { color: this.colors.grid },
                    ticks: { color: this.colors.text }
                },
                y: {
                    grid: { color: this.colors.grid },
                    ticks: { color: this.colors.text }
                }
            },
            animation: {
                duration: 500,
                easing: 'easeOutQuart'
            }
        };
    },

    /**
     * Initialize the main waveform chart
     * @param {string} canvasId - Canvas element ID
     */
    initWaveformChart(canvasId) {
        const ctx = document.getElementById(canvasId).getContext('2d');

        this.charts.waveform = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: '元波形',
                        data: [],
                        borderColor: this.colors.primary,
                        backgroundColor: this.colors.primaryFill,
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 0
                    },
                    {
                        label: '復元波形',
                        data: [],
                        borderColor: this.colors.secondary,
                        backgroundColor: 'transparent',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        fill: false,
                        tension: 0.4,
                        pointRadius: 0,
                        hidden: true
                    }
                ]
            },
            options: {
                ...this.getDefaultOptions(),
                scales: {
                    x: {
                        type: 'linear',
                        title: {
                            display: true,
                            text: '時間 (s)',
                            color: this.colors.text
                        },
                        grid: { color: this.colors.grid },
                        ticks: { color: this.colors.text }
                    },
                    y: {
                        title: {
                            display: true,
                            text: '振幅',
                            color: this.colors.text
                        },
                        grid: { color: this.colors.grid },
                        ticks: { color: this.colors.text }
                    }
                }
            }
        });
    },

    /**
     * Update waveform chart data
     * @param {Array} time - Time array
     * @param {Array} signal - Signal array
     * @param {Array} reconstructed - Reconstructed signal (optional)
     * @param {boolean} discrete - Use discrete (bar) display for custom data
     */
    updateWaveformChart(time, signal, reconstructed = null, discrete = false) {
        if (!this.charts.waveform) return;

        // Switch chart type and appearance based on discrete mode
        if (discrete) {
            // Bar-like display for discrete data
            this.charts.waveform.data.datasets[0].type = 'bar';
            this.charts.waveform.data.datasets[0].barPercentage = 0.9;
            this.charts.waveform.data.datasets[0].categoryPercentage = 1.0;
            this.charts.waveform.data.datasets[0].borderRadius = 2;
            this.charts.waveform.data.datasets[0].tension = 0;
            this.charts.waveform.data.datasets[0].pointRadius = 0;

            // Use category scale for x-axis in bar mode
            this.charts.waveform.options.scales.x.type = 'category';

            // Format labels for bar chart
            const labels = time.map((t, i) => i.toString());
            this.charts.waveform.data.labels = labels;
            this.charts.waveform.data.datasets[0].data = signal;
        } else {
            // Line display for continuous data
            this.charts.waveform.data.datasets[0].type = 'line';
            this.charts.waveform.data.datasets[0].tension = 0.4;
            this.charts.waveform.data.datasets[0].pointRadius = 0;

            // Use linear scale for x-axis in line mode
            this.charts.waveform.options.scales.x.type = 'linear';

            // Format data for line chart
            const data = time.map((t, i) => ({ x: t, y: signal[i] }));
            this.charts.waveform.data.labels = [];
            this.charts.waveform.data.datasets[0].data = data;
        }

        if (reconstructed) {
            const reconData = time.map((t, i) => ({ x: t, y: reconstructed[i] }));
            this.charts.waveform.data.datasets[1].data = reconData;
            this.charts.waveform.data.datasets[1].type = 'line'; // Always line for reconstructed
        }

        this.charts.waveform.update('none');
    },

    /**
     * Toggle dataset visibility
     * @param {number} datasetIndex - Dataset index
     * @param {boolean} visible - Visibility state
     */
    setWaveformVisibility(datasetIndex, visible) {
        if (!this.charts.waveform) return;
        this.charts.waveform.data.datasets[datasetIndex].hidden = !visible;
        this.charts.waveform.update('none');
    },

    /**
     * Clear reconstructed waveform from chart
     */
    clearReconstructedWaveform() {
        if (!this.charts.waveform) return;

        // Clear the reconstructed waveform data
        this.charts.waveform.data.datasets[1].data = [];
        this.charts.waveform.data.datasets[1].hidden = true;
        this.charts.waveform.update('none');
    },

    /**
     * Initialize a bar chart for spectrum display
     * @param {string} canvasId - Canvas element ID
     * @param {string} label - Dataset label
     * @param {string} color - Bar color key
     */
    initBarChart(canvasId, label, color = 'primary') {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        this.charts[canvasId] = new Chart(ctx.getContext('2d'), {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: label,
                    data: [],
                    backgroundColor: this.colors[color + 'Fill'] || this.colors.primaryFill,
                    borderColor: this.colors[color] || this.colors.primary,
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                ...this.getDefaultOptions(),
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: '周波数 (Hz)',
                            color: this.colors.text
                        },
                        grid: { color: this.colors.grid },
                        ticks: { color: this.colors.text }
                    },
                    y: {
                        title: {
                            display: true,
                            text: label,
                            color: this.colors.text
                        },
                        grid: { color: this.colors.grid },
                        ticks: { color: this.colors.text }
                    }
                }
            }
        });
    },

    /**
     * Update bar chart data
     * @param {string} chartId - Chart ID
     * @param {Array} labels - X-axis labels
     * @param {Array} data - Data values
     */
    updateBarChart(chartId, labels, data) {
        if (!this.charts[chartId]) return;

        this.charts[chartId].data.labels = labels;
        this.charts[chartId].data.datasets[0].data = data;
        this.charts[chartId].update('none');
    },

    /**
     * Initialize all analysis charts
     */
    initAnalysisCharts() {
        // Basic mode charts (1-10Hz)
        this.initBarChart('sinChart', 'Sin係数', 'primary');
        this.initBarChart('cosChart', 'Cos係数', 'accent');
        this.initBarChart('amplitudeChart', '振幅', 'secondary');
        this.initBarChart('powerChart', 'パワー', 'warning');
        this.initBarChart('phaseChart', '位相', 'primary');

        // Detail mode charts (1-50Hz)
        this.initBarChart('sinDetailChart', 'Sin係数 (1-50Hz)', 'primary');
        this.initBarChart('cosDetailChart', 'Cos係数 (1-50Hz)', 'accent');
        this.initBarChart('amplitudeDetailChart', '振幅 (1-50Hz)', 'secondary');
        this.initBarChart('powerDetailChart', 'パワー (1-50Hz)', 'warning');
        this.initBarChart('phaseDetailChart', '位相 (1-50Hz)', 'primary');
    },

    /**
     * Update all analysis charts with results
     * @param {Object} basicResults - Results for 1-10Hz
     * @param {Object} fullResults - Results for 1-50Hz
     * @param {boolean} useDegrees - Use degrees for phase
     */
    updateAnalysisCharts(basicResults, fullResults, useDegrees = false) {
        const basicLabels = basicResults.frequencies.map(f => f + ' Hz');
        const fullLabels = fullResults.frequencies.map(f => f + ' Hz');

        // Basic mode charts
        this.updateBarChart('sinChart', basicLabels, basicResults.sinCoeffs);
        this.updateBarChart('cosChart', basicLabels, basicResults.cosCoeffs);
        this.updateBarChart('amplitudeChart', basicLabels, basicResults.amplitudes);
        this.updateBarChart('powerChart', basicLabels, basicResults.powerSpectrum);
        this.updateBarChart('phaseChart', basicLabels,
            useDegrees ? basicResults.phasesDeg : basicResults.phasesRad);

        // Detail mode charts
        this.updateBarChart('sinDetailChart', fullLabels, fullResults.sinCoeffs);
        this.updateBarChart('cosDetailChart', fullLabels, fullResults.cosCoeffs);
        this.updateBarChart('amplitudeDetailChart', fullLabels, fullResults.amplitudes);
        this.updateBarChart('powerDetailChart', fullLabels, fullResults.powerSpectrum);
        this.updateBarChart('phaseDetailChart', fullLabels,
            useDegrees ? fullResults.phasesDeg : fullResults.phasesRad);
    },

    /**
     * Update only phase charts with unit change
     * @param {Object} basicResults - Results for 1-10Hz
     * @param {Object} fullResults - Results for 1-50Hz
     * @param {boolean} useDegrees - Use degrees for phase
     */
    updatePhaseCharts(basicResults, fullResults, useDegrees) {
        const basicLabels = basicResults.frequencies.map(f => f + ' Hz');
        const fullLabels = fullResults.frequencies.map(f => f + ' Hz');

        this.updateBarChart('phaseChart', basicLabels,
            useDegrees ? basicResults.phasesDeg : basicResults.phasesRad);
        this.updateBarChart('phaseDetailChart', fullLabels,
            useDegrees ? fullResults.phasesDeg : fullResults.phasesRad);

        // Update Y-axis label
        if (this.charts.phaseChart) {
            this.charts.phaseChart.options.scales.y.title.text =
                useDegrees ? '位相 (°)' : '位相 (rad)';
            this.charts.phaseChart.update('none');
        }
        if (this.charts.phaseDetailChart) {
            this.charts.phaseDetailChart.options.scales.y.title.text =
                useDegrees ? '位相 (°)' : '位相 (rad)';
            this.charts.phaseDetailChart.update('none');
        }
    },

    /**
     * Destroy all charts
     */
    destroyAll() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChartManager;
}
