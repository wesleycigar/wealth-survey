/**
 * 家庭财富安全诊断 - 问卷逻辑
 */

// 问卷数据存储
const surveyData = {
    answers: {},
    currentPage: 0
};

// 页面配置
const pages = ['page-0', 'page-1', 'page-2', 'page-3', 'page-4', 'page-5', 'page-6', 'page-7', 'page-loading', 'page-result'];
const totalQuestions = 7;

// 初始化
window.onload = function() {
    // 检查是否有分享参数
    const urlParams = new URLSearchParams(window.location.search);
    const from = urlParams.get('from');
    if (from) {
        console.log('分享来源:', from);
        // 可记录到统计
    }
};

// 开始问卷
function startSurvey() {
    showPage(1);
    updateProgress(1);
}

// 显示页面
function showPage(pageIndex) {
    // 隐藏所有页面
    pages.forEach(pageId => {
        const page = document.getElementById(pageId);
        if (page) {
            page.classList.remove('active');
        }
    });
    
    // 显示目标页面
    const targetPage = document.getElementById(pages[pageIndex]);
    if (targetPage) {
        targetPage.classList.add('active');
        window.scrollTo(0, 0);
    }
    
    surveyData.currentPage = pageIndex;
}

// 更新进度条
function updateProgress(pageNum) {
    const progressContainer = document.getElementById('progress-container');
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');
    
    if (pageNum >= 1 && pageNum <= 7) {
        progressContainer.style.display = 'flex';
        const progress = (pageNum / totalQuestions) * 100;
        progressFill.style.width = progress + '%';
        progressText.textContent = pageNum + '/' + totalQuestions;
    } else {
        progressContainer.style.display = 'none';
    }
}

// 单选
function selectOption(element, questionKey) {
    // 获取同组所有选项
    const parent = element.parentElement;
    const siblings = parent.querySelectorAll('.option-card');
    
    // 清除同组选中状态
    siblings.forEach(sibling => {
        sibling.classList.remove('selected');
    });
    
    // 选中当前选项
    element.classList.add('selected');
    
    // 保存答案
    surveyData.answers[questionKey] = element.dataset.value;
    
    // 启用下一页按钮
    const page = element.closest('.page');
    const nextBtn = page.querySelector('.btn-next, .btn-submit');
    if (nextBtn) {
        nextBtn.disabled = false;
    }
}

// 多选
function toggleMultiSelect(element, questionKey) {
    element.classList.toggle('selected');
    
    // 收集选中的值
    const parent = element.parentElement;
    const selected = parent.querySelectorAll('.option-card.selected');
    const values = Array.from(selected).map(el => el.dataset.value);
    
    surveyData.answers[questionKey] = values;
    
    // 检查是否至少选了一项
    const page = element.closest('.page');
    const nextBtn = page.querySelector('.btn-next, .btn-submit');
    if (nextBtn) {
        nextBtn.disabled = values.length === 0;
    }
}

// 下一页
function nextPage(currentPageNum) {
    const nextPageNum = currentPageNum + 1;
    showPage(nextPageNum);
    updateProgress(nextPageNum);
}

// 提交问卷
function submitSurvey() {
    // 显示加载页
    showPage(8);
    
    // 模拟分析步骤
    const steps = [
        { id: 'step-1', delay: 800 },
        { id: 'step-2', delay: 1800 },
        { id: 'step-3', delay: 2800 }
    ];
    
    steps.forEach(step => {
        setTimeout(() => {
            const el = document.getElementById(step.id);
            if (el) {
                el.classList.add('active');
            }
            // 标记前一步为完成
            const prevStep = steps[steps.indexOf(step) - 1];
            if (prevStep) {
                const prevEl = document.getElementById(prevStep.id);
                if (prevEl) {
                    prevEl.classList.remove('active');
                    prevEl.classList.add('completed');
                }
            }
        }, step.delay);
    });
    
    // 生成报告
    setTimeout(() => {
        generateReport();
    }, 3500);
}

