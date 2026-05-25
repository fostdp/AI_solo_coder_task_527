class ClimateSimulation {
    constructor() {
        this.canvas = document.getElementById('simulationCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.isRunning = false;
        this.animationId = null;
        
        this.greenhouseGas = 400;
        this.baseTemperature = 15.0;
        this.currentTemperature = 15.0;
        
        this.ensoPhase = 'neutral';
        this.ensoIntensity = 0;
        this.ensoPhaseSpeed = 0.02;
        this.walkerCirculationCells = [];
        this.ensoOceanTemps = [];
        
        this.seaIceCoverage = 0.15;
        this.seaIceCoverage_N = 0.15;
        this.seaIceCoverage_S = 0.15;
        this.albedoFeedback = 0;
        this.albedoStrength = 0;
        this.seasonalCycle = 0;
        this.iceAlbedo_Nonlinear = 0;
        this.iceAgeDistribution = [];
        
        this.currentScenario = 'custom';
        this.rcpScenarios = {
            rcp26: { gas: 420, temp: 1.0, desc: 'RCP 2.6 - 低排放', color: '#4ade80' },
            rcp45: { gas: 540, temp: 1.8, desc: 'RCP 4.5 - 中低排放', color: '#60a5fa' },
            rcp60: { gas: 670, temp: 2.2, desc: 'RCP 6.0 - 中排放', color: '#fbbf24' },
            rcp85: { gas: 936, temp: 3.7, desc: 'RCP 8.5 - 高排放', color: '#ef4444' },
            custom: { gas: 400, temp: 1.2, desc: '自定义情景', color: '#a855f7' }
        };
        this.showScenarioComparison = false;
        this.scenarioAnimationTime = 0;
        this.historicalData = {
            years: [],
            temperatures: [],
            emissions: []
        };
        this.showHistoricalChart = false;
        
        this.windZones = [];
        this.currents = [];
        this.particles = [];
        this.iceParticles = [];
        
        this.initCanvas();
        this.initWindZones();
        this.initCurrents();
        this.initParticles();
        this.initIceParticles();
        this.initEnsoOceanTemps();
        this.initWalkerCirculation();
        this.initIceAgeDistribution();
        this.initHistoricalData();
        this.bindEvents();
        this.render();
    }
    
    initCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        this.width = this.canvas.width;
        this.height = this.canvas.height;
    }
    
    initWindZones() {
        this.windZones = [
            { lat: -75, lat2: -60, direction: 'E', speed: 1.5, name: '极地东风带(南)' },
            { lat: -60, lat2: -30, direction: 'W', speed: 2, name: '西风带(南)' },
            { lat: -30, lat2: 0, direction: 'E', speed: 1.8, name: '东南信风带' },
            { lat: 0, lat2: 30, direction: 'E', speed: 1.8, name: '东北信风带' },
            { lat: 30, lat2: 60, direction: 'W', speed: 2, name: '西风带(北)' },
            { lat: 60, lat2: 75, direction: 'E', speed: 1.5, name: '极地东风带(北)' }
        ];
    }
    
    initCurrents() {
        this.currents = [
            { name: '北大西洋暖流', type: 'warm', points: this.createCurrentPath(-70, 25, -10, 60, 3) },
            { name: '墨西哥湾暖流', type: 'warm', points: this.createCurrentPath(-85, 20, -60, 40, 2) },
            { name: '加那利寒流', type: 'cold', points: this.createCurrentPath(-15, 35, -25, 10, 2) },
            { name: '巴西暖流', type: 'warm', points: this.createCurrentPath(-35, -10, -45, -40, 2) },
            { name: '本格拉寒流', type: 'cold', points: this.createCurrentPath(10, -20, 5, -35, 2) },
            { name: '厄加勒斯暖流', type: 'warm', points: this.createCurrentPath(30, -30, 60, -40, 2) },
            { name: '西风漂流', type: 'cold', points: this.createCircumpolarPath(-50, 3) },
            { name: '北太平洋暖流', type: 'warm', points: this.createCurrentPath(140, 35, 160, 50, 2) },
            { name: '日本暖流', type: 'warm', points: this.createCurrentPath(125, 20, 150, 40, 2) },
            { name: '加利福尼亚寒流', type: 'cold', points: this.createCurrentPath(-120, 30, -130, 15, 2) },
            { name: '东澳大利亚暖流', type: 'warm', points: this.createCurrentPath(155, -25, 170, -45, 2) },
            { name: '秘鲁寒流', type: 'cold', points: this.createCurrentPath(-75, -15, -85, -35, 2) },
            { name: '赤道洋流', type: 'warm', points: this.createCurrentPath(-150, 0, -90, 0, 2) }
        ];
    }
    
    createCurrentPath(lon1, lat1, lon2, lat2, segments) {
        const points = [];
        for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            points.push({
                lon: lon1 + (lon2 - lon1) * t,
                lat: lat1 + (lat2 - lat1) * t + Math.sin(t * Math.PI) * 10
            });
        }
        return points;
    }
    
    createCircumpolarPath(lat, segments) {
        const points = [];
        for (let i = 0; i <= segments * 12; i++) {
            const t = i / (segments * 12);
            points.push({
                lon: -180 + t * 360,
                lat: lat + Math.sin(t * Math.PI * 4) * 5
            });
        }
        return points;
    }
    
    initParticles() {
        this.particles = [];
        for (let i = 0; i < 100; i++) {
            this.particles.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                type: Math.random() > 0.5 ? 'warm' : 'cold',
                age: Math.random() * 100
            });
        }
    }
    
    initIceParticles() {
        this.iceParticles = [];
        for (let i = 0; i < 60; i++) {
            const lat = 70 + Math.random() * 15;
            const hem = Math.random() > 0.5 ? 1 : -1;
            const pos = this.latLonToXY(Math.random() * 360 - 180, lat * hem);
            this.iceParticles.push({
                x: pos.x,
                y: pos.y,
                size: 3 + Math.random() * 5,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.1,
                phase: Math.random() * Math.PI * 2
            });
        }
    }
    
    initEnsoOceanTemps() {
        this.ensoOceanTemps = [];
        const resolution = 20;
        for (let lat = -20; lat <= 20; lat += resolution / 4) {
            for (let lon = -180; lon <= -80; lon += resolution) {
                this.ensoOceanTemps.push({
                    lon: lon + Math.random() * resolution / 2,
                    lat: lat + Math.random() * resolution / 4,
                    baseTemp: 26 + Math.random() * 3,
                    anomaly: 0,
                    phase: Math.random() * Math.PI * 2
                });
            }
        }
    }
    
    initWalkerCirculation() {
        this.walkerCirculationCells = [];
        const cellPositions = [
            { lon: -150, name: '太平洋上升' },
            { lon: -90, name: '南美下沉' },
            { lon: -30, name: '大西洋上升' },
            { lon: 30, name: '非洲下沉' },
            { lon: 90, name: '印度洋上升' },
            { lon: 150, name: '印尼下沉' }
        ];
        
        cellPositions.forEach(pos => {
            this.walkerCirculationCells.push({
                lon: pos.lon,
                lat: 0,
                name: pos.name,
                strength: 1,
                particles: []
            });
        });
    }
    
    initIceAgeDistribution() {
        this.iceAgeDistribution = [];
        for (let i = 0; i < 50; i++) {
            this.iceAgeDistribution.push({
                age: Math.random() * 5,
                thickness: 0.5 + Math.random() * 2.5,
                meltRate: 0,
                hemisphere: Math.random() > 0.5 ? 'N' : 'S'
            });
        }
    }
    
    initHistoricalData() {
        for (let year = 1850; year <= 2024; year += 5) {
            this.historicalData.years.push(year);
            const progress = (year - 1850) / 174;
            this.historicalData.temperatures.push(-0.2 + progress * 1.2 + Math.random() * 0.1);
            this.historicalData.emissions.push(progress * 10);
        }
    }
    
    drawScenarioComparison() {
        if (!this.showScenarioComparison) return;
        
        const time = Date.now() / 1000;
        const chartX = 20;
        const chartY = 80;
        const chartWidth = 200;
        const chartHeight = 150;
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        this.ctx.fillRect(chartX, chartY, chartWidth, chartHeight);
        
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        this.ctx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
            const y = chartY + (chartHeight / 5) * i;
            this.ctx.beginPath();
            this.ctx.moveTo(chartX, y);
            this.ctx.lineTo(chartX + chartWidth, y);
            this.ctx.stroke();
            
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            this.ctx.font = '8px Arial';
            this.ctx.textAlign = 'right';
            this.ctx.fillText(`${i}°C`, chartX - 3, y + 3);
        }
        
        const scenarios = ['rcp26', 'rcp45', 'rcp60', 'rcp85'];
        const barWidth = (chartWidth - 40) / (scenarios.length + 1);
        
        const currentTempDiff = this.currentTemperature - this.baseTemperature;
        const allScenarios = [...scenarios, 'current'];
        
        allScenarios.forEach((key, index) => {
            let scenario, tempValue, label;
            
            if (key === 'current') {
                scenario = { color: '#fbbf24' };
                tempValue = currentTempDiff;
                label = '当前';
            } else {
                scenario = this.rcpScenarios[key];
                tempValue = scenario.temp;
                label = key.replace('rcp', '');
            }
            
            const maxTemp = 5;
            const normalizedTemp = Math.min(tempValue, maxTemp);
            const barHeight = (normalizedTemp / maxTemp) * (chartHeight - 40);
            const x = chartX + 25 + index * barWidth;
            const y = chartY + chartHeight - 20 - barHeight;
            
            const pulse = 1 + 0.05 * Math.sin(time * 3 + index);
            
            this.ctx.fillStyle = scenario.color;
            this.ctx.shadowColor = scenario.color;
            this.ctx.shadowBlur = key === 'current' ? 8 * pulse : 3;
            this.ctx.fillRect(x + 4, y, barWidth - 8, barHeight);
            this.ctx.shadowBlur = 0;
            
            this.ctx.fillStyle = 'white';
            this.ctx.font = key === 'current' ? 'bold 8px Arial' : '8px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(label, x + barWidth / 2, chartY + chartHeight - 5);
            
            this.ctx.fillStyle = key === 'current' ? '#fbbf24' : 'white';
            this.ctx.font = key === 'current' ? 'bold 9px Arial' : '8px Arial';
            this.ctx.fillText(`${tempValue.toFixed(1)}°C`, x + barWidth / 2, y - 5);
        });
        
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 11px Arial';
        this.ctx.textAlign = 'left';
        this.ctx.fillText('排放情景对比', chartX + 10, chartY + 20);
        
        this.ctx.font = '8px Arial';
        this.ctx.fillStyle = '#fbbf24';
        this.ctx.fillText(`当前: ${this.greenhouseGas} ppm CO₂`, chartX + 10, chartY + 33);
    }
    
    drawHistoricalTrend() {
        if (!this.showHistoricalChart) return;
        
        const chartX = this.width - 220;
        const chartY = 80;
        const chartWidth = 200;
        const chartHeight = 150;
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(chartX, chartY, chartWidth, chartHeight);
        
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        this.ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
            const y = chartY + (chartHeight / 4) * i;
            this.ctx.beginPath();
            this.ctx.moveTo(chartX, y);
            this.ctx.lineTo(chartX + chartWidth, y);
            this.ctx.stroke();
        }
        
        const gradient = this.ctx.createLinearGradient(0, 0, 0, 1);
        gradient.addColorStop(0, 'rgba(100, 200, 255, 0.8)');
        gradient.addColorStop(1, 'rgba(255, 100, 100, 0.8)');
        
        this.ctx.beginPath();
        this.historicalData.years.forEach((year, index) => {
            const x = chartX + 20 + (index / (this.historicalData.years.length - 1)) * (chartWidth - 40);
            const temp = this.historicalData.temperatures[index];
            const y = chartY + chartHeight / 2 - (temp / 1.5) * (chartHeight / 2);
            
            if (index === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        });
        this.ctx.strokeStyle = gradient;
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 11px Arial';
        this.ctx.textAlign = 'left';
        this.ctx.fillText('历史温度趋势', chartX + 10, chartY + 20);
        this.ctx.font = '9px Arial';
        this.ctx.fillText('1850-2024', chartX + 10, chartY + 35);
    }
    
    updateScenarioAnimation() {
        if (this.showScenarioComparison || this.showHistoricalChart) {
            this.scenarioAnimationTime += 0.01;
        }
    }
    
    latLonToXY(lon, lat) {
        const x = ((lon + 180) / 360) * this.width;
        const y = ((90 - lat) / 180) * this.height;
        return { x, y };
    }
    
    bindEvents() {
        const gasSlider = document.getElementById('gasSlider');
        const gasValue = document.getElementById('gasValue');
        const scenarioSelect = document.getElementById('scenarioSelect');
        const ensoSelect = document.getElementById('ensoSelect');
        const albedoSlider = document.getElementById('albedoSlider');
        const albedoValue = document.getElementById('albedoValue');
        
        this.updateUI = () => {
            gasSlider.value = this.greenhouseGas;
            gasValue.textContent = this.greenhouseGas;
            scenarioSelect.value = this.currentScenario;
            ensoSelect.value = this.ensoPhase;
            albedoSlider.value = this.albedoStrength;
            albedoValue.textContent = this.albedoStrength;
            this.updateTemperature();
        };
        
        gasSlider.addEventListener('input', (e) => {
            this.greenhouseGas = parseInt(e.target.value);
            gasValue.textContent = this.greenhouseGas;
            this.currentScenario = 'custom';
            scenarioSelect.value = 'custom';
            this.updateTemperature();
        });
        
        scenarioSelect.addEventListener('change', (e) => {
            this.currentScenario = e.target.value;
            if (this.rcpScenarios[this.currentScenario]) {
                const scenario = this.rcpScenarios[this.currentScenario];
                this.greenhouseGas = scenario.gas;
                gasSlider.value = scenario.gas;
                gasValue.textContent = scenario.gas;
                this.updateTemperature();
            }
        });
        
        ensoSelect.addEventListener('change', (e) => {
            this.ensoPhase = e.target.value;
            this.updateTemperature();
        });
        
        albedoSlider.addEventListener('input', (e) => {
            this.albedoStrength = parseInt(e.target.value);
            albedoValue.textContent = this.albedoStrength;
            this.updateTemperature();
        });
        
        const scenarioChartBtn = document.getElementById('scenarioChartBtn');
        const historicalChartBtn = document.getElementById('historicalChartBtn');
        
        if (scenarioChartBtn) {
            scenarioChartBtn.addEventListener('click', () => {
                this.showScenarioComparison = !this.showScenarioComparison;
                scenarioChartBtn.textContent = this.showScenarioComparison ? '隐藏对比' : '显示对比';
                scenarioChartBtn.classList.toggle('active', this.showScenarioComparison);
            });
        }
        
        if (historicalChartBtn) {
            historicalChartBtn.addEventListener('click', () => {
                this.showHistoricalChart = !this.showHistoricalChart;
                historicalChartBtn.textContent = this.showHistoricalChart ? '隐藏趋势' : '显示趋势';
                historicalChartBtn.classList.toggle('active', this.showHistoricalChart);
            });
        }
        
        document.getElementById('startBtn').addEventListener('click', () => this.start());
        document.getElementById('pauseBtn').addEventListener('click', () => this.pause());
        document.getElementById('resetBtn').addEventListener('click', () => this.reset());
        document.getElementById('saveBtn').addEventListener('click', () => this.saveRecord());
        
        window.addEventListener('resize', () => {
            this.initCanvas();
            this.initIceParticles();
        });
    }
    
    updateTemperature() {
        const time = Date.now() / 1000;
        this.seasonalCycle = Math.sin(time * 0.1);
        
        const preIndustrial = 280;
        const climateSensitivity = 3.0;
        
        let forcing = 5.35 * Math.log(this.greenhouseGas / preIndustrial);
        let tempChange = climateSensitivity * (forcing / 3.7);
        
        let ensoTempEffect = 0;
        if (this.ensoPhase === 'elnino') {
            ensoTempEffect = 0.5;
            this.ensoIntensity = 1;
        } else if (this.ensoPhase === 'lanina') {
            ensoTempEffect = -0.3;
            this.ensoIntensity = -1;
        } else {
            this.ensoIntensity = 0;
        }
        tempChange += ensoTempEffect;
        
        const seasonalEffect = 0.15 * this.seasonalCycle;
        
        const baseIceCoverage = 0.15;
        const iceLossPerDegree = 0.03;
        const minIceCoverage = 0.005;
        
        const arcticAmplification = 2.5;
        const antarcticAmplification = 1.5;
        
        this.seaIceCoverage_N = Math.max(minIceCoverage, 
            baseIceCoverage - tempChange * iceLossPerDegree * arcticAmplification + seasonalEffect * 0.02);
        this.seaIceCoverage_S = Math.max(minIceCoverage, 
            baseIceCoverage - tempChange * iceLossPerDegree * antarcticAmplification - seasonalEffect * 0.02);
        this.seaIceCoverage = (this.seaIceCoverage_N + this.seaIceCoverage_S) / 2;
        
        this.iceAgeDistribution.forEach(ice => {
            const hemFactor = ice.hemisphere === 'N' ? arcticAmplification : antarcticAmplification;
            ice.meltRate = tempChange * 0.1 * hemFactor * (1 - ice.thickness / 3);
            ice.thickness = Math.max(0.1, ice.thickness - ice.meltRate * 0.01);
            ice.age += 0.001;
        });
        
        const baseAlbedo = 0.3;
        const openOceanAlbedo = 0.06;
        const iceAlbedo = 0.7;
        const meltPondAlbedo = 0.4;
        
        const meltPondFraction = Math.min(0.4, tempChange * 0.05);
        const effectiveIceAlbedo = iceAlbedo * (1 - meltPondFraction) + meltPondAlbedo * meltPondFraction;
        
        const iceCoverage_N = Math.max(0, this.seaIceCoverage_N);
        const iceCoverage_S = Math.max(0, this.seaIceCoverage_S);
        const avgIceCoverage = (iceCoverage_N + iceCoverage_S) / 2;
        
        let effectiveAlbedo_N, effectiveAlbedo_S;
        if (iceCoverage_N <= 0.005) {
            effectiveAlbedo_N = openOceanAlbedo;
        } else {
            effectiveAlbedo_N = baseAlbedo + (iceCoverage_N * (effectiveIceAlbedo - openOceanAlbedo));
        }
        
        if (iceCoverage_S <= 0.005) {
            effectiveAlbedo_S = openOceanAlbedo;
        } else {
            effectiveAlbedo_S = baseAlbedo + (iceCoverage_S * (effectiveIceAlbedo - openOceanAlbedo));
        }
        
        const effectiveAlbedo = (effectiveAlbedo_N + effectiveAlbedo_S) / 2;
        const albedoChange = baseAlbedo - effectiveAlbedo;
        
        this.iceAlbedo_Nonlinear = albedoChange * (1 + tempChange * 0.1);
        
        const solarConstant = 342;
        const albedoForcing = this.iceAlbedo_Nonlinear * solarConstant * (this.albedoStrength / 100);
        this.albedoFeedback = climateSensitivity * (albedoForcing / 3.7);
        
        tempChange += this.albedoFeedback + seasonalEffect;
        
        this.effectiveAlbedo = effectiveAlbedo;
        
        forcing = 5.35 * Math.log(this.greenhouseGas / preIndustrial) + albedoForcing;
        
        this.currentTemperature = this.baseTemperature + tempChange;
        
        document.getElementById('tempValue').textContent = this.currentTemperature.toFixed(1) + '°C';
        document.getElementById('tempChange').textContent = (tempChange >= 0 ? '+' : '') + tempChange.toFixed(2) + '°C';
        document.getElementById('iceCoverage').textContent = (this.seaIceCoverage * 100).toFixed(1) + '%';
        document.getElementById('albedoEffect').textContent = (this.albedoFeedback >= 0 ? '+' : '') + this.albedoFeedback.toFixed(2) + '°C';
        
        const ensoLabels = { neutral: '正常', elnino: '厄尔尼诺', lanina: '拉尼娜' };
        document.getElementById('ensoStatus').textContent = ensoLabels[this.ensoPhase];
        
        const tempDiff = tempChange;
        if (tempDiff < 1) {
            document.getElementById('currentStrength').textContent = '正常';
        } else if (tempDiff < 2) {
            document.getElementById('currentStrength').textContent = '减弱';
        } else if (tempDiff < 3) {
            document.getElementById('currentStrength').textContent = '显著减弱';
        } else {
            document.getElementById('currentStrength').textContent = '严重紊乱';
        }
        
        this.updateScenarioCards(tempChange);
    }
    
    updateScenarioCards(tempChange) {
        const currentScenarioTempEl = document.getElementById('currentScenarioTemp');
        const currentScenarioGasEl = document.getElementById('currentScenarioGas');
        
        if (currentScenarioTempEl) {
            currentScenarioTempEl.textContent = (tempChange >= 0 ? '+' : '') + tempChange.toFixed(1) + '°C';
        }
        if (currentScenarioGasEl) {
            currentScenarioGasEl.textContent = this.greenhouseGas + ' ppm';
        }
        
        const scenarios = ['rcp26', 'rcp45', 'rcp60', 'rcp85'];
        let closestScenario = null;
        let minDiff = Infinity;
        
        scenarios.forEach(scenario => {
            const scenarioData = this.rcpScenarios[scenario];
            const diff = Math.abs(tempChange - scenarioData.temp);
            if (diff < minDiff) {
                minDiff = diff;
                closestScenario = scenario;
            }
            
            const card = document.getElementById('scenario-' + scenario);
            if (card) {
                const tempEl = card.querySelector('.scenario-temp');
                if (tempEl) {
                    tempEl.textContent = '+' + scenarioData.temp + '°C';
                }
                const gasEl = card.querySelector('.scenario-gas');
                if (gasEl) {
                    gasEl.textContent = scenarioData.gas + ' ppm';
                }
            }
        });
        
        scenarios.forEach(scenario => {
            const card = document.getElementById('scenario-' + scenario);
            if (card) {
                if (scenario === closestScenario && minDiff < 0.5) {
                    card.classList.add('active');
                } else {
                    card.classList.remove('active');
                }
            }
        });
        
        const currentCard = document.getElementById('scenario-current');
        if (currentCard) {
            currentCard.classList.add('active');
        }
    }
    
    drawMap() {
        this.ctx.fillStyle = '#1a3d6f';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        
        for (let lat = -60; lat <= 60; lat += 30) {
            const y = this.latLonToXY(0, lat).y;
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }
        
        for (let lon = -180; lon <= 180; lon += 30) {
            const x = this.latLonToXY(lon, 0).x;
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }
        
        this.drawContinents();
    }
    
    drawContinents() {
        this.ctx.fillStyle = '#2d6a4f';
        this.ctx.strokeStyle = '#40916c';
        this.ctx.lineWidth = 2;
        
        this.drawContinent(150, 80, 200, 150);
        this.drawContinent(180, 220, 120, 180);
        this.drawContinent(480, 60, 180, 160);
        this.drawContinent(420, 250, 100, 130);
        this.drawContinent(560, 280, 150, 200);
        this.drawContinent(620, 80, 80, 100);
        this.drawContinent(700, 100, 140, 220);
    }
    
    drawContinent(x, y, w, h) {
        this.ctx.beginPath();
        this.ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();
    }
    
    drawEnsoZone() {
        const time = Date.now() / 1000;
        
        if (this.ensoPhase === 'neutral') return;
        
        const intensity = Math.abs(this.ensoIntensity);
        const isElNino = this.ensoPhase === 'elnino';
        
        this.drawOceanTemperatureAnomaly(time, intensity, isElNino);
        this.drawWalkerCirculation(time, intensity, isElNino);
        this.drawNiño34Box(time, intensity, isElNino);
    }
    
    drawOceanTemperatureAnomaly(time, intensity, isElNino) {
        this.ensoOceanTemps.forEach(point => {
            const pos = this.latLonToXY(point.lon, point.lat);
            
            const distFromCenter = Math.abs(point.lon - (-145)) / 50;
            const latFactor = 1 - Math.abs(point.lat) / 25;
            const localIntensity = intensity * (1 - distFromCenter * 0.5) * latFactor;
            
            const anomaly = (isElNino ? 1 : -1) * localIntensity * (2 + Math.sin(time + point.phase));
            
            let color;
            if (anomaly > 0) {
                const r = Math.min(255, 200 + anomaly * 30);
                const g = Math.max(0, 150 - anomaly * 25);
                const b = Math.max(0, 100 - anomaly * 30);
                color = { r, g, b };
            } else {
                const r = Math.max(0, 100 + anomaly * 20);
                const g = Math.max(0, 150 - anomaly * 10);
                const b = Math.min(255, 200 - anomaly * 25);
                color = { r, g, b };
            }
            
            const size = 4 + Math.abs(anomaly) * 2;
            const alpha = 0.4 + 0.2 * Math.sin(time * 2 + point.phase);
            
            this.ctx.beginPath();
            this.ctx.arc(pos.x, pos.y, size * localIntensity, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha * localIntensity})`;
            this.ctx.fill();
        });
    }
    
    drawWalkerCirculation(time, intensity, isElNino) {
        const baseY = this.latLonToXY(0, 0).y;
        
        this.walkerCirculationCells.forEach((cell, index) => {
            const pos = this.latLonToXY(cell.lon, 0);
            
            let cellStrength = intensity;
            if (isElNino) {
                if (cell.name.includes('太平洋')) cellStrength *= 0.3;
                if (cell.name.includes('印尼')) cellStrength *= 0.2;
            } else {
                if (cell.name.includes('太平洋')) cellStrength *= 1.5;
                if (cell.name.includes('南美')) cellStrength *= 0.5;
            }
            
            const isRising = cell.name.includes('上升');
            const arrowCount = 3;
            
            for (let i = 0; i < arrowCount; i++) {
                const offsetY = (i - 1) * 20;
                const animOffset = Math.sin(time * 2 + i) * 5;
                
                this.ctx.beginPath();
                if (isRising) {
                    this.ctx.moveTo(pos.x + animOffset, baseY + offsetY);
                    this.ctx.lineTo(pos.x + animOffset, baseY + offsetY - 30 * cellStrength);
                } else {
                    this.ctx.moveTo(pos.x + animOffset, baseY + offsetY - 30 * cellStrength);
                    this.ctx.lineTo(pos.x + animOffset, baseY + offsetY);
                }
                
                this.ctx.strokeStyle = isElNino ? 
                    `rgba(244, 162, 97, ${0.6 * cellStrength})` :
                    `rgba(0, 180, 216, ${0.6 * cellStrength})`;
                this.ctx.lineWidth = 2;
                this.ctx.stroke();
                
                const arrowY = isRising ? baseY + offsetY - 30 * cellStrength : baseY + offsetY;
                this.drawArrowHead(pos.x + animOffset, arrowY, isRising ? -1 : 1, cellStrength, isElNino);
            }
            
            if (index < this.walkerCirculationCells.length - 1) {
                const nextCell = this.walkerCirculationCells[index + 1];
                const nextPos = this.latLonToXY(nextCell.lon, 0);
                
                this.drawHorizontalFlow(pos.x, nextPos.x, baseY, time, cellStrength, isElNino);
            }
        });
    }
    
    drawArrowHead(x, y, direction, intensity, isElNino) {
        const size = 6 * intensity;
        this.ctx.beginPath();
        this.ctx.moveTo(x, y + direction * size);
        this.ctx.lineTo(x - size, y);
        this.ctx.lineTo(x + size, y);
        this.ctx.closePath();
        this.ctx.fillStyle = isElNino ? 
            `rgba(244, 162, 97, ${0.8 * intensity})` :
            `rgba(0, 180, 216, ${0.8 * intensity})`;
        this.ctx.fill();
    }
    
    drawHorizontalFlow(x1, x2, y, time, intensity, isElNino) {
        const segments = 8;
        const segmentLength = (x2 - x1) / segments;
        
        for (let i = 0; i < segments; i++) {
            const startX = x1 + i * segmentLength;
            const animOffset = Math.sin(time * 3 + i) * 3;
            
            this.ctx.beginPath();
            this.ctx.moveTo(startX, y + animOffset - 15);
            this.ctx.lineTo(startX + segmentLength * 0.7, y + animOffset - 15);
            this.ctx.moveTo(startX + segmentLength * 0.3, y + animOffset + 15);
            this.ctx.lineTo(startX + segmentLength, y + animOffset + 15);
            
            this.ctx.strokeStyle = isElNino ? 
                `rgba(244, 162, 97, ${0.4 * intensity})` :
                `rgba(0, 180, 216, ${0.4 * intensity})`;
            this.ctx.lineWidth = 1.5;
            this.ctx.stroke();
        }
    }
    
    drawNiño34Box(time, intensity, isElNino) {
        const nino34 = {
            lon1: -170,
            lon2: -120,
            lat1: -5,
            lat2: 5
        };
        
        const p1 = this.latLonToXY(nino34.lon1, nino34.lat2);
        const p2 = this.latLonToXY(nino34.lon2, nino34.lat1);
        
        const pulse = 0.2 + 0.1 * Math.sin(time * 2);
        const color = isElNino ? { r: 244, g: 162, b: 97 } : { r: 0, g: 180, b: 216 };
        
        this.ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${0.8 * intensity})`;
        this.ctx.lineWidth = 3;
        this.ctx.setLineDash([8, 4]);
        this.ctx.strokeRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
        this.ctx.setLineDash([]);
        
        this.ctx.fillStyle = `rgba(255, 255, 255, ${0.9 * intensity})`;
        this.ctx.font = 'bold 12px Arial';
        this.ctx.fillText('Niño 3.4', (p1.x + p2.x) / 2 - 25, p1.y - 8);
    }
    
    drawSeaIce() {
        const time = Date.now() / 1000;
        
        [1, -1].forEach(hemisphere => {
            const coverage = hemisphere === 1 ? this.seaIceCoverage_N : this.seaIceCoverage_S;
            const iceAlpha = coverage / 0.15;
            const baseIceEdge = 60 + 15 * (1 - iceAlpha);
            const seasonalShift = this.seasonalCycle * 5 * hemisphere;
            const iceEdge = baseIceEdge + seasonalShift;
            
            const startY = this.latLonToXY(0, iceEdge * hemisphere).y;
            const endY = hemisphere === 1 ? 0 : this.height;
            
            this.drawHemisphericIce(startY, endY, iceAlpha, coverage, hemisphere, time);
            this.drawMeltPonds(startY, endY, coverage, time);
            this.drawIceEdgeWaves(startY, iceEdge, hemisphere, time);
        });
        
        this.drawIceParticleAnimation(time);
        this.drawAlbedoReflection(time);
        this.drawIceAgeIndicators(time);
    }
    
    drawHemisphericIce(startY, endY, iceAlpha, coverage, hemisphere, time) {
        if (coverage <= 0.005) {
            const isNorth = hemisphere === 1;
            const labelY = isNorth ? 25 : this.height - 25;
            this.ctx.fillStyle = 'rgba(239, 68, 68, 0.9)';
            this.ctx.font = 'bold 11px Arial';
            this.ctx.fillText(isNorth ? '北极无冰' : '南极无冰', this.width / 2 - 25, labelY);
            this.ctx.fillStyle = 'rgba(239, 68, 68, 0.7)';
            this.ctx.font = '9px Arial';
            this.ctx.fillText('反照率已更新', this.width / 2 - 25, labelY + 12);
            return;
        }
        
        const gradient = this.ctx.createLinearGradient(0, startY, 0, endY);
        const isNorth = hemisphere === 1;
        
        const baseColor = isNorth ? 
            { r: 180, g: 220, b: 255 } : 
            { r: 200, g: 230, b: 240 };
        
        gradient.addColorStop(0, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0)`);
        gradient.addColorStop(0.3, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, ${0.2 * iceAlpha})`);
        gradient.addColorStop(0.7, `rgba(220, 240, 255, ${0.4 * iceAlpha})`);
        gradient.addColorStop(1, `rgba(255, 255, 255, ${0.6 * iceAlpha})`);
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, Math.min(startY, endY), this.width, Math.abs(endY - startY));
        
        const labelY = isNorth ? endY + 25 : endY - 15;
        this.ctx.fillStyle = `rgba(255, 255, 255, ${0.8 * iceAlpha})`;
        this.ctx.font = '11px Arial';
        this.ctx.fillText(isNorth ? '北极' : '南极', this.width / 2 - 15, labelY);
        this.ctx.fillText(`${(coverage * 100).toFixed(0)}%`, this.width / 2 - 15, labelY + 14);
    }
    
    drawMeltPonds(startY, endY, coverage, time) {
        const meltPondCount = Math.floor(20 * coverage);
        
        for (let i = 0; i < meltPondCount; i++) {
            const x = Math.random() * this.width;
            const y = Math.min(startY, endY) + Math.random() * Math.abs(endY - startY) * 0.5;
            const size = 3 + Math.random() * 5;
            const phase = Math.sin(time * 1.5 + i) * 0.3 + 0.7;
            
            this.ctx.beginPath();
            this.ctx.ellipse(x, y, size, size * 0.6, Math.random(), 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(70, 130, 180, ${0.4 * phase * (1 - coverage / 0.15)})`;
            this.ctx.fill();
        }
    }
    
    drawIceEdgeWaves(startY, iceEdge, hemisphere, time) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, startY);
        
        for (let x = 0; x <= this.width; x += 10) {
            const waveY = startY + Math.sin(x / 50 + time * 2) * 3 * hemisphere;
            this.ctx.lineTo(x, waveY);
        }
        
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }
    
    drawIceParticleAnimation(time) {
        this.iceParticles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.phase += 0.02;
            
            if (p.x < 0) p.x = this.width;
            if (p.x > this.width) p.x = 0;
            
            const isNorth = p.y < this.height / 2;
            const coverage = isNorth ? this.seaIceCoverage_N : this.seaIceCoverage_S;
            const localIceAlpha = coverage / 0.15;
            
            const pulseSize = p.size * (0.8 + 0.4 * Math.sin(p.phase));
            
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, pulseSize * localIceAlpha, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(200, 230, 255, ${0.7 * localIceAlpha})`;
            this.ctx.fill();
            
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, pulseSize * localIceAlpha * 0.5, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(255, 255, 255, ${0.9 * localIceAlpha})`;
            this.ctx.fill();
        });
    }
    
    drawAlbedoReflection(time) {
        if (this.albedoStrength > 0) {
            const reflectIntensity = this.albedoStrength / 100;
            
            [1, -1].forEach(hemisphere => {
                const coverage = hemisphere === 1 ? this.seaIceCoverage_N : this.seaIceCoverage_S;
                const centerY = hemisphere === 1 ? 50 : this.height - 50;
                
                const rayCount = Math.floor(8 * coverage / 0.15);
                for (let i = 0; i < rayCount; i++) {
                    const angle = (i / rayCount) * Math.PI + time;
                    const rayLength = 30 + 20 * Math.sin(time * 2 + i);
                    const startX = this.width * (0.15 + i * (0.7 / rayCount));
                    
                    this.ctx.beginPath();
                    this.ctx.moveTo(startX, centerY);
                    this.ctx.lineTo(
                        startX + Math.cos(angle) * rayLength * reflectIntensity,
                        centerY + Math.sin(angle * hemisphere) * rayLength * reflectIntensity
                    );
                    this.ctx.strokeStyle = `rgba(255, 255, 200, ${0.3 * reflectIntensity * (coverage / 0.15)})`;
                    this.ctx.lineWidth = 2;
                    this.ctx.stroke();
                }
            });
        }
    }
    
    drawIceAgeIndicators(time) {
        const youngIce = this.iceAgeDistribution.filter(ice => ice.age < 1).length;
        const oldIce = this.iceAgeDistribution.filter(ice => ice.age >= 3).length;
        
        if (youngIce > 0) {
            this.ctx.fillStyle = 'rgba(100, 200, 255, 0.6)';
            this.ctx.font = '10px Arial';
            this.ctx.fillText(`一年冰: ${youngIce}`, 20, 30);
        }
        
        if (oldIce > 0) {
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            this.ctx.fillText(`多年冰: ${oldIce}`, 20, 45);
        }
    }
    
    drawWindZones() {
        const time = Date.now() / 1000;
        const tempEffect = (this.currentTemperature - this.baseTemperature) / 5;
        
        this.windZones.forEach((zone, index) => {
            const y1 = this.latLonToXY(0, zone.lat).y;
            const y2 = this.latLonToXY(0, zone.lat2).y;
            
            const gradient = this.ctx.createLinearGradient(0, y1, 0, y2);
            gradient.addColorStop(0, 'rgba(144, 190, 109, 0.1)');
            gradient.addColorStop(0.5, 'rgba(144, 190, 109, 0.2)');
            gradient.addColorStop(1, 'rgba(144, 190, 109, 0.1)');
            
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(0, y1, this.width, y2 - y1);
            
            this.ctx.strokeStyle = 'rgba(144, 190, 109, 0.6)';
            this.ctx.lineWidth = 2;
            
            const arrowCount = 8;
            for (let i = 0; i < arrowCount; i++) {
                const x = (i + 0.5) * (this.width / arrowCount);
                const y = (y1 + y2) / 2 + Math.sin(time * 2 + i) * 10;
                
                let direction = zone.direction;
                let localSpeed = zone.speed * (1 + tempEffect * 0.5);
                
                if (this.ensoPhase === 'elnino' && zone.lat >= -15 && zone.lat <= 15) {
                    direction = direction === 'E' ? 'W' : 'E';
                    localSpeed *= 0.7;
                }
                
                this.drawArrow(x, y, direction, localSpeed);
            }
        });
    }
    
    drawArrow(x, y, direction, speed) {
        const length = 15 + speed * 5;
        const angle = direction === 'E' ? 0 : Math.PI;
        
        this.ctx.beginPath();
        this.ctx.moveTo(x - Math.cos(angle) * length / 2, y);
        this.ctx.lineTo(x + Math.cos(angle) * length / 2, y);
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(x + Math.cos(angle) * length / 2, y);
        this.ctx.lineTo(x + Math.cos(angle) * length / 2 - 8, y - 5);
        this.ctx.moveTo(x + Math.cos(angle) * length / 2, y);
        this.ctx.lineTo(x + Math.cos(angle) * length / 2 - 8, y + 5);
        this.ctx.stroke();
    }
    
    drawCurrents() {
        const time = Date.now() / 1000;
        const tempEffect = (this.currentTemperature - this.baseTemperature) / 5;
        const allArrowPositions = [];
        
        this.currents.forEach(current => {
            if (current.points.length < 2) return;
            
            this.ctx.beginPath();
            const start = this.latLonToXY(current.points[0].lon, current.points[0].lat);
            this.ctx.moveTo(start.x, start.y);
            
            for (let i = 1; i < current.points.length; i++) {
                const pt = this.latLonToXY(current.points[i].lon, current.points[i].lat);
                this.ctx.lineTo(pt.x, pt.y);
            }
            
            let intensityMod = 1 - tempEffect * 0.1;
            if (this.ensoPhase !== 'neutral' && current.name === '赤道洋流') {
                intensityMod *= this.ensoPhase === 'elnino' ? 0.5 : 1.3;
            }
            
            const color = current.type === 'warm' ? 
                `rgba(255, 107, 107, ${0.6 * intensityMod})` : 
                `rgba(0, 180, 216, ${0.6 * intensityMod})`;
            
            this.ctx.strokeStyle = color;
            this.ctx.lineWidth = 4;
            this.ctx.lineCap = 'round';
            this.ctx.stroke();
            
            this.drawCurrentArrowsGlobal(current, time, tempEffect, allArrowPositions);
        });
    }
    
    drawCurrentArrowsGlobal(current, time, tempEffect, allArrowPositions) {
        const speed = 1 + tempEffect * 0.3;
        const minArrowSpacing = 80;
        
        for (let i = 0; i < current.points.length - 1; i += 2) {
            const pt1 = this.latLonToXY(current.points[i].lon, current.points[i].lat);
            const pt2 = this.latLonToXY(current.points[i + 1].lon, current.points[i + 1].lat);
            
            const segmentLength = Math.sqrt(Math.pow(pt2.x - pt1.x, 2) + Math.pow(pt2.y - pt1.y, 2));
            
            if (segmentLength < minArrowSpacing * 0.6) continue;
            
            const numArrows = Math.max(1, Math.floor(segmentLength / minArrowSpacing));
            
            for (let j = 0; j < numArrows; j++) {
                const offset = ((time * speed * 8) + j * segmentLength / numArrows) % segmentLength;
                const t = offset / segmentLength;
                
                const x = pt1.x + (pt2.x - pt1.x) * t;
                const y = pt1.y + (pt2.y - pt1.y) * t;
                
                let tooClose = false;
                for (const pos of allArrowPositions) {
                    const dist = Math.sqrt(Math.pow(x - pos.x, 2) + Math.pow(y - pos.y, 2));
                    if (dist < minArrowSpacing * 0.8) {
                        tooClose = true;
                        break;
                    }
                }
                if (tooClose) continue;
                
                allArrowPositions.push({ x, y });
                
                const angle = Math.atan2(pt2.y - pt1.y, pt2.x - pt1.x);
                
                this.ctx.save();
                this.ctx.translate(x, y);
                this.ctx.rotate(angle);
                
                const arrowSize = 4.5 + Math.min(segmentLength / 70, 2.5);
                const baseColor = current.type === 'warm' ? 
                    { r: 255, g: 107, b: 107 } : 
                    { r: 0, g: 180, b: 216 };
                
                this.ctx.shadowColor = `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.3)`;
                this.ctx.shadowBlur = 3;
                
                this.ctx.fillStyle = `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.9)`;
                this.ctx.beginPath();
                this.ctx.moveTo(arrowSize, 0);
                this.ctx.lineTo(-arrowSize * 0.45, -arrowSize * 0.45);
                this.ctx.lineTo(-arrowSize * 0.2, 0);
                this.ctx.lineTo(-arrowSize * 0.45, arrowSize * 0.45);
                this.ctx.closePath();
                this.ctx.fill();
                
                this.ctx.shadowBlur = 0;
                this.ctx.fillStyle = `rgba(255, 255, 255, 0.9)`;
                this.ctx.beginPath();
                this.ctx.arc(arrowSize * 0.2, 0, arrowSize * 0.1, 0, Math.PI * 2);
                this.ctx.fill();
                
                this.ctx.restore();
            }
        }
    }
    
    drawTemperatureOverlay() {
        const tempEffect = (this.currentTemperature - this.baseTemperature);
        
        if (tempEffect > 0) {
            const intensity = Math.min(tempEffect / 5, 1);
            const gradient = this.ctx.createRadialGradient(
                this.width / 2, this.height / 2, 0,
                this.width / 2, this.height / 2, this.width / 1.5
            );
            gradient.addColorStop(0, `rgba(255, 100, 50, ${intensity * 0.2})`);
            gradient.addColorStop(1, 'rgba(255, 100, 50, 0)');
            
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(0, 0, this.width, this.height);
        } else if (tempEffect < 0) {
            const intensity = Math.min(Math.abs(tempEffect) / 2, 1);
            const gradient = this.ctx.createRadialGradient(
                this.width / 2, this.height / 2, 0,
                this.width / 2, this.height / 2, this.width / 1.5
            );
            gradient.addColorStop(0, `rgba(100, 150, 255, ${intensity * 0.2})`);
            gradient.addColorStop(1, 'rgba(100, 150, 255, 0)');
            
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(0, 0, this.width, this.height);
        }
    }
    
    drawParticles() {
        const time = Date.now() / 1000;
        const tempEffect = (this.currentTemperature - this.baseTemperature) / 3;
        
        this.particles.forEach(p => {
            p.x += p.vx * (1 + tempEffect);
            p.y += p.vy * (1 + tempEffect);
            p.age += 0.02;
            
            if (p.x < 0) p.x = this.width;
            if (p.x > this.width) p.x = 0;
            if (p.y < 0) p.y = this.height;
            if (p.y > this.height) p.y = 0;
            
            const alpha = 0.3 + 0.3 * Math.sin(p.age);
            this.ctx.fillStyle = p.type === 'warm' ? 
                `rgba(255, 107, 107, ${alpha})` : 
                `rgba(0, 180, 216, ${alpha})`;
            
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }
    
    render() {
        this.drawMap();
        this.drawSeaIce();
        this.drawEnsoZone();
        this.drawTemperatureOverlay();
        this.drawWindZones();
        this.drawCurrents();
        this.drawParticles();
        this.drawScenarioComparison();
        this.drawHistoricalTrend();
        this.updateScenarioAnimation();
        
        if (this.isRunning) {
            this.animationId = requestAnimationFrame(() => this.render());
        }
    }
    
    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.render();
        }
    }
    
    pause() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
    
    reset() {
        this.greenhouseGas = 280;
        this.currentTemperature = this.baseTemperature;
        this.ensoPhase = 'neutral';
        this.ensoIntensity = 0;
        this.seaIceCoverage = 0.15;
        this.seaIceCoverage_N = 0.15;
        this.seaIceCoverage_S = 0.15;
        this.albedoFeedback = 0;
        this.albedoStrength = 0;
        this.seasonalCycle = 0;
        this.iceAlbedo_Nonlinear = 0;
        this.currentScenario = 'custom';
        this.effectiveAlbedo = 0.3;
        this.showScenarioComparison = false;
        this.showHistoricalChart = false;
        this.scenarioAnimationTime = 0;
        
        if (this.updateUI) {
            this.updateUI();
        }
        
        document.getElementById('tempValue').textContent = '15.0°C';
        document.getElementById('tempChange').textContent = '+0.00°C';
        document.getElementById('currentStrength').textContent = '正常';
        document.getElementById('iceCoverage').textContent = '15.0%';
        document.getElementById('albedoEffect').textContent = '+0.00°C';
        document.getElementById('ensoStatus').textContent = '正常';
        
        const scenarioChartBtn = document.getElementById('scenarioChartBtn');
        const historicalChartBtn = document.getElementById('historicalChartBtn');
        if (scenarioChartBtn) {
            scenarioChartBtn.textContent = '显示对比';
            scenarioChartBtn.classList.remove('active');
        }
        if (historicalChartBtn) {
            historicalChartBtn.textContent = '显示趋势';
            historicalChartBtn.classList.remove('active');
        }
        
        this.initParticles();
        this.initIceParticles();
        this.initIceAgeDistribution();
        if (!this.isRunning) {
            this.render();
        }
    }
    
    async saveRecord() {
        try {
            const response = await fetch('/api/record', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    greenhouseGasConcentration: this.greenhouseGas,
                    temperature: this.currentTemperature,
                    scenario: this.currentScenario,
                    ensoPhase: this.ensoPhase,
                    seaIceCoverage: this.seaIceCoverage,
                    albedoFeedback: this.albedoFeedback,
                    timestamp: new Date().toISOString()
                })
            });
            
            if (response.ok) {
                this.loadHistory();
                alert('记录保存成功！');
            } else {
                alert('保存失败');
            }
        } catch (error) {
            console.error('保存记录错误:', error);
            alert('保存失败: ' + error.message);
        }
    }
    
    async loadHistory() {
        try {
            const response = await fetch('/api/records');
            const records = await response.json();
            
            const historyList = document.getElementById('historyList');
            historyList.innerHTML = '';
            
            records.slice(-10).reverse().forEach(record => {
                const item = document.createElement('div');
                item.className = 'history-item';
                
                const time = new Date(record.timestamp).toLocaleString('zh-CN');
                const ensoLabels = { neutral: '正常', elnino: '厄尔尼诺', lanina: '拉尼娜' };
                
                item.innerHTML = `
                    <div class="history-time">${time}</div>
                    <div class="history-data">
                        <span>气体: ${record.greenhouseGasConcentration} ppm</span>
                        <span>温度: ${record.temperature.toFixed(1)}°C</span>
                    </div>
                    <div class="history-data">
                        <span>ENSO: ${ensoLabels[record.ensoPhase] || record.ensoPhase}</span>
                        <span>海冰: ${((record.seaIceCoverage || 0.15) * 100).toFixed(0)}%</span>
                    </div>
                `;
                
                historyList.appendChild(item);
            });
        } catch (error) {
            console.error('加载历史记录错误:', error);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const simulation = new ClimateSimulation();
    simulation.loadHistory();
    simulation.start();
});
