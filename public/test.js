class TestRunner {
    constructor() {
        this.model = new ClimateModel();
        this.results = {};
        this.initCharts();
        this.bindEvents();
        this.updateLiveMetrics();
    }

    initCharts() {
        this.drawEnergyChart();
        this.drawSensitivityChart();
    }

    drawEnergyChart() {
        const canvas = document.getElementById('energyChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const width = canvas.parentElement.clientWidth - 30;
        const height = 180;
        canvas.width = width;
        canvas.height = height;

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 0, width, height);

        const data = this.model.generateSensitivityData();
        const maxTemp = Math.max(...data.map(d => d.temp));
        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
            const y = padding + (chartHeight / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
        }

        ctx.beginPath();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        
        data.forEach((d, i) => {
            const x = padding + (i / (data.length - 1)) * chartWidth;
            const y = height - padding - (d.temp / maxTemp) * chartHeight;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.stroke();

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '10px sans-serif';
        ctx.fillText('CO2 (ppm)', width / 2 - 20, height - 10);
        ctx.save();
        ctx.translate(12, height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('温度变化 (°C)', 0, 0);
        ctx.restore();

        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(width - 120, 10, 12, 12);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText('温度-CO2响应', width - 100, 20);
    }

    drawSensitivityChart() {
        const canvas = document.getElementById('sensitivityChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const width = canvas.parentElement.clientWidth - 30;
        const height = 180;
        canvas.width = width;
        canvas.height = height;

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 0, width, height);

        const feedbacks = [
            { name: '水汽', value: 1.6, color: '#38bdf8' },
            { name: '反照率', value: 0.35, color: '#818cf8' },
            { name: '云', value: 0.42, color: '#a855f7' },
            { name: '递减率', value: -0.5, color: '#f472b6' },
            { name: '净反馈', value: 1.87, color: '#22c55e' }
        ];

        const barWidth = (width - 80) / feedbacks.length;
        const maxVal = 2.5;
        const zeroY = height / 2;

        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(50, zeroY);
        ctx.lineTo(width - 10, zeroY);
        ctx.stroke();

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '9px sans-serif';
        ctx.fillText('W/m²/°C', 5, zeroY + 3);

        feedbacks.forEach((fb, i) => {
            const x = 55 + i * barWidth;
            const barHeight = Math.abs(fb.value / maxVal) * (zeroY - 40);
            const y = fb.value >= 0 ? zeroY - barHeight : zeroY;

            ctx.fillStyle = fb.color;
            ctx.fillRect(x, y, barWidth - 10, barHeight);

            ctx.fillStyle = '#e2e8f0';
            ctx.font = '10px sans-serif';
            ctx.fillText(fb.name, x + 5, zeroY + 20);
            ctx.fillText(fb.value.toFixed(2), x + 5, fb.value >= 0 ? y - 5 : y + barHeight + 12);
        });
    }

    bindEvents() {
        document.getElementById('runAllBtn').addEventListener('click', () => this.runAllTests());
        document.getElementById('runEnergyBtn').addEventListener('click', () => this.runEnergyTests());
        document.getElementById('runCirculationBtn').addEventListener('click', () => this.runCirculationTests());
        document.getElementById('runExtremeBtn').addEventListener('click', () => this.runExtremeTests());
        document.getElementById('runFeedbackBtn').addEventListener('click', () => this.runFeedbackTests());
        document.getElementById('runAdvancedBtn').addEventListener('click', () => this.runAdvancedTests());
        document.getElementById('runMonteCarloBtn').addEventListener('click', () => this.runMonteCarloTests());
        document.getElementById('runBoundaryBtn').addEventListener('click', () => this.runBoundaryTests());
        document.getElementById('exportBtn').addEventListener('click', () => this.exportReport());
    }

    async runAllTests() {
        await this.runEnergyTests();
        await this.delay(200);
        await this.runCirculationTests();
        await this.delay(200);
        await this.runExtremeTests();
        await this.delay(200);
        await this.runFeedbackTests();
        await this.delay(200);
        await this.runAdvancedTests();
        await this.delay(200);
        await this.runMonteCarloTests();
        await this.delay(200);
        await this.runBoundaryTests();
        this.updateSummary();
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async runEnergyTests() {
        this.setSectionStatus('energyStatus', '运行中', 'running');
        await this.delay(300);
        
        this.results.energy = this.model.energyBalanceTest();
        this.renderTestResults('energyTests', this.results.energy);
        this.setSectionStatus('energyStatus', 
            this.results.energy.passed ? '通过' : '不通过',
            this.results.energy.passed ? 'passed' : 'failed'
        );
        this.updateSummary();
    }

    async runCirculationTests() {
        this.setSectionStatus('circulationStatus', '运行中', 'running');
        await this.delay(300);
        
        this.results.circulation = this.model.thermohalineCirculationTest();
        this.renderTestResults('circulationTests', this.results.circulation);
        this.setSectionStatus('circulationStatus', 
            this.results.circulation.passed ? '通过' : '不通过',
            this.results.circulation.passed ? 'passed' : 'failed'
        );
        this.updateSummary();
    }

    async runExtremeTests() {
        this.setSectionStatus('extremeStatus', '运行中', 'running');
        await this.delay(300);
        
        this.results.extreme = this.model.extremeEventsTest();
        this.renderTestResults('extremeTests', this.results.extreme);
        this.setSectionStatus('extremeStatus', 
            this.results.extreme.passed ? '通过' : '不通过',
            this.results.extreme.passed ? 'passed' : 'failed'
        );
        this.updateSummary();
    }

    async runFeedbackTests() {
        this.setSectionStatus('feedbackStatus', '运行中', 'running');
        await this.delay(300);
        
        this.results.feedback = this.model.feedbackMechanismsTest();
        this.renderTestResults('feedbackTests', this.results.feedback);
        this.setSectionStatus('feedbackStatus', 
            this.results.feedback.passed ? '通过' : '不通过',
            this.results.feedback.passed ? 'passed' : 'failed'
        );
        this.updateSummary();
    }

    async runAdvancedTests() {
        this.setSectionStatus('advancedStatus', '运行中', 'running');
        await this.delay(400);
        
        this.results.advanced = this.model.advancedFeedbackTests();
        this.renderTestResults('advancedTests', this.results.advanced);
        this.setSectionStatus('advancedStatus', 
            this.results.advanced.passed ? '通过' : '不通过',
            this.results.advanced.passed ? 'passed' : 'failed'
        );
        this.updateSummary();
    }

    async runMonteCarloTests() {
        this.setSectionStatus('monteCarloStatus', '运行中', 'running');
        await this.delay(500);
        
        this.results.monteCarlo = this.model.monteCarloUncertaintyAnalysis();
        this.renderTestResults('monteCarloTests', this.results.monteCarlo);
        this.setSectionStatus('monteCarloStatus', 
            this.results.monteCarlo.passed ? '通过' : '不通过',
            this.results.monteCarlo.passed ? 'passed' : 'failed'
        );
        this.updateSummary();
    }

    async runBoundaryTests() {
        this.setSectionStatus('boundaryStatus', '运行中', 'running');
        await this.delay(400);
        
        this.results.boundary = this.model.boundaryConditionTests();
        this.renderTestResults('boundaryTests', this.results.boundary);
        this.setSectionStatus('boundaryStatus', 
            this.results.boundary.passed ? '通过' : '不通过',
            this.results.boundary.passed ? 'passed' : 'failed'
        );
        this.updateSummary();
    }

    setSectionStatus(elementId, text, statusClass) {
        const el = document.getElementById(elementId);
        if (el) {
            el.textContent = text;
            el.className = `status-badge ${statusClass}`;
        }
    }

    renderTestResults(containerId, results) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = '';

        results.tests.forEach(test => {
            const testEl = document.createElement('div');
            const statusClass = test.passed ? 'passed' : 'failed';
            testEl.className = `test-item ${statusClass}`;

            const icon = test.passed ? '✓' : '✗';
            const statusText = test.passed ? '通过' : '未通过';

            testEl.innerHTML = `
                <div class="test-header">
                    <div class="test-name">
                        <span class="test-icon">${icon}</span>
                        ${test.name}
                    </div>
                    <span class="test-status ${statusClass}">${statusText}</span>
                </div>
                <div class="test-description">${test.description}</div>
                <div class="test-results">
                    ${test.details.map(d => `<div>${d}</div>`).join('')}
                </div>
            `;

            container.appendChild(testEl);
        });

        if (results.warnings && results.warnings.length > 0) {
            const warningEl = document.createElement('div');
            warningEl.className = 'test-item warning';
            warningEl.innerHTML = `
                <div class="test-header">
                    <div class="test-name">
                        <span class="test-icon">⚠️</span>
                        警告信息
                    </div>
                </div>
                <div class="test-results">
                    ${results.warnings.map(w => `<div>${w}</div>`).join('')}
                </div>
            `;
            container.appendChild(warningEl);
        }
    }

    updateSummary() {
        let total = 0, passed = 0, warnings = 0;

        Object.values(this.results).forEach(result => {
            if (result.tests) {
                total += result.tests.length;
                passed += result.tests.filter(t => t.passed).length;
            }
            if (result.warnings) {
                warnings += result.warnings.length;
            }
        });

        document.getElementById('totalCount').textContent = total;
        document.getElementById('passedCount').textContent = passed;
        document.getElementById('warningCount').textContent = warnings;
        document.getElementById('failedCount').textContent = total - passed;
    }

    updateLiveMetrics() {
        const metricsEl = document.getElementById('liveMetrics');
        if (!metricsEl) return;

        const metrics = [
            { label: '全球平均温度', value: `${this.model.state.temperature.toFixed(1)}°C` },
            { label: 'CO₂浓度', value: `${this.model.state.co2Concentration} ppm` },
            { label: '海冰覆盖率', value: `${(this.model.state.seaIceCoverage * 100).toFixed(1)}%` },
            { label: 'AMOC强度', value: `${this.model.state.meridionalOverturning} Sv` },
            { label: 'ENSO状态', value: this.model.state.ensoPhase },
            { label: '气候敏感性', value: `${this.model.constants.climateSensitivity}°C` }
        ];

        metricsEl.innerHTML = metrics.map(m => `
            <div class="metric-row">
                <span>${m.label}</span>
                <span class="metric-value">${m.value}</span>
            </div>
        `).join('');
    }

    exportReport() {
        if (Object.keys(this.results).length === 0) {
            alert('请先运行测试以生成报告');
            return;
        }

        const report = this.model.exportTestReport(this.results);
        
        const blob = new Blob([report], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `climate-model-test-report-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        alert('测试报告已导出！');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const testRunner = new TestRunner();
    window.testRunner = testRunner;
});