// 生成报告
function generateReport() {
    const report = calculateReport(surveyData.answers);
    
    // 填充结果页
    document.getElementById('result-date').textContent = new Date().toLocaleDateString('zh-CN');
    document.getElementById('total-score').textContent = report.totalScore;
    
    // 评分等级
    const levelEl = document.getElementById('score-level');
    if (report.totalScore >= 90) {
        levelEl.textContent = '🟢 优秀 - 财务健康';
        levelEl.style.color = '#48bb78';
    } else if (report.totalScore >= 70) {
        levelEl.textContent = '🟡 良好 - 有小瑕疵';
        levelEl.style.color = '#ed8936';
    } else if (report.totalScore >= 50) {
        levelEl.textContent = '🟠 预警 - 需要优化';
        levelEl.style.color = '#f6ad55';
    } else {
        levelEl.textContent = '🔴 高危 - 急需干预';
        levelEl.style.color = '#f56565';
    }
    
    // 生成雷达图
    generateRadarChart(report.dimensions);
    
    // 生成维度评分
    generateDimensionScores(report.dimensions);
    
    // 生成发现
    generateFindings(report);
    
    // 生成建议
    generateSuggestions(report);
    
    // 显示结果页
    showPage(9);
    
    // 发送到后端（模拟）
    submitToBackend(report);
}

// 计算报告
function calculateReport(answers) {
    // 维度计算
    const dimensions = {
        liquidity: { score: 0, weight: 0.20, name: '流动性' },
        protection: { score: 0, weight: 0.25, name: '风险保障' },
        debt: { score: 0, weight: 0.20, name: '负债水平' },
        income: { score: 0, weight: 0.15, name: '收入结构' },
        investment: { score: 0, weight: 0.20, name: '投资配置' }
    };
    
    // 流动性评分（应急金）
    const emergencyMap = { under1: 20, '1to3': 40, '3to6': 60, '6to12': 80, over12: 100 };
    dimensions.liquidity.score = emergencyMap[answers.emergencyFund] || 50;
    
    // 风险保障评分（保险）
    let protectionScore = 0;
    const insurance = answers.insurance || [];
    if (insurance.includes('critical')) protectionScore += 30;
    if (insurance.includes('medical')) protectionScore += 25;
    if (insurance.includes('life')) protectionScore += 25;
    if (insurance.includes('accident')) protectionScore += 20;
    
    // 寿险保额评分
    const lifeInsuranceMap = { none: 0, low: 40, medium: 70, high: 100 };
    const lifeScore = lifeInsuranceMap[answers.lifeInsurance] || 0;
    dimensions.protection.score = Math.min(100, (protectionScore + lifeScore) / 2);
    
    // 负债水平评分
    const debtMap = { noDebt: 100, mortgageLow: 85, mortgageMedium: 60, mortgageHigh: 30, otherDebt: 40 };
    dimensions.debt.score = debtMap[answers.debt] || 50;
    
    // 收入结构评分（多样性和稳定性）
    const incomeSources = answers.incomeSource || [];
    let incomeScore = 50;
    if (incomeSources.length >= 3) incomeScore = 90;
    else if (incomeSources.length >= 2) incomeScore = 75;
    else if (incomeSources.includes('salary')) incomeScore = 60;
    else if (incomeSources.includes('passive')) incomeScore = 85;
    dimensions.income.score = incomeScore;
    
    // 投资配置评分（房产占比 + 风险匹配）
    let investmentScore = 60;
    const propertyRatio = answers.propertyRatio;
    if (propertyRatio === 'under30') investmentScore = 85;
    else if (propertyRatio === '30to50') investmentScore = 75;
    else if (propertyRatio === '50to70') investmentScore = 55;
    else if (propertyRatio === 'over70') investmentScore = 35;
    
    // 风险承受力匹配
    const marketReaction = answers.marketReaction;
    if (marketReaction === 'panic') investmentScore -= 15;
    else if (marketReaction === 'buy') investmentScore += 10;
    
    dimensions.investment.score = Math.max(0, Math.min(100, investmentScore));
    
    // 计算总分
    let totalScore = 0;
    for (const key in dimensions) {
        totalScore += dimensions[key].score * dimensions[key].weight;
    }
    totalScore = Math.round(totalScore);
    
    // 找出最高风险维度
    let highestRisk = null;
    let lowestScore = 100;
    for (const key in dimensions) {
        if (dimensions[key].score < lowestScore) {
            lowestScore = dimensions[key].score;
            highestRisk = key;
        }
    }
    
    return {
        totalScore,
        dimensions,
        highestRisk,
        answers
    };
}

