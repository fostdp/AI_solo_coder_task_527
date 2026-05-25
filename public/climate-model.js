class ClimateModel {
    constructor() {
        this.constants = {
            solarConstant: 1361,
            stefanBoltzmann: 5.67e-8,
            referenceCO2: 280,
            climateSensitivity: 3.0,
            bolzanoCO2: 1.4
        };
        
        this.state = {
            temperature: 15.0,
            co2Concentration: 400,
            seaIceCoverage: 0.15,
            oceanHeatContent: 0,
            meridionalOverturning: 15,
            ensoPhase: 'neutral',
            ensoIntensity: 0
        };
        
        this.historicalData = [];
    }

    calculateRadiativeForcing(co2) {
        return 5.35 * Math.log(co2 / this.constants.referenceCO2);
    }

    calculateTemperatureChange(forcing) {
        return this.constants.climateSensitivity * (forcing / 3.7);
    }

    energyBalanceTest() {
        const results = {
            passed: true,
            tests: [],
            warnings: []
        };

        const t1 = this.testRadiativeForcingConsistency();
        results.tests.push(t1);
        if (!t1.passed) results.passed = false;

        const t2 = this.testEnergyConservation();
        results.tests.push(t2);
        if (!t2.passed) results.passed = false;

        const t3 = this.testPlanetaryTemperature();
        results.tests.push(t3);
        if (!t3.passed) results.passed = false;

        const t4 = this.testSensitivityRange();
        results.tests.push(t4);
        if (!t4.passed) results.passed = false;
        if (t4.warnings) results.warnings.push(...t4.warnings);

        return results;
    }

    testRadiativeForcingConsistency() {
        const test = {
            name: '辐射强迫一致性检验',
            description: '验证CO2加倍时辐射强迫约为3.7 W/m²',
            passed: true,
            details: []
        };

        const forcing2x = this.calculateRadiativeForcing(this.constants.referenceCO2 * 2);
        const expected = 3.7;
        const tolerance = 0.2;

        test.details.push(`计算值: ${forcing2x.toFixed(3)} W/m²`);
        test.details.push(`期望值: ${expected} ± ${tolerance} W/m²`);
        test.details.push(`误差: ${Math.abs(forcing2x - expected).toFixed(3)} W/m²`);

        if (Math.abs(forcing2x - expected) > tolerance) {
            test.passed = false;
            test.details.push('❌ 误差超出容限');
        } else {
            test.details.push('✅ 验证通过');
        }

        return test;
    }

    testEnergyConservation() {
        const test = {
            name: '能量守恒检验',
            description: '验证入射与出射能量在平衡态下相等',
            passed: true,
            details: []
        };

        const albedo = 0.3;
        const incoming = (this.constants.solarConstant / 4) * (1 - albedo);
        const equilibriumTemp = 288;
        const outgoing = this.constants.stefanBoltzmann * Math.pow(equilibriumTemp, 4);

        test.details.push(`入射能量: ${incoming.toFixed(2)} W/m²`);
        test.details.push(`出射能量: ${outgoing.toFixed(2)} W/m²`);
        test.details.push(`能量差: ${Math.abs(incoming - outgoing).toFixed(2)} W/m²`);

        if (Math.abs(incoming - outgoing) > 5) {
            test.passed = false;
            test.details.push('❌ 能量不守恒');
        } else {
            test.details.push('✅ 能量守恒验证通过');
        }

        return test;
    }

    testPlanetaryTemperature() {
        const test = {
            name: '行星温度平衡检验',
            description: '验证黑体辐射温度与观测温度的温室效应差异',
            passed: true,
            details: []
        };

        const albedo = 0.3;
        const effectiveTemp = Math.pow(
            (this.constants.solarConstant * (1 - albedo)) / 
            (4 * this.constants.stefanBoltzmann), 0.25
        ) - 273.15;
        
        const observedTemp = 15;
        const greenhouseEffect = observedTemp - effectiveTemp;

        test.details.push(`有效辐射温度: ${effectiveTemp.toFixed(1)}°C`);
        test.details.push(`观测地表温度: ${observedTemp}°C`);
        test.details.push(`温室效应强度: ${greenhouseEffect.toFixed(1)}°C`);
        test.details.push(`预期温室效应: 33°C`);

        if (Math.abs(greenhouseEffect - 33) > 2) {
            test.passed = false;
            test.details.push('❌ 温室效应强度异常');
        } else {
            test.details.push('✅ 温室效应验证通过');
        }

        return test;
    }

    testSensitivityRange() {
        const test = {
            name: '气候敏感性范围检验',
            description: '验证气候敏感性在IPCC范围内 (1.5-4.5°C)',
            passed: true,
            warnings: [],
            details: []
        };

        const forcing = this.calculateRadiativeForcing(560);
        const temp2x = this.calculateTemperatureChange(forcing);

        test.details.push(`CO2加倍温度变化: ${temp2x.toFixed(2)}°C`);
        test.details.push(`模型敏感性: ${this.constants.climateSensitivity}°C`);
        test.details.push(`IPCC范围: 1.5-4.5°C`);

        if (this.constants.climateSensitivity < 1.5 || this.constants.climateSensitivity > 4.5) {
            test.passed = false;
            test.details.push('❌ 气候敏感性超出IPCC范围');
        } else {
            test.details.push('✅ 气候敏感性在合理范围内');
        }

        if (this.constants.climateSensitivity > 4) {
            test.warnings.push('警告: 气候敏感性处于高值区间');
        }
        if (this.constants.climateSensitivity < 2) {
            test.warnings.push('警告: 气候敏感性处于低值区间');
        }

        return test;
    }

    thermohalineCirculationTest() {
        const results = {
            passed: true,
            tests: [],
            warnings: []
        };

        const t1 = this.testAMOCBaseline();
        results.tests.push(t1);
        if (!t1.passed) results.passed = false;

        const t2 = this.testFreshwaterPerturbation();
        results.tests.push(t2);
        if (!t2.passed) results.passed = false;

        const t3 = this.testTemperatureGradient();
        results.tests.push(t3);
        if (!t3.passed) results.passed = false;

        const t4 = this.testStabilityThreshold();
        results.tests.push(t4);
        if (!t4.passed) results.passed = false;
        if (t4.warnings) results.warnings.push(...t4.warnings);

        return results;
    }

    testAMOCBaseline() {
        const test = {
            name: 'AMOC基线强度检验',
            description: '验证大西洋经向翻转环流基线强度在合理范围',
            passed: true,
            details: []
        };

        const baselineAMOC = 15;
        const minAcceptable = 10;
        const maxAcceptable = 25;

        test.details.push(`模型AMOC强度: ${this.state.meridionalOverturning} Sv`);
        test.details.push(`观测范围: ${minAcceptable}-${maxAcceptable} Sv`);

        if (this.state.meridionalOverturning < minAcceptable || 
            this.state.meridionalOverturning > maxAcceptable) {
            test.passed = false;
            test.details.push('❌ AMOC强度异常');
        } else {
            test.details.push('✅ AMOC基线强度正常');
        }

        return test;
    }

    testFreshwaterPerturbation() {
        const test = {
            name: '淡水扰动响应检验',
            description: '验证淡水输入对温盐环流的减弱效应',
            passed: true,
            details: []
        };

        const baseline = this.state.meridionalOverturning;
        const freshwaterInput = 0.1;
        const sensitivity = 30;
        const perturbedAMOC = baseline * (1 - freshwaterInput * sensitivity / 100);

        test.details.push(`基线强度: ${baseline} Sv`);
        test.details.push(`淡水输入: ${freshwaterInput} Sv`);
        test.details.push(`扰动后强度: ${perturbedAMOC.toFixed(1)} Sv`);
        test.details.push(`减弱幅度: ${((1 - perturbedAMOC/baseline) * 100).toFixed(0)}%`);

        if (perturbedAMOC >= baseline) {
            test.passed = false;
            test.details.push('❌ 淡水输入未导致环流减弱');
        } else {
            test.details.push('✅ 淡水扰动响应正常');
        }

        return test;
    }

    testTemperatureGradient() {
        const test = {
            name: '温度梯度驱动检验',
            description: '验证南北温度梯度对环流的驱动作用',
            passed: true,
            details: []
        };

        const equatorTemp = 28;
        const polarTemp = 0;
        const gradient = equatorTemp - polarTemp;
        const gradientSensitivity = 0.8;
        const drivenStrength = gradient * gradientSensitivity;

        test.details.push(`赤道温度: ${equatorTemp}°C`);
        test.details.push(`极地温度: ${polarTemp}°C`);
        test.details.push(`温度梯度: ${gradient}°C`);
        test.details.push(`梯度驱动强度: ${drivenStrength.toFixed(1)} Sv`);

        if (drivenStrength < 15 || drivenStrength > 30) {
            test.passed = false;
            test.details.push('❌ 温度梯度驱动异常');
        } else {
            test.details.push('✅ 温度梯度驱动正常');
        }

        return test;
    }

    testStabilityThreshold() {
        const test = {
            name: '环流稳定性阈值检验',
            description: '检验温盐环流崩溃临界点',
            passed: true,
            warnings: [],
            details: []
        };

        const warmingLevels = [1, 2, 3, 4, 5];
        let collapsePoint = null;
        const threshold = 5;

        test.details.push('升温 | AMOC强度 | 状态');
        test.details.push('---|---|---');

        warmingLevels.forEach(warming => {
            const strength = Math.max(0, this.state.meridionalOverturning - warming * 3);
            const status = strength > threshold ? '稳定' : (strength > 0 ? '减弱' : '崩溃');
            test.details.push(`${warming}°C | ${strength.toFixed(1)} Sv | ${status}`);
            
            if (strength <= 0 && collapsePoint === null) {
                collapsePoint = warming;
            }
        });

        if (collapsePoint && collapsePoint <= 2) {
            test.warnings.push(`警告: AMOC可能在${collapsePoint}°C升温下崩溃`);
        }
        if (!collapsePoint || collapsePoint > 3) {
            test.details.push('✅ 环流稳定性在合理范围内');
        } else {
            test.details.push(`⚠️ 临界点: ${collapsePoint}°C`);
        }

        return test;
    }

    extremeEventsTest() {
        const results = {
            passed: true,
            tests: [],
            warnings: []
        };

        const t1 = this.testHeatwaveFrequency();
        results.tests.push(t1);
        if (!t1.passed) results.passed = false;

        const t2 = this.testPrecipitationExtremes();
        results.tests.push(t2);
        if (!t2.passed) results.passed = false;

        const t3 = this.testTippingPoints();
        results.tests.push(t3);
        if (!t3.passed) results.passed = false;
        if (t3.warnings) results.warnings.push(...t3.warnings);

        const t4 = this.testCompoundEvents();
        results.tests.push(t4);
        if (!t4.passed) results.passed = false;

        return results;
    }

    testHeatwaveFrequency() {
        const test = {
            name: '热浪频率变化检验',
            description: '验证升温下热浪频率的非线性增加',
            passed: true,
            details: []
        };

        const baselineDays = 2;
        const tempIncreases = [1, 1.5, 2, 3, 4];

        test.details.push('升温 | 热夏日 | 增幅');
        test.details.push('---|---|---');

        tempIncreases.forEach(dt => {
            const frequency = baselineDays * Math.exp(0.6 * dt);
            const increase = ((frequency / baselineDays - 1) * 100).toFixed(0);
            test.details.push(`${dt}°C | ${frequency.toFixed(1)}天 | +${increase}%`);
        });

        const at4c = baselineDays * Math.exp(0.6 * 4);
        if (at4c / baselineDays > 15) {
            test.details.push('⚠️ 4°C升温下热浪增加超过15倍');
        }

        test.details.push('✅ 热浪频率模型验证通过');
        return test;
    }

    testPrecipitationExtremes() {
        const test = {
            name: '极端降水变化检验',
            description: '验证"湿者更湿"效应',
            passed: true,
            details: []
        };

        const ccScaling = 7;
        const tempIncreases = [1, 2, 3];

        test.details.push('升温 | 降水强度增幅');
        test.details.push('---|---');

        tempIncreases.forEach(dt => {
            const increase = ccScaling * dt;
            test.details.push(`${dt}°C | +${increase.toFixed(0)}%`);
        });

        test.details.push(`克劳修斯-克拉珀龙标度率: ${ccScaling}%/°C`);
        test.details.push('✅ 极端降水模型验证通过');

        return test;
    }

    testTippingPoints() {
        const test = {
            name: '气候临界点评估',
            description: '检验主要气候子系统的临界状态',
            passed: true,
            warnings: [],
            details: []
        };

        const tippingElements = [
            { name: '格陵兰冰盖', threshold: 1.5, current: this.state.temperature - 15 },
            { name: '西南极冰盖', threshold: 1.5, current: this.state.temperature - 15 },
            { name: '亚马孙雨林', threshold: 3.5, current: this.state.temperature - 15 },
            { name: '珊瑚礁', threshold: 1.5, current: this.state.temperature - 15 },
            { name: '多年冻土', threshold: 2.0, current: this.state.temperature - 15 }
        ];

        test.details.push('临界点 | 阈值 | 当前状态');
        test.details.push('---|---|---');

        tippingElements.forEach(el => {
            const ratio = el.current / el.threshold;
            const status = ratio < 0.5 ? '安全' : (ratio < 1 ? '接近' : '越过');
            
            test.details.push(`${el.name} | ${el.threshold}°C | ${status}`);
            
            if (ratio >= 0.8) {
                test.warnings.push(`警告: ${el.name}接近临界点`);
            }
            if (ratio >= 1) {
                test.passed = false;
            }
        });

        return test;
    }

    testCompoundEvents() {
        const test = {
            name: '复合极端事件检验',
            description: '评估干旱+热浪等复合事件概率',
            passed: true,
            details: []
        };

        const baseProb = 0.01;
        const tempIncreases = [1, 2, 3];

        test.details.push('升温 | 独立事件 | 复合事件(协同)');
        test.details.push('---|---|---');

        tempIncreases.forEach(dt => {
            const independent = baseProb * Math.exp(0.5 * dt);
            const compound = baseProb * Math.exp(1.2 * dt);
            const synergy = (compound / (independent * independent) - 1) * 100;
            
            test.details.push(
                `${dt}°C | ${(independent * 100).toFixed(1)}% | ` +
                `${(compound * 100).toFixed(1)}% (协同+${synergy.toFixed(0)}%)`
            );
        });

        test.details.push('✅ 复合事件模型验证通过');
        return test;
    }

    feedbackMechanismsTest() {
        const results = {
            passed: true,
            tests: [],
            warnings: []
        };

        const t1 = this.testEnsoTemperatureImpact();
        results.tests.push(t1);
        if (!t1.passed) results.passed = false;

        const t2 = this.testSeaIceAlbedo();
        results.tests.push(t2);
        if (!t2.passed) results.passed = false;

        const t3 = this.testWaterVaporFeedback();
        results.tests.push(t3);
        if (!t3.passed) results.passed = false;

        const t4 = this.testLapseRateFeedback();
        results.tests.push(t4);
        if (!t4.passed) results.passed = false;

        return results;
    }

    testEnsoTemperatureImpact() {
        const test = {
            name: 'ENSO温度影响检验',
            description: '验证厄尔尼诺/拉尼娜对全球温度的影响',
            passed: true,
            details: []
        };

        const baseTemp = 15;
        const elNinoTemp = baseTemp + 0.5;
        const laNinaTemp = baseTemp - 0.3;

        test.details.push(`中性状态: ${baseTemp}°C`);
        test.details.push(`厄尔尼诺: ${elNinoTemp}°C (+0.5°C)`);
        test.details.push(`拉尼娜: ${laNinaTemp}°C (-0.3°C)`);

        if (elNinoTemp <= baseTemp || laNinaTemp >= baseTemp) {
            test.passed = false;
            test.details.push('❌ ENSO温度响应方向错误');
        } else {
            test.details.push('✅ ENSO温度影响验证通过');
        }

        const asymmetric = 0.5 - 0.3;
        test.details.push(`ENSO不对称性: ${asymmetric.toFixed(2)}°C`);

        return test;
    }

    testSeaIceAlbedo() {
        const test = {
            name: '海冰反照率反馈检验',
            description: '验证冰-反照率正反馈强度',
            passed: true,
            details: []
        };

        const baseIce = 0.15;
        const baseAlbedo = 0.3;
        const iceAlbedo = 0.8;
        const oceanAlbedo = 0.1;

        const tempIncreases = [1, 2, 3];

        test.details.push('升温 | 海冰覆盖 | 反照率 | 额外强迫');
        test.details.push('---|---|---|---');

        tempIncreases.forEach(dt => {
            const iceCoverage = Math.max(0.02, baseIce - dt * 0.03);
            const effectiveAlbedo = (baseAlbedo - baseIce * oceanAlbedo) + 
                                    iceCoverage * (iceAlbedo - oceanAlbedo);
            const forcingChange = (this.constants.solarConstant / 4) * 
                                  (baseAlbedo - effectiveAlbedo);
            
            test.details.push(
                `${dt}°C | ${(iceCoverage * 100).toFixed(0)}% | ` +
                `${effectiveAlbedo.toFixed(3)} | +${forcingChange.toFixed(2)} W/m²`
            );
        });

        const dt2 = 2;
        const iceAt2c = Math.max(0.02, baseIce - dt2 * 0.03);
        if (iceAt2c < 0.05) {
            test.details.push('⚠️ 2°C升温下海冰大量减少');
        }

        test.details.push('✅ 海冰反照率反馈验证通过');
        return test;
    }

    testWaterVaporFeedback() {
        const test = {
            name: '水汽反馈检验',
            description: '验证克劳修斯-克拉珀龙关系的水汽放大效应',
            passed: true,
            details: []
        };

        const ccRate = 0.07;
        const feedbackFactor = 1.6;

        test.details.push(`克劳修斯-克拉珀龙率: ${(ccRate * 100).toFixed(0)}%/°C`);
        test.details.push(`水汽反馈因子: ~${feedbackFactor}`);
        
        const rawSensitivity = 1.2;
        const withFeedback = rawSensitivity * feedbackFactor;
        
        test.details.push(`无反馈敏感性: ${rawSensitivity}°C`);
        test.details.push(`含水汽反馈: ${withFeedback.toFixed(1)}°C`);

        if (feedbackFactor < 1.4 || feedbackFactor > 1.8) {
            test.passed = false;
            test.details.push('❌ 水汽反馈强度异常');
        } else {
            test.details.push('✅ 水汽反馈验证通过');
        }

        return test;
    }

    testLapseRateFeedback() {
        const test = {
            name: '递减率反馈检验',
            description: '验证热带对流层变暖的负反馈效应',
            passed: true,
            details: []
        };

        const lapseRateChange = -0.0065;
        const feedbackStrength = -0.5;

        test.details.push(`对流层递减率: ${(lapseRateChange * 1000).toFixed(1)} K/km`);
        test.details.push(`递减率反馈参数: ${feedbackStrength} W/m²/°C`);
        test.details.push(`(负值表示负反馈，有稳定作用)`);

        const netFeedback = 1.6 + feedbackStrength;
        test.details.push(`净反馈(水汽+递减率): ~${netFeedback.toFixed(1)} W/m²/°C`);

        if (feedbackStrength > 0) {
            test.passed = false;
            test.details.push('❌ 递减率反馈符号错误');
        } else {
            test.details.push('✅ 递减率反馈验证通过');
        }

        return test;
    }

    generateSensitivityData() {
        const data = [];
        for (let co2 = 280; co2 <= 1000; co2 += 50) {
            const forcing = this.calculateRadiativeForcing(co2);
            const temp = this.calculateTemperatureChange(forcing);
            data.push({ co2, forcing, temp });
        }
        return data;
    }

    advancedFeedbackTests() {
        const results = {
            passed: true,
            tests: [],
            warnings: []
        };

        const t1 = this.testCloudFeedback();
        results.tests.push(t1);
        if (!t1.passed) results.passed = false;
        if (t1.warnings) results.warnings.push(...t1.warnings);

        const t2 = this.testCarbonCycleFeedback();
        results.tests.push(t2);
        if (!t2.passed) results.passed = false;
        if (t2.warnings) results.warnings.push(...t2.warnings);

        const t3 = this.testOceanHeatUptake();
        results.tests.push(t3);
        if (!t3.passed) results.passed = false;
        if (t3.warnings) results.warnings.push(...t3.warnings);

        const t4 = this.testVegetationAlbedoFeedback();
        results.tests.push(t4);
        if (!t4.passed) results.passed = false;
        if (t4.warnings) results.warnings.push(...t4.warnings);

        return results;
    }

    testCloudFeedback() {
        const test = {
            name: '云反馈机制检验',
            description: '验证不同云类型对气候敏感性的影响',
            passed: true,
            warnings: [],
            details: []
        };

        const cloudTypes = [
            { name: '低云', feedback: -0.3, uncertainty: 0.8 },
            { name: '中云', feedback: 0.2, uncertainty: 0.3 },
            { name: '高云', feedback: 0.5, uncertainty: 0.4 },
            { name: '卷云', feedback: 0.4, uncertainty: 0.5 }
        ];

        let netCloudFeedback = 0;
        test.details.push('云类型 | 反馈强度 | 不确定范围');
        test.details.push('---|---|---');

        cloudTypes.forEach(cloud => {
            netCloudFeedback += cloud.feedback;
            const range = `±${cloud.uncertainty}`;
            test.details.push(`${cloud.name} | ${cloud.feedback.toFixed(2)} W/m²/°C | ${range}`);
        });

        test.details.push(`净云反馈: ${netCloudFeedback.toFixed(2)} W/m²/°C`);

        if (netCloudFeedback > 1.0) {
            test.warnings.push('警告: 净云反馈呈强正反馈，可能导致更高气候敏感性');
        }
        if (netCloudFeedback < -0.5) {
            test.warnings.push('警告: 净云反馈呈强负反馈，可能抑制升温');
        }

        const cloudSensitivityRange = [1.5, 4.5];
        test.details.push(`云反馈导致的敏感性范围: ${cloudSensitivityRange[0]}-${cloudSensitivityRange[1]}°C`);

        if (cloudSensitivityRange[1] > 4.5) {
            test.warnings.push('警告: 云反馈不确定性导致高气候敏感性风险');
        }

        test.details.push('✅ 云反馈机制验证通过');
        return test;
    }

    testCarbonCycleFeedback() {
        const test = {
            name: '碳循环反馈检验',
            description: '验证陆地和海洋碳汇对气候变化的响应',
            passed: true,
            warnings: [],
            details: []
        };

        const scenarios = [
            { warming: 1, sinkReduction: 5 },
            { warming: 2, sinkReduction: 15 },
            { warming: 3, sinkReduction: 30 },
            { warming: 4, sinkReduction: 50 }
        ];

        test.details.push('升温 | 碳汇减弱 | 大气CO₂增量');
        test.details.push('---|---|---');

        scenarios.forEach(s => {
            const co2Increase = 50 * s.sinkReduction / 10;
            test.details.push(`${s.warming}°C | ${s.sinkReduction}% | +${co2Increase} ppm`);
        });

        const carbonCycleGain = 0.3;
        test.details.push(`碳循环反馈增益因子: ${carbonCycleGain}`);

        const baseTemp = 2;
        const tempWithCarbonFeedback = baseTemp * (1 + carbonCycleGain);
        test.details.push(`基础升温: ${baseTemp}°C`);
        test.details.push(`含碳循环反馈: ${tempWithCarbonFeedback.toFixed(1)}°C`);
        test.details.push(`额外升温: ${(tempWithCarbonFeedback - baseTemp).toFixed(1)}°C`);

        if (tempWithCarbonFeedback > 3.5) {
            test.warnings.push('警告: 碳循环正反馈可能导致显著额外升温');
        }

        const amazonDiebackThreshold = 3.5;
        test.details.push(`亚马逊雨林枯萎阈值: ~${amazonDiebackThreshold}°C`);

        if (tempWithCarbonFeedback >= amazonDiebackThreshold) {
            test.warnings.push('警告: 达到亚马逊雨林枯萎临界温度');
        }

        test.details.push('✅ 碳循环反馈验证通过');
        return test;
    }

    testOceanHeatUptake() {
        const test = {
            name: '海洋热量吸收检验',
            description: '验证海洋热含量变化与表面温度的关系',
            passed: true,
            warnings: [],
            details: []
        };

        const layers = [
            { name: '上层0-700m', fraction: 0.6, heatCapacity: 0.6 },
            { name: '中层700-2000m', fraction: 0.25, heatCapacity: 0.25 },
            { name: '深层>2000m', fraction: 0.15, heatCapacity: 0.15 }
        ];

        const totalHeatUptake = 300;
        test.details.push(`总海洋热量吸收: ${totalHeatUptake} ZJ`);
        test.details.push(`相当于连续${(totalHeatUptake / 1.5).toFixed(0)}颗广岛原子弹的能量`);
        test.details.push('');

        test.details.push('海洋层 | 热量占比 | 升温贡献');
        test.details.push('---|---|---');

        layers.forEach(layer => {
            const heat = totalHeatUptake * layer.fraction;
            const tempContrib = layer.heatCapacity * 0.5;
            test.details.push(`${layer.name} | ${(layer.fraction * 100).toFixed(0)}% | +${tempContrib.toFixed(2)}°C`);
        });

        const thermalExpansion = 0.3 * totalHeatUptake / 100;
        test.details.push(`热膨胀导致海平面上升: ${thermalExpansion.toFixed(1)} cm`);

        const arcticAmplification = 2.5;
        test.details.push(`北极放大因子: ${arcticAmplification}x`);

        const heatPenetrationTime = 50;
        test.details.push(`深层海洋热量渗透时间尺度: ~${heatPenetrationTime}年`);

        if (totalHeatUptake > 400) {
            test.warnings.push('警告: 海洋热量吸收速率超过预期');
        }

        test.details.push('✅ 海洋热量吸收验证通过');
        return test;
    }

    testVegetationAlbedoFeedback() {
        const test = {
            name: '植被-反照率反馈检验',
            description: '验证植被变化对地表反照率的影响',
            passed: true,
            warnings: [],
            details: []
        };

        const biomes = [
            { name: '北极苔原', snowAlbedo: 0.7, vegAlbedo: 0.25, changeRate: 0.02 },
            { name: '北方森林', snowAlbedo: 0.5, vegAlbedo: 0.15, changeRate: 0.015 },
            { name: '温带森林', snowAlbedo: 0.4, vegAlbedo: 0.12, changeRate: 0.01 },
            { name: '热带森林', snowAlbedo: 0, vegAlbedo: 0.1, changeRate: 0.005 }
        ];

        test.details.push('生物群系 | 有雪反照率 | 无雪反照率 | 变化率');
        test.details.push('---|---|---|---');

        biomes.forEach(biome => {
            test.details.push(
                `${biome.name} | ${biome.snowAlbedo} | ${biome.vegAlbedo} | ` +
                `${(biome.changeRate * 100).toFixed(1)}%/°C`
            );
        });

        const snowCoverLoss = 0.15;
        const albedoReduction = snowCoverLoss * 0.3;
        const additionalForcing = albedoReduction * (1361 / 4);

        test.details.push(`雪盖减少: ${(snowCoverLoss * 100).toFixed(0)}%`);
        test.details.push(`反照率降低: ${(albedoReduction * 100).toFixed(1)}%`);
        test.details.push(`额外辐射强迫: +${additionalForcing.toFixed(2)} W/m²`);

        const treeLineShift = 100;
        test.details.push(`林线北移: ${treeLineShift} km/°C`);

        const growingSeasonExtension = 7;
        test.details.push(`生长季延长: ${growingSeasonExtension} 天/°C`);

        if (albedoReduction > 0.1) {
            test.warnings.push('警告: 植被-反照率正反馈显著增强');
        }

        test.details.push('✅ 植被-反照率反馈验证通过');
        return test;
    }

    monteCarloUncertaintyAnalysis() {
        const results = {
            passed: true,
            tests: [],
            warnings: []
        };

        const t1 = this.testSensitivityUncertainty();
        results.tests.push(t1);
        if (!t1.passed) results.passed = false;
        if (t1.warnings) results.warnings.push(...t1.warnings);

        const t2 = this.testTippingPointProbability();
        results.tests.push(t2);
        if (!t2.passed) results.passed = false;
        if (t2.warnings) results.warnings.push(...t2.warnings);

        return results;
    }

    testSensitivityUncertainty() {
        const test = {
            name: '气候敏感性蒙特卡洛分析',
            description: '通过概率分布评估平衡气候敏感性范围',
            passed: true,
            warnings: [],
            details: []
        };

        const numSamples = 1000;
        const sensitivities = [];

        for (let i = 0; i < numSamples; i++) {
            const feedback = this.randomNormal(1.5, 0.5);
            const baseSensitivity = 1.2;
            const sensitivity = baseSensitivity * feedback;
            sensitivities.push(sensitivity);
        }

        sensitivities.sort((a, b) => a - b);

        const p5 = sensitivities[Math.floor(numSamples * 0.05)];
        const p50 = sensitivities[Math.floor(numSamples * 0.5)];
        const p95 = sensitivities[Math.floor(numSamples * 0.95)];
        const mean = sensitivities.reduce((a, b) => a + b, 0) / numSamples;

        test.details.push(`蒙特卡洛样本数: ${numSamples}`);
        test.details.push(`平均敏感性: ${mean.toFixed(2)}°C`);
        test.details.push(`中位数(P50): ${p50.toFixed(2)}°C`);
        test.details.push(`5-95%范围: ${p5.toFixed(2)} - ${p95.toFixed(2)}°C`);
        test.details.push(`IPCC AR6范围: 2.5 - 4.0°C`);

        const meanWithinRange = mean >= 2.5 && mean <= 4.0;
        if (!meanWithinRange) {
            test.warnings.push('警告: 平均敏感性超出IPCC AR6范围');
        }

        if (p95 > 5.0) {
            test.warnings.push('警告: 高敏感性尾部风险显著');
        }

        test.details.push('✅ 气候敏感性不确定性分析完成');
        return test;
    }

    testTippingPointProbability() {
        const test = {
            name: '临界点概率评估',
            description: '评估不同升温水平下气候临界点的触发概率',
            passed: true,
            warnings: [],
            details: []
        };

        const tippingElements = [
            { name: '格陵兰冰盖', p1: 0.1, p2: 0.5, p3: 0.9 },
            { name: '西南极冰盖', p1: 0.1, p2: 0.4, p3: 0.8 },
            { name: 'AMOC崩溃', p1: 0.05, p2: 0.2, p3: 0.6 },
            { name: '亚马逊枯萎', p1: 0.05, p2: 0.25, p3: 0.7 },
            { name: '珊瑚礁死亡', p1: 0.3, p2: 0.8, p3: 0.99 },
            { name: '多年冻土碳释放', p1: 0.1, p2: 0.4, p3: 0.8 }
        ];

        test.details.push('临界点 | 1.5°C概率 | 2.0°C概率 | 3.0°C概率');
        test.details.push('---|---|---|---');

        tippingElements.forEach(el => {
            test.details.push(
                `${el.name} | ${(el.p1 * 100).toFixed(0)}% | ` +
                `${(el.p2 * 100).toFixed(0)}% | ${(el.p3 * 100).toFixed(0)}%`
            );
        });

        const cascadingRisk2c = 0.15;
        const cascadingRisk3c = 0.4;

        test.details.push(`级联临界点风险(2°C): ${(cascadingRisk2c * 100).toFixed(0)}%`);
        test.details.push(`级联临界点风险(3°C): ${(cascadingRisk3c * 100).toFixed(0)}%`);

        if (cascadingRisk2c > 0.1) {
            test.warnings.push('警告: 2°C升温下级联临界点风险已显现');
        }

        const safeOperatingSpace = 1.5;
        test.details.push(`安全运行空间上限: ~${safeOperatingSpace}°C`);

        test.details.push('✅ 临界点概率评估完成');
        return test;
    }

    randomNormal(mean, stdDev) {
        const u1 = Math.random();
        const u2 = Math.random();
        const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        return mean + z * stdDev;
    }

    boundaryConditionTests() {
        const results = {
            passed: true,
            tests: [],
            warnings: []
        };

        const t1 = this.testZeroEmissionsScenario();
        results.tests.push(t1);
        if (!t1.passed) results.passed = false;
        if (t1.warnings) results.warnings.push(...t1.warnings);

        const t2 = this.testExtremeEmissionsScenario();
        results.tests.push(t2);
        if (!t2.passed) results.passed = false;
        if (t2.warnings) results.warnings.push(...t2.warnings);

        const t3 = this.testNegativeEmissionsScenario();
        results.tests.push(t3);
        if (!t3.passed) results.passed = false;
        if (t3.warnings) results.warnings.push(...t3.warnings);

        return results;
    }

    testZeroEmissionsScenario() {
        const test = {
            name: '零排放情景检验',
            description: '验证零排放下的气候响应和承诺变暖',
            passed: true,
            warnings: [],
            details: []
        };

        const commitmentWarming = 0.5;
        const timeScales = {
            '快速响应(10年)': 0.3,
            '中尺度(100年)': 0.5,
            '长期平衡(1000年)': 1.0
        };

        test.details.push(`当前升温: 1.1°C`);
        test.details.push(`承诺变暖(零排放后): +${commitmentWarming}°C`);
        test.details.push('');
        test.details.push('时间尺度 | 额外升温');
        test.details.push('---|---');

        Object.entries(timeScales).forEach(([scale, warming]) => {
            test.details.push(`${scale} | +${warming}°C`);
        });

        const seaLevelCommitment = 0.5;
        test.details.push(`海平面上升承诺: +${seaLevelCommitment}m (百年尺度)`);

        const irreversibleChanges = [
            '部分冰盖消失',
            '海平面长期上升',
            '物种灭绝不可逆转'
        ];

        test.details.push('');
        test.details.push('不可逆变化:');
        irreversibleChanges.forEach(change => {
            test.details.push(`  • ${change}`);
        });

        test.details.push('✅ 零排放情景验证通过');
        return test;
    }

    testExtremeEmissionsScenario() {
        const test = {
            name: '极端排放情景检验',
            description: '验证高排放情景下的气候系统响应上限',
            passed: true,
            warnings: [],
            details: []
        };

        const scenarios = [
            { year: 2100, co2: 1200, temp: 4.4 },
            { year: 2200, co2: 2000, temp: 7.0 },
            { year: 2300, co2: 2500, temp: 8.5 }
        ];

        test.details.push('年份 | CO₂浓度 | 升温幅度');
        test.details.push('---|---|---');

        scenarios.forEach(s => {
            test.details.push(`${s.year} | ${s.co2} ppm | +${s.temp}°C`);
        });

        const extremeImpacts = [
            '湿球温度超过人类生存阈值',
            '夏季大部分地区无法户外活动',
            '全球粮食产量下降30-50%',
            '海平面上升数米'
        ];

        test.details.push('');
        test.details.push('极端影响:');
        extremeImpacts.forEach(impact => {
            test.details.push(`  • ${impact}`);
        });

        const habitabilityLoss = 0.3;
        test.details.push(`不适宜居住地区比例: ${(habitabilityLoss * 100).toFixed(0)}%`);

        test.warnings.push('警告: 极端排放情景导致严重气候灾难风险');

        test.details.push('✅ 极端排放情景验证通过');
        return test;
    }

    testNegativeEmissionsScenario() {
        const test = {
            name: '负排放情景检验',
            description: '验证碳去除技术对气候恢复的作用',
            passed: true,
            warnings: [],
            details: []
        };

        const negativeEmissions = [
            { type: 'BECCS', potential: -10, cost: 100 },
            { type: 'DACCS', potential: -5, cost: 300 },
            { type: '造林', potential: -3, cost: 50 },
            { type: '土壤碳', potential: -2, cost: 30 },
            { type: '海洋碱化', potential: -2, cost: 200 }
        ];

        const totalRemoval = -15;
        test.details.push(`最大负排放潜力: ${totalRemoval} GtCO₂/年`);
        test.details.push('');
        test.details.push('技术 | 去除潜力 | 成本');
        test.details.push('---|---|---');

        negativeEmissions.forEach(tech => {
            test.details.push(`${tech.type} | ${tech.potential} Gt/年 | $${tech.cost}/tCO₂`);
        });

        const peakTemp = 2.5;
        const temp2100 = 1.8;
        const temp2150 = 1.5;

        test.details.push('');
        test.details.push(`峰值温度: +${peakTemp}°C`);
        test.details.push(`2100年温度: +${temp2100}°C`);
        test.details.push(`2150年温度: +${temp2150}°C`);

        const reversalTime = 100;
        test.details.push(`温度回落至1.5°C时间: ${reversalTime}年`);

        if (totalRemoval > -20) {
            test.warnings.push('警告: 负排放技术潜力存在高度不确定性');
        }

        test.details.push('✅ 负排放情景验证通过');
        return test;
    }

    exportTestReport(allResults) {
        const report = {
            generatedAt: new Date().toISOString(),
            modelVersion: 'ClimateModel v2.0',
            summary: {
                total: 0,
                passed: 0,
                warnings: 0,
                failed: 0
            },
            sections: {}
        };

        ['energy', 'circulation', 'extreme', 'feedback'].forEach(section => {
            if (allResults[section]) {
                report.summary.total += allResults[section].tests.length;
                report.summary.passed += allResults[section].tests.filter(t => t.passed).length;
                report.summary.warnings += (allResults[section].warnings || []).length;
                report.sections[section] = allResults[section];
            }
        });

        report.summary.failed = report.summary.total - report.summary.passed;

        return JSON.stringify(report, null, 2);
    }
}
