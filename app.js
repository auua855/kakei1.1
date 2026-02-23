// State and Data
const ITEMS = [
    { id: 1, title: '〇中村固定資産税', short: '中村固定資産税', type: 'fixed', isWithdrawal: false },
    { id: 2, title: '〇自宅固定資産税', short: '自宅固定資産税', type: 'fixed', isWithdrawal: false },
    { id: 3, title: '〇市県民税', short: '市県民税', type: 'fixed', isWithdrawal: false },
    { id: 4, title: '〇事業税', short: '事業税', type: 'fixed', isWithdrawal: true },
    { id: 5, title: '〇所得税', short: '所得税', type: 'fixed', isWithdrawal: true },
    { id: 6, title: '〇中村共用水道代', short: '中村共用水道代', type: 'fixed', isWithdrawal: false },
    { id: 7, title: '〇中村共用電気代', short: '中村共用電気代', type: 'fixed', isWithdrawal: false },
    { id: 8, title: '〇アマゾンプライム積立', short: 'アマプラ積立', type: 'fixed', isWithdrawal: true },
    { id: 9, title: '〇Dカード年会費積立', short: 'Dカード積立', type: 'fixed', isWithdrawal: true },
    { id: 10, title: '〇住宅ローン', short: '住宅ローン', type: 'fixed', isWithdrawal: false },
    { id: 11, title: '〇電話料金', short: '電話料金', type: 'fixed', isWithdrawal: false },
    { id: 12, title: '〇Ｄカード固定費', short: 'Ｄカード固定費', type: 'fixed', isWithdrawal: false },
    { id: 13, title: '□ガソリン代', short: 'ガソリン代', type: 'variable', isWithdrawal: false },
    { id: 14, title: '□灯油代', short: '灯油代', type: 'variable', isWithdrawal: false },
    { id: 15, title: '〇お祝い積立', short: 'お祝い積立', type: 'fixed', isWithdrawal: true },
    { id: 16, title: '〇医療費（毎月引き落とし）', short: '医療費', type: 'fixed', isWithdrawal: true },
    { id: 17, title: '□ネット通販 カード買い物', short: 'ネット通販', type: 'variable', isWithdrawal: false },
    { id: 18, title: '〇みもり', short: 'みもり', type: 'fixed', isWithdrawal: false },
    { id: 19, title: '□その他経費', short: 'その他経費', type: 'variable', isWithdrawal: false },
    { id: 20, title: '〇水道代', short: '水道代', type: 'fixed', isWithdrawal: false },
    { id: 21, title: '〇NHK', short: 'NHK', type: 'fixed', isWithdrawal: false },
    { id: 22, title: '〇車保険', short: '車保険', type: 'fixed', isWithdrawal: false },
    { id: 23, title: '□高速代', short: '高速代', type: 'variable', isWithdrawal: false },
    { id: 24, title: '〇生命保険', short: '生命保険', type: 'fixed', isWithdrawal: false },
    { id: 25, title: '〇火災保険自宅積立', short: '火災保険自宅積立', type: 'fixed', isWithdrawal: true },
    { id: 26, title: '〇火災保険中村積立', short: '火災保険中村積立', type: 'fixed', isWithdrawal: true },
    { id: 27, title: '〇スカパー', short: 'スカパー', type: 'fixed', isWithdrawal: false },
    { id: 28, title: '〇車リース代', short: '車リース代', type: 'fixed', isWithdrawal: false },
    { id: 29, title: '〇会計事務所積立', short: '会計事務所積立', type: 'fixed', isWithdrawal: true },
    { id: 30, title: '〇霊園管理費積立', short: '霊園管理費', type: 'fixed', isWithdrawal: true },
    { id: 31, title: '〇犬保険積立', short: '犬保険積立', type: 'fixed', isWithdrawal: true },
    { id: 32, title: '□その他', short: 'その他', type: 'variable', isWithdrawal: false },
    { id: 33, title: '〇電気代', short: '電気代', type: 'fixed', isWithdrawal: false },
    { id: 34, title: '△補填 (マイナス計算)', short: '補填', type: 'hoten', isWithdrawal: false }
];

const INCOME_ITEMS = [
    { id: 'inc1', title: '□中村' },
    { id: 'inc2', title: '□給料' }
];

let globalData = {
    fixedYearly: {},
    monthly: {},
    history: []
};

let currentViewMonth = new Date();

// Initialize
function init() {
    loadData();
    setupTabs();
    setupMonthNavigation();
    setupHistoryEvents();
    renderFixedSettings();
    updateMonthlyView();
    renderHistory();
}

function loadData() {
    const data = localStorage.getItem('kakkei_data');
    if (data) {
        globalData = JSON.parse(data);
        if (!globalData.monthly) globalData.monthly = {};
        if (!globalData.history) globalData.history = [];
    }
}