// 生成雷达图
function generateRadarChart(dimensions) {
    const ctx = document.getElementById('radarChart').getContext('2d');
    
    const data = {
        labels: ['流动性', '风险保障', '负债水平', '收入结构', '投资配置'],
        datasets: [{
            label: '您的评分',
            data: [
                dimensions.liquidity.score,
                dimensions.protection.score,
                dimensions.debt.score,
                dimensions.income.score,
                dimensions.investment.score
            ],
            backgroundColor: 'rgba(212, 175, 55, 0.2)',
            borderColor: 'rgba(212, 175, 55, 1)',
            borderWidth: 2,
            pointBackgroundColor: 'rgba(212, 175, 55, 1)',
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: 'rgba(212, 175, 55, 1)'
        }]
    };
    
    new Chart(ctx, {
        type: 'radar',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    min: 0,
                    ticks: {
                        stepSize: 20,
                        display: false
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    angleLines: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    pointLabels: {
                        font: {
                            size: 12
                        },
                        color: '#2d3748'
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
    
    // 生成风险摘要
    const riskSummary = document.getElementById('risk-summary');
    let riskHTML = '';
    
    const riskLevels = [];
    for (const key in dimensions) {
        const dim = dimensions[key];
        if (dim.score < 50) {
            riskLevels.push({ level: 'high', name: dim.name });
        } else if (dim.score < 70) {
            riskLevels.push({ level: 'medium', name: dim.name });
        }
    }
    
    if (riskLevels.length > 0) {
        riskHTML += '<p style="font-weight: 600; margin-bottom: 12px;">需关注的风险点：</p>';
        riskLevels.forEach(risk => {
            const indicatorClass = risk.level === 'high' ? 'high' : 'medium';
            const label = risk.level === 'high' ? '高风险' : '中风险';
            riskHTML += `
                <div class="risk-item">
                    <span class="risk-indicator ${indicatorClass}"></span>
                    <span>${risk.name} - ${label}</span>
                </div>
            `;
        });
    } else {
        riskHTML += '<p style="color: #48bb78; font-weight: 600;">✅ 您的各项风险指标均在可控范围内</p>';
    }
    
    riskSummary.innerHTML = riskHTML;
}

// 生成维度评分
function generateDimensionScores(dimensions) {
    const container = document.getElementById('dimension-scores');
    
    let html = '<h3 style="font-size: 18px; font-weight: 700; color: var(--primary); margin-bottom: 16px; text-align: center;">资产配置评分</h3>';
    
    const dimOrder = ['investment', 'liquidity', 'protection', 'debt', 'income'];
    
    dimOrder.forEach(key => {
        const dim = dimensions[key];
        const fillClass = dim.score >= 70 ? 'high' : (dim.score >= 50 ? 'medium' : 'low');
        
        html += `
            <div class="dimension-item">
                <span class="dimension-name">${dim.name}</span>
                <div class="dimension-bar">
                    <div class="dimension-fill ${fillClass}" style="width: ${dim.score}%"></div>
                </div>
                <span class="dimension-score">${dim.score}分</span>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// 生成诊断发现
function generateFindings(report) {
    const container = document.getElementById('findings-content');
    const findings = [];
    const answers = report.answers;
    
    // 根据答案生成发现
    if (answers.propertyRatio === 'over70') {
        findings.push({
            title: '【资产配置过于集中】',
            content: '您的房产占比超过70%，流动性风险较高。一旦遇到突发情况需要资金周转，可能面临"有钱取不出"的困境。建议逐步降低房产占比，增加流动性资产。'
        });
    }
    
    if (answers.emergencyFund === 'under1' || answers.emergencyFund === '1to3') {
        findings.push({
            title: '【应急资金储备不足】',
            content: '您的应急资金仅够支撑3个月以内，远低于建议的6-12个月标准。建议优先建立应急基金，这是财务安全的第一道防线。'
        });
    }
    
    const insurance = answers.insurance || [];
    if (!insurance.includes('critical') || !insurance.includes('medical')) {
        findings.push({
            title: '【健康保障存在缺口】',
            content: '缺少重疾险或医疗险配置，一场大病可能掏空家底。建议优先配置百万医疗险（年费几百元）和消费型重疾险。'
        });
    }
    
    if (answers.lifeInsurance === 'none' || answers.lifeInsurance === 'low') {
        const familyType = answers.family;
        if (familyType && familyType !== 'single') {
            findings.push({
                title: '【家庭责任风险较高】',
                content: '作为家庭收入来源者，您的寿险保额不足。一旦发生意外，家人的生活质量将受到严重影响。建议配置定期寿险。'
            });
        }
    }
    
    if (answers.debt === 'mortgageHigh') {
        findings.push({
            title: '【负债压力较大】',
            content: '您的房贷月供超过收入50%，现金流压力过大。建议优先偿还高息负债，或考虑延长还款期限降低月供压力。'
        });
    }
    
    if (report.dimensions.investment.score < 50) {
        findings.push({
            title: '【投资风险需关注】',
            content: '您的风险承受能力与投资行为存在错配。建议重新评估风险偏好，调整资产配置策略。'
        });
    }
    
    // 如果没有什么大问题
    if (findings.length === 0) {
        findings.push({
            title: '【整体财务状况良好】',
            content: '恭喜！您的财务规划较为完善，各项指标均在合理范围内。继续保持，定期复盘，您的财富将持续稳健增长。'
        });
    }
    
    let html = '';
    findings.forEach((finding, index) => {
        html += `
            <div class="finding-item">
                <h4>${index + 1}. ${finding.title}</h4>
                <p>${finding.content}</p>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// 生成优化建议
function generateSuggestions(report) {
    const container = document.getElementById('suggestions-content');
    const suggestions = [];
    const answers = report.answers;
    
    // 短期建议（1-3个月）
    const shortTerm = [];
    if (answers.emergencyFund === 'under1' || answers.emergencyFund === '1to3') {
        shortTerm.push('建立6个月生活费应急金，优先放在货币基金或活期理财');
    }
    if (!answers.insurance?.includes('medical')) {
        shortTerm.push('配置百万医疗险（年费约300-500元），转移大病医疗支出风险');
    }
    if (answers.debt === 'otherDebt') {
        shortTerm.push('梳理所有负债，优先偿还利率最高的债务');
    }
    
    // 中期建议（3-12个月）
    const mediumTerm = [];
    if (answers.propertyRatio === 'over70') {
        mediumTerm.push('逐步降低房产占比至50%以下，增加流动性资产');
    }
    if (!answers.insurance?.includes('critical')) {
        mediumTerm.push('配置重疾险，保额建议为3-5倍年收入');
    }
    if (answers.lifeInsurance === 'none' && answers.family !== 'single') {
        mediumTerm.push('为家庭主要收入来源者配置定期寿险，保额覆盖房贷+子女教育+父母赡养');
    }
    if (report.dimensions.investment.score < 60) {
        mediumTerm.push('学习投资理财知识，或咨询专业理财顾问优化资产配置');
    }
    
    // 长期建议（1年以上）
    const longTerm = [];
    if (answers.worries?.includes('retirement')) {
        longTerm.push('制定养老储备计划，考虑商业年金险或定投指数基金');
    }
    if (answers.worries?.includes('education')) {
        longTerm.push('设立子女教育金专户，利用基金定投或教育金保险');
    }
    if (answers.worries?.includes('inheritance')) {
        longTerm.push('咨询专业律师，制定财富传承方案（遗嘱/信托/保险等）');
    }
    longTerm.push('每年进行一次全面的财务体检，及时调整资产配置');
    
    // 生成HTML
    let html = '';
    
    if (shortTerm.length > 0) {
        html += `
            <div class="suggestion-item">
                <span class="suggestion-timeline timeline-short">短期行动（1-3个月）</span>
                <ul style="margin-top: 8px; padding-left: 20px;">
                    ${shortTerm.map(s => `<li style="margin-bottom: 6px; color: var(--text-light); font-size: 14px; line-height: 1.6;">${s}</li>`).join('')}
                </ul>
            </div>
        `;
    }
    
    if (mediumTerm.length > 0) {
        html += `
            <div class="suggestion-item">
                <span class="suggestion-timeline timeline-medium">中期优化（3-12个月）</span>
                <ul style="margin-top: 8px; padding-left: 20px;">
                    ${mediumTerm.map(s => `<li style="margin-bottom: 6px; color: var(--text-light); font-size: 14px; line-height: 1.6;">${s}</li>`).join('')}
                </ul>
            </div>
        `;
    }
    
    if (longTerm.length > 0) {
        html += `
            <div class="suggestion-item">
                <span class="suggestion-timeline timeline-long">长期规划（1年以上）</span>
                <ul style="margin-top: 8px; padding-left: 20px;">
                    ${longTerm.map(s => `<li style="margin-bottom: 6px; color: var(--text-light); font-size: 14px; line-height: 1.6;">${s}</li>`).join('')}
                </ul>
            </div>
        `;
    }
    
    container.innerHTML = html;
}

// 提交到后端
function submitToBackend(report) {
    // 模拟提交
    console.log('提交报告:', report);
    
    // 实际项目中调用API
    // fetch('/api/submit', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({
    //         answers: surveyData.answers,
    //         report: report
    //     })
    // });
}

// 加微信
function addWechat() {
    // 复制微信号
    const wechatId = '18518012128'; // 木雷老师微信号
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(wechatId).then(() => {
            alert('微信号已复制：' + wechatId + '\n请打开微信添加好友');
        });
    } else {
        alert('请添加微信：' + wechatId);
    }
    
    // 记录转化
    console.log('转化：添加微信');
}

// 分享报告
function shareReport() {
    const shareData = {
        title: '我刚做了家庭财富安全诊断，快来测测你的财务健康度！',
        desc: '3分钟免费获取专属财富诊断报告',
        link: window.location.href + '?from=share',
        imgUrl: window.location.origin + '/assets/share-icon.png'
    };
    
    // 调用微信分享
    if (typeof wx !== 'undefined') {
        wx.ready(() => {
            wx.updateAppMessageShareData({
                title: shareData.title,
                desc: shareData.desc,
                link: shareData.link,
                imgUrl: shareData.imgUrl,
                success: () => {
                    console.log('分享成功');
                }
            });
            
            wx.updateTimelineShareData({
                title: shareData.title,
                link: shareData.link,
                imgUrl: shareData.imgUrl,
                success: () => {
                    console.log('朋友圈分享成功');
                }
            });
        });
    } else {
        // 非微信环境，使用原生分享
        if (navigator.share) {
            navigator.share({
                title: shareData.title,
                text: shareData.desc,
                url: shareData.link
            });
        } else {
            alert('请点击右上角分享');
        }
    }
}

// 导出数据（调试用）
window.getSurveyData = function() {
    return surveyData;
};