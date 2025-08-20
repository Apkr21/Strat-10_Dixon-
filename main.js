// Dixon Strat 11.0 - Advanced Poisson Model JavaScript

class DixonStrat {
    constructor() {
        this.charts = {};
        this.poissonData = {};
        this.performanceData = this.generateMockData();
        this.init();
    }

    init() {
        this.setupTabNavigation();
        this.initializeCharts();
        this.updateMetrics();
        this.populateActivityTable();
        this.calculatePoisson();
        
        // Auto-update metrics every 30 seconds
        setInterval(() => {
            this.updateMetrics();
        }, 30000);
    }

    setupTabNavigation() {
        const tabs = document.querySelectorAll('.nav-tab');
        const contents = document.querySelectorAll('.tab-content');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                // Remove active class from all tabs and contents
                tabs.forEach(t => t.classList.remove('active'));
                contents.forEach(c => c.style.display = 'none');

                // Add active class to clicked tab
                tab.classList.add('active');

                // Show corresponding content
                const targetTab = tab.getAttribute('data-tab');
                const targetContent = document.getElementById(targetTab);
                if (targetContent) {
                    targetContent.style.display = 'block';
                }

                // Resize charts when tab becomes visible
                setTimeout(() => {
                    Object.values(this.charts).forEach(chart => {
                        if (chart && typeof chart.resize === 'function') {
                            chart.resize();
                        }
                    });
                }, 100);
            });
        });
    }

    generateMockData() {
        const days = 30;
        const data = [];
        let cumulative = 10000;

        for (let i = 0; i < days; i++) {
            const dailyReturn = (Math.random() - 0.4) * 0.03; // Slight positive bias
            cumulative *= (1 + dailyReturn);
            data.push({
                date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000),
                value: cumulative,
                return: dailyReturn
            });
        }
        return data;
    }

    initializeCharts() {
        this.createPerformanceChart();
        this.createDistributionChart();
        this.createPoissonChart();
        this.createRiskChart();
    }

    createPerformanceChart() {
        const ctx = document.getElementById('performanceChart').getContext('2d');
        
        this.charts.performance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.performanceData.map(d => d.date.toLocaleDateString()),
                datasets: [{
                    label: 'Portfolio Value',
                    data: this.performanceData.map(d => d.value),
                    borderColor: '#00ffff',
                    backgroundColor: 'rgba(0, 255, 255, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#ffffff'
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: { color: '#b3b3b3' },
                        grid: { color: '#404040' }
                    },
                    y: {
                        ticks: { 
                            color: '#b3b3b3',
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        },
                        grid: { color: '#404040' }
                    }
                }
            }
        });
    }

    createDistributionChart() {
        const ctx = document.getElementById('distributionChart').getContext('2d');
        
        this.charts.distribution = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Strategy A', 'Strategy B', 'Strategy C', 'Strategy D'],
                datasets: [{
                    data: [35, 25, 20, 20],
                    backgroundColor: [
                        '#00ffff',
                        '#00ff00',
                        '#ffd700',
                        '#ff6b6b'
                    ],
                    borderColor: '#262626',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#ffffff',
                            padding: 20
                        }
                    }
                }
            }
        });
    }

    createPoissonChart() {
        const ctx = document.getElementById('poissonChart').getContext('2d');
        
        // Generate Poisson distribution data
        const lambda = parseFloat(document.getElementById('lambda').value) || 2.5;
        const maxK = 10;
        const labels = [];
        const probabilities = [];

        for (let k = 0; k <= maxK; k++) {
            labels.push(k.toString());
            probabilities.push(this.poissonProbability(k, lambda));
        }

        this.charts.poisson = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Probability',
                    data: probabilities,
                    backgroundColor: 'rgba(0, 255, 255, 0.6)',
                    borderColor: '#00ffff',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#ffffff'
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: { color: '#b3b3b3' },
                        grid: { color: '#404040' },
                        title: {
                            display: true,
                            text: 'Number of Events (k)',
                            color: '#b3b3b3'
                        }
                    },
                    y: {
                        ticks: { 
                            color: '#b3b3b3',
                            callback: function(value) {
                                return (value * 100).toFixed(1) + '%';
                            }
                        },
                        grid: { color: '#404040' },
                        title: {
                            display: true,
                            text: 'Probability',
                            color: '#b3b3b3'
                        }
                    }
                }
            }
        });
    }

    createRiskChart() {
        const ctx = document.getElementById('riskChart').getContext('2d');
        
        const riskData = this.performanceData.map(d => Math.abs(d.return) * 100);
        
        this.charts.risk = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.performanceData.map(d => d.date.toLocaleDateString()),
                datasets: [{
                    label: 'Daily Risk (%)',
                    data: riskData,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#ffffff'
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: { color: '#b3b3b3' },
                        grid: { color: '#404040' }
                    },
                    y: {
                        ticks: { 
                            color: '#b3b3b3',
                            callback: function(value) {
                                return value.toFixed(2) + '%';
                            }
                        },
                        grid: { color: '#404040' }
                    }
                }
            }
        });
    }

    poissonProbability(k, lambda) {
        // P(X = k) = (λ^k * e^(-λ)) / k!
        return (Math.pow(lambda, k) * Math.exp(-lambda)) / this.factorial(k);
    }

    factorial(n) {
        if (n <= 1) return 1;
        return n * this.factorial(n - 1);
    }

    cumulativePoissonProbability(k, lambda) {
        // P(X >= k) = 1 - P(X < k)
        let cumulative = 0;
        for (let i = 0; i < k; i++) {
            cumulative += this.poissonProbability(i, lambda);
        }
        return 1 - cumulative;
    }

    calculatePoisson() {
        const lambda = parseFloat(document.getElementById('lambda').value) || 2.5;
        
        // Update results
        document.getElementById('expectedEvents').textContent = lambda.toFixed(1);
        document.getElementById('prob1').textContent = 
            (this.cumulativePoissonProbability(1, lambda) * 100).toFixed(1) + '%';
        document.getElementById('prob2').textContent = 
            (this.cumulativePoissonProbability(2, lambda) * 100).toFixed(1) + '%';
        document.getElementById('prob3').textContent = 
            (this.cumulativePoissonProbability(3, lambda) * 100).toFixed(1) + '%';

        // Update Poisson chart
        if (this.charts.poisson) {
            const maxK = 10;
            const probabilities = [];
            for (let k = 0; k <= maxK; k++) {
                probabilities.push(this.poissonProbability(k, lambda));
            }
            this.charts.poisson.data.datasets[0].data = probabilities;
            this.charts.poisson.update();
        }
    }

    updateMetrics() {
        const returns = this.performanceData.map(d => d.return);
        const values = this.performanceData.map(d => d.value);
        
        // Calculate success rate (positive returns)
        const positiveReturns = returns.filter(r => r > 0).length;
        const successRate = (positiveReturns / returns.length * 100).toFixed(1);
        
        // Calculate average return
        const avgReturn = (returns.reduce((a, b) => a + b, 0) / returns.length * 100).toFixed(1);
        
        // Calculate Sharpe ratio (simplified)
        const avgReturnDaily = returns.reduce((a, b) => a + b, 0) / returns.length;
        const stdDev = Math.sqrt(returns.reduce((a, b) => a + Math.pow(b - avgReturnDaily, 2), 0) / returns.length);
        const sharpeRatio = (avgReturnDaily / stdDev * Math.sqrt(252)).toFixed(2); // Annualized
        
        // Calculate max drawdown
        let peak = values[0];
        let maxDD = 0;
        values.forEach(value => {
            if (value > peak) peak = value;
            const drawdown = (peak - value) / peak;
            if (drawdown > maxDD) maxDD = drawdown;
        });
        
        // Update display
        document.getElementById('successRate').textContent = successRate + '%';
        document.getElementById('avgReturn').textContent = avgReturn + '%';
        document.getElementById('sharpeRatio').textContent = sharpeRatio;
        document.getElementById('maxDrawdown').textContent = '-' + (maxDD * 100).toFixed(1) + '%';
    }

    populateActivityTable() {
        const activities = [
            { time: '14:32', strategy: 'Poisson A', action: 'BUY', result: '+2.4%' },
            { time: '14:15', strategy: 'Poisson B', action: 'SELL', result: '+1.8%' },
            { time: '13:58', strategy: 'Poisson C', action: 'BUY', result: '-0.7%' },
            { time: '13:42', strategy: 'Poisson A', action: 'REBALANCE', result: '+0.3%' },
            { time: '13:25', strategy: 'Poisson B', action: 'BUY', result: '+1.2%' }
        ];

        const tbody = document.getElementById('activityTable');
        tbody.innerHTML = activities.map(activity => `
            <tr class="border-b border-gray-800 hover:bg-gray-800 transition-colors">
                <td class="py-2">${activity.time}</td>
                <td class="py-2">${activity.strategy}</td>
                <td class="py-2">
                    <span class="px-2 py-1 rounded text-xs ${
                        activity.action === 'BUY' ? 'bg-green-600' :
                        activity.action === 'SELL' ? 'bg-red-600' : 'bg-blue-600'
                    }">
                        ${activity.action}
                    </span>
                </td>
                <td class="py-2 text-right ${
                    activity.result.startsWith('+') ? 'text-green-400' : 'text-red-400'
                }">
                    ${activity.result}
                </td>
            </tr>
        `).join('');
    }

    resetParams() {
        document.getElementById('lambda').value = '2.5';
        document.getElementById('timeWindow').value = '1d';
        document.getElementById('confidence').value = '95';
        document.getElementById('sampleSize').value = '1000';
        this.calculatePoisson();
    }
}

// Global functions for button clicks
function calculatePoisson() {
    if (window.dixonStrat) {
        window.dixonStrat.calculatePoisson();
    }
}

function resetParams() {
    if (window.dixonStrat) {
        window.dixonStrat.resetParams();
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.dixonStrat = new DixonStrat();
    
    // Add event listeners for parameter changes
    document.getElementById('lambda').addEventListener('input', calculatePoisson);
});