function saveData() {
    localStorage.setItem('kakkei_data', JSON.stringify(globalData));
}

const fmt = (num) => new Intl.NumberFormat('ja-JP').format(Math.round(num || 0));

function setupTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

            e.target.classList.add('active');
            const targetId = e.target.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');

            if (targetId === 'tab-results') {
                calculateAndRenderResults();
            } else if (targetId === 'tab-monthly') {
                updateMonthlyView();
            }
        });
    });
}

function renderFixedSettings() {
    const container = document.getElementById('settings-form');
    container.innerHTML = '';

    ITEMS.filter(item => item.type === 'fixed').forEach(item => {
        const div = document.createElement('div');
        div.className = 'input-group';
        const yearlyVal = globalData.fixedYearly[item.id] || 0;
        const monthlyVal = Math.round(yearlyVal / 12);

        div.innerHTML = `
            <label>${item.title} <span class="monthly-val">月額: ¥${fmt(monthlyVal)}</span></label>
            <div class="input-wrapper">
                <span>¥</span>
                <input type="number" data-id="${item.id}" value="${yearlyVal || ''}" placeholder="年間金額">
            </div>
        `;
        container.appendChild(div);
    });

    document.getElementById('save-settings').addEventListener('click', () => {
        container.querySelectorAll('input').forEach(input => {
            const id = input.getAttribute('data-id');
            const val = parseInt(input.value) || 0;
            globalData.fixedYearly[id] = val;
        });
        saveData();
        renderFixedSettings();
        alert('保存しました。月額が再計算されました。');
    });
}

function getMonthKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function setupMonthNavigation() {
    document.getElementById('prev-month').addEventListener('click', () => {
        currentViewMonth.setMonth(currentViewMonth.getMonth() - 1);
        updateMonthlyView();
    });
    document.getElementById('next-month').addEventListener('click', () => {
        currentViewMonth.setMonth(currentViewMonth.getMonth() + 1);
        updateMonthlyView();
    });
}

function ensureMonthlyData(key) {
    if (!globalData.monthly[key]) {
        globalData.monthly[key] = {
            incomes: {},
            variables: {},
            seikatsuhi: 0,
            actualBilling: 0,
            memo: ''
        };
    }
}

function updateMonthlyView() {
    const m = currentViewMonth.getMonth() + 1;
    const y = currentViewMonth.getFullYear();
    const nextM = m === 12 ? 1 : m + 1;

    document.getElementById('current-month-display').innerHTML = `${m}月分<br><span>(${m}/16〜${nextM}/15)</span>`;

    const key = getMonthKey(currentViewMonth);
    ensureMonthlyData(key);
    const mData = globalData.monthly[key];

    // Memo
    const memoEl = document.getElementById('monthly-memo');
    if (memoEl) memoEl.value = mData.memo || '';

    // Incomes
    const incCont = document.getElementById('income-inputs');
    incCont.innerHTML = '';
    INCOME_ITEMS.forEach(inc => {
        const div = document.createElement('div');
        div.className = 'input-group';
        div.innerHTML = `
            <label>${inc.title}</label>
            <div class="input-wrapper">
                <span>¥</span>
                <input type="number" class="inc-input" data-id="${inc.id}" value="${mData.incomes[inc.id] || ''}">
            </div>
        `;
        incCont.appendChild(div);
    });

    // Variables & Hoten
    const varCont = document.getElementById('variable-inputs');
    varCont.innerHTML = '';

    // Living Expenses (special)
    const lfDiv = document.createElement('div');
    lfDiv.className = 'input-group';
    lfDiv.innerHTML = `
        <label>生活費 (都度入力)</label>
        <div class="input-wrapper">
            <span>¥</span>
            <input type="number" id="seikatsuhi-input" value="${mData.seikatsuhi || ''}">
        </div>
    `;
    varCont.appendChild(lfDiv);

    ITEMS.filter(item => item.type === 'variable' || item.type === 'hoten').forEach(item => {
        const div = document.createElement('div');
        div.className = 'input-group';
        div.innerHTML = `
            <label>${item.title}</label>
            <div class="input-wrapper">
                <span>¥</span>
                <input type="number" class="var-input" data-id="${item.id}" value="${mData.variables[item.id] || ''}">
            </div>
        `;
        varCont.appendChild(div);
    });

    document.querySelectorAll('.inc-input, .var-input, #seikatsuhi-input, #monthly-memo').forEach(el => {
        el.addEventListener('input', () => {
            saveMonthlyData();
            updateLiveIncomeSum();
        });
    });

    updateLiveIncomeSum();
}

function saveMonthlyData() {
    const key = getMonthKey(currentViewMonth);
    ensureMonthlyData(key);
    const mData = globalData.monthly[key];

    document.querySelectorAll('.inc-input').forEach(el => {
        mData.incomes[el.getAttribute('data-id')] = parseInt(el.value) || 0;
    });
    document.querySelectorAll('.var-input').forEach(el => {
        mData.variables[el.getAttribute('data-id')] = parseInt(el.value) || 0;
    });
    mData.seikatsuhi = parseInt(document.getElementById('seikatsuhi-input').value) || 0;
    const memoEl = document.getElementById('monthly-memo');
    if (memoEl) mData.memo = memoEl.value;

    saveData();
}

function updateLiveIncomeSum() {
    const key = getMonthKey(currentViewMonth);
    const mData = globalData.monthly[key];
    let sum = 0;
    if (mData && mData.incomes) {
        sum = Object.values(mData.incomes).reduce((acc, val) => acc + (val || 0), 0);
    }
    document.getElementById('total-income-display').innerText = `¥${fmt(sum)}`;
}

function calculateAndRenderResults() {
    const key = getMonthKey(currentViewMonth);
    ensureMonthlyData(key);
    const mData = globalData.monthly[key];

    document.getElementById('result-month-title').innerText = `${currentViewMonth.getMonth() + 1}月分`;

    // 収入
    let totalIncome = Object.values(mData.incomes).reduce((a, b) => a + (b || 0), 0);

    // 経費
    let totalExpenses = 0;
    let withdrawalSumA = 0;
    let nakamuraTax = 0; // 1
    let jitakuTax = 0;   // 2
    let shikenTax = 0;   // 3

    let detTax = 0; // 4, 5
    let detAmz = 0; // 8
    let detDcard = 0; // 9
    let detOiwai = 0; // 15
    let detIryo = 0; // 16
    let detKasai = 0; // 25, 26
    let detKaikei = 0; // 29
    let detReien = 0; // 30
    let detDog = 0; // 31

    ITEMS.forEach(item => {
        let amount = 0;
        if (item.type === 'fixed') {
            const yearly = globalData.fixedYearly[item.id] || 0;
            amount = Math.round(yearly / 12);
        } else if (item.type === 'variable') {
            amount = mData.variables[item.id] || 0;
        } else if (item.type === 'hoten') {
            amount = -(mData.variables[item.id] || 0); // 補填はマイナス
        }

        totalExpenses += amount;

        if (item.isWithdrawal) {
            withdrawalSumA += amount;
        }

        if (item.id === 1) nakamuraTax = amount;
        if (item.id === 2) jitakuTax = amount;
        if (item.id === 3) shikenTax = amount;

        // 内訳計算
        if (item.id === 4 || item.id === 5) detTax += amount;
        if (item.id === 8) detAmz += amount;
        if (item.id === 9) detDcard += amount;
        if (item.id === 15) detOiwai += amount;
        if (item.id === 16) detIryo += amount;
        if (item.id === 25 || item.id === 26) detKasai += amount;
        if (item.id === 29) detKaikei += amount;
        if (item.id === 30) detReien += amount;
        if (item.id === 31) detDog += amount;
    });

    let seikatsuhi = mData.seikatsuhi || 0;

    // 使える金額 (残った金額)
    let usableAmount = totalIncome - totalExpenses - seikatsuhi;

    // 保存用データに格納
    mData.totalIncome = totalIncome;
    mData.totalExpenses = totalExpenses;
    mData.usableAmount = usableAmount;
    mData.withdrawalSumA = withdrawalSumA;

    // DOM Update
    document.getElementById('res-usable-amount').innerText = `¥${fmt(usableAmount)}`;

    // 振込金額
    document.getElementById('trans-seikatsu').innerText = `¥${fmt(seikatsuhi)}`;
    document.getElementById('trans-nakamura').innerText = `¥${fmt(nakamuraTax)}`;
    document.getElementById('trans-musashino').innerText = `¥${fmt(jitakuTax + shikenTax)}`;

    // 引き落とし
    document.getElementById('wd-target-sum').innerText = `¥${fmt(withdrawalSumA)}`;
    document.getElementById('wd-usable-sum').innerText = `¥${fmt(usableAmount)}`;
    document.getElementById('wd-total').innerText = `¥${fmt(withdrawalSumA + usableAmount)}`;

    // 引き落とし内訳
    document.getElementById('det-tax').innerText = `¥${fmt(detTax)}`;
    document.getElementById('det-amz').innerText = `¥${fmt(detAmz)}`;
    document.getElementById('det-dcard').innerText = `¥${fmt(detDcard)}`;
    document.getElementById('det-oiwai').innerText = `¥${fmt(detOiwai)}`;
    document.getElementById('det-iryo').innerText = `¥${fmt(detIryo)}`;
    document.getElementById('det-kasai').innerText = `¥${fmt(detKasai)}`;
    document.getElementById('det-kaikei').innerText = `¥${fmt(detKaikei)}`;
    document.getElementById('det-reien').innerText = `¥${fmt(detReien)}`;
    document.getElementById('det-dog').innerText = `¥${fmt(detDog)}`;

    // 実際の請求金額関連
    document.getElementById('actual-billing-input').value = mData.actualBilling || '';
    calculateBillingDifference();
}

function calculateBillingDifference() {
    const key = getMonthKey(currentViewMonth);
    const mData = globalData.monthly[key];
    if (!mData) return;

    // 対象経費: その他(32), その他経費(19), 高速代(23), ネット通販(17), みもり(18), ガソリン代(13), Dカード固定費(12)
    const targetIds = [32, 19, 23, 17, 18, 13, 12];
    let targetExpensesSum = 0;

    targetIds.forEach(id => {
        const item = ITEMS.find(i => i.id === id);
        if (!item) return;
        if (item.type === 'fixed') {
            const yearly = globalData.fixedYearly[item.id] || 0;
            targetExpensesSum += Math.round(yearly / 12);
        } else if (item.type === 'variable') {
            targetExpensesSum += mData.variables[item.id] || 0;
        }
    });

    document.getElementById('target-expenses-sum').innerText = `¥${fmt(targetExpensesSum)}`;

    const actualInput = document.getElementById('actual-billing-input');
    const actualBilling = parseInt(actualInput.value) || 0;
    const diff = targetExpensesSum - actualBilling;

    document.getElementById('billing-difference').innerText = `¥${fmt(diff)}`;

    // 値を保存
    mData.actualBilling = actualBilling;
    mData.targetExpensesSum = targetExpensesSum;
    mData.billingDiff = diff;
    saveData();
}

function setupHistoryEvents() {
    document.getElementById('actual-billing-input').addEventListener('input', calculateBillingDifference);
    document.getElementById('save-month-result').addEventListener('click', saveCurrentMonthToHistory);
    document.getElementById('download-csv').addEventListener('click', downloadHistoryCSV);

    document.getElementById('toggle-wd-details').addEventListener('click', () => {
        const area = document.getElementById('wd-details-area');
        if (area.style.display === 'none' || !area.style.display) {
            area.style.display = 'block';
        } else {
            area.style.display = 'none';
        }
    });
}

function saveCurrentMonthToHistory() {
    calculateAndRenderResults(); // 確実にもう一度計算
    const key = getMonthKey(currentViewMonth);
    const mData = globalData.monthly[key];

    // yyyy-mm を ◯年◯月分 に変換
    const [y, mStr] = key.split('-');
    const displayMonth = `${y}年${parseInt(mStr)}月分`;

    // 既存の同じ月の履歴があれば上書き、なければ追加
    const existingIndex = globalData.history.findIndex(h => h.key === key);

    const historyItem = {
        key: key,
        displayMonth: displayMonth,
        totalIncome: mData.totalIncome || 0,
        usableAmount: mData.usableAmount || 0,
        withdrawalTotal: (mData.withdrawalSumA || 0) + (mData.usableAmount || 0),
        billingDiff: mData.billingDiff || 0
    };

    if (existingIndex >= 0) {
        globalData.history[existingIndex] = historyItem;
    } else {
        globalData.history.push(historyItem);
    }

    // 年月順に降順ソート
    globalData.history.sort((a, b) => b.key.localeCompare(a.key));

    saveData();
    renderHistory();
    alert(`${displayMonth}の結果を履歴に保存しました。`);
}

function renderHistory() {
    const tbody = document.getElementById('history-tbody');
    tbody.innerHTML = '';

    globalData.history.forEach((h, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${h.displayMonth}</td>
            <td>¥${fmt(h.totalIncome)}</td>
            <td>¥${fmt(h.usableAmount)}</td>
            <td>¥${fmt(h.withdrawalTotal)}</td>
            <td>¥${fmt(h.billingDiff)}</td>
            <td><button class="del-history-btn" data-index="${index}">削除</button></td>
        `;
        tbody.appendChild(tr);
    });

    document.querySelectorAll('.del-history-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = e.target.getAttribute('data-index');
            if (confirm('この履歴を削除しますか？')) {
                globalData.history.splice(index, 1);
                saveData();
                renderHistory();
            }
        });
    });
}

function downloadHistoryCSV() {
    if (globalData.history.length === 0) {
        alert('保存された履歴がありません。');
        return;
    }

    // BOM for Excel
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
    csvContent += "月分,収入合計,残った金額,引落合計+残(A+B),請求差額\n";

    globalData.history.forEach(h => {
        const row = [
            h.displayMonth,
            h.totalIncome,
            h.usableAmount,
            h.withdrawalTotal,
            h.billingDiff
        ];
        csvContent += row.join(",") + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "家計管理_履歴.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// SW Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('SW Registered', reg))
            .catch(err => console.log('SW Reg FAIL', err));
    });
}

init();
