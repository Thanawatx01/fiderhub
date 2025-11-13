function loadReport() {
    if (!requireLogin()) {
        return;
    }

    const storedItems = localStorage.getItem('lostItems');
    const items = storedItems ? JSON.parse(storedItems) : [];

    updateReportStatistics(items);
    updateTypeChart(items);
    updateStatusChart(items);
    updateRecentItemsTable(items);
    updateTypeStatistics(items);
}

function updateReportStatistics(items) {
    const total = items.length;
    const pending = items.filter(i => i.status === 'ยังไม่พบเจ้าของ').length;
    const found = items.filter(i => i.status === 'พบเจ้าของแล้ว').length;
    const successRate = total > 0 ? Math.round((found / total) * 100) : 0;
    const pendingPercent = total > 0 ? Math.round((pending / total) * 100) : 0;
    const foundPercent = total > 0 ? Math.round((found / total) * 100) : 0;

    document.getElementById('reportTotal').textContent = total;
    document.getElementById('reportPending').textContent = pending;
    document.getElementById('reportPendingPercent').textContent = `${pendingPercent}%`;
    document.getElementById('reportFound').textContent = found;
    document.getElementById('reportFoundPercent').textContent = `${foundPercent}%`;
    document.getElementById('reportSuccessRate').textContent = `${successRate}%`;
}

function updateTypeChart(items) {
    const chartContainer = document.getElementById('typeChart');
    if (!chartContainer) return;

    const typeCounts = {};
    items.forEach(item => {
        typeCounts[item.type] = (typeCounts[item.type] || 0) + 1;
    });

    const types = Object.keys(typeCounts);
    const counts = Object.values(typeCounts);
    const maxCount = Math.max(...counts, 1);

    if (types.length === 0) {
        chartContainer.innerHTML = '<p class="text-gray-500">ไม่มีข้อมูล</p>';
        return;
    }

    const colors = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
    
    chartContainer.innerHTML = types.map((type, index) => {
        const height = (counts[index] / maxCount) * 100;
        const color = colors[index % colors.length];
        return `
            <div class="flex flex-col items-center gap-2 flex-1">
                <div class="w-full bg-gray-200 rounded-t-lg relative" style="height: 200px;">
                    <div 
                        class="absolute bottom-0 w-full rounded-t-lg transition-all duration-500" 
                        style="height: ${height}%; background-color: ${color};"
                    ></div>
                </div>
                <div class="text-xs font-medium text-center">
                    <div class="font-semibold">${counts[index]}</div>
                    <div class="text-gray-600 mt-1">${type}</div>
                </div>
            </div>
        `;
    }).join('');

    const legendContainer = document.getElementById('typeLegend');
    if (legendContainer) {
        legendContainer.innerHTML = types.map((type, index) => {
            const color = colors[index % colors.length];
            return `
                <div class="flex items-center gap-2">
                    <div class="w-4 h-4 rounded" style="background-color: ${color};"></div>
                    <span class="text-sm text-gray-700">${type}</span>
                </div>
            `;
        }).join('');
    }
}

function updateStatusChart(items) {
    const chartContainer = document.getElementById('statusChart');
    if (!chartContainer) return;

    const pending = items.filter(i => i.status === 'ยังไม่พบเจ้าของ').length;
    const found = items.filter(i => i.status === 'พบเจ้าของแล้ว').length;
    const total = items.length;

    if (total === 0) {
        chartContainer.innerHTML = '<p class="text-gray-500">ไม่มีข้อมูล</p>';
        return;
    }

    const pendingPercent = (pending / total) * 100;
    const foundPercent = (found / total) * 100;

    chartContainer.innerHTML = `
        <div class="relative w-48 h-48">
            <svg class="transform -rotate-90 w-48 h-48">
                <circle
                    cx="96"
                    cy="96"
                    r="80"
                    fill="none"
                    stroke="#E5E7EB"
                    stroke-width="32"
                />
                <circle
                    cx="96"
                    cy="96"
                    r="80"
                    fill="none"
                    stroke="#F59E0B"
                    stroke-width="32"
                    stroke-dasharray="${2 * Math.PI * 80 * (pendingPercent / 100)} ${2 * Math.PI * 80}"
                    stroke-dashoffset="0"
                />
                <circle
                    cx="96"
                    cy="96"
                    r="80"
                    fill="none"
                    stroke="#10B981"
                    stroke-width="32"
                    stroke-dasharray="${2 * Math.PI * 80 * (foundPercent / 100)} ${2 * Math.PI * 80}"
                    stroke-dashoffset="${-2 * Math.PI * 80 * (pendingPercent / 100)}"
                />
            </svg>
            <div class="absolute inset-0 flex flex-col items-center justify-center">
                <div class="text-2xl font-bold text-gray-800">${total}</div>
                <div class="text-sm text-gray-600">รายการ</div>
            </div>
        </div>
        <div class="flex gap-6 mt-4">
            <div class="flex items-center gap-2">
                <div class="w-4 h-4 rounded-full bg-yellow-500"></div>
                <span class="text-sm">ยังไม่พบ (${pending})</span>
            </div>
            <div class="flex items-center gap-2">
                <div class="w-4 h-4 rounded-full bg-green-500"></div>
                <span class="text-sm">พบแล้ว (${found})</span>
            </div>
        </div>
    `;
}

function updateRecentItemsTable(items) {
    const tableBody = document.getElementById('recentItemsTable');
    if (!tableBody) return;

    const recentItems = [...items]
        .sort((a, b) => new Date(b.foundDate) - new Date(a.foundDate))
        .slice(0, 10);

    if (recentItems.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="px-4 py-8 text-center text-gray-500">ไม่มีข้อมูล</td></tr>';
        return;
    }

    tableBody.innerHTML = recentItems.map(item => `
        <tr class="hover:bg-gray-50">
            <td class="px-4 py-3 text-sm text-gray-800">${item.name}</td>
            <td class="px-4 py-3 text-sm text-gray-600">${item.type}</td>
            <td class="px-4 py-3 text-sm text-gray-600">${formatDate(item.foundDate)}</td>
            <td class="px-4 py-3 text-sm text-gray-600">${item.foundLocation}</td>
            <td class="px-4 py-3 text-sm">
                <span class="px-2 py-1 rounded-full text-xs ${
                    item.status === 'พบเจ้าของแล้ว' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                }">
                    ${item.status}
                </span>
            </td>
        </tr>
    `).join('');
}

function updateTypeStatistics(items) {
    const statsContainer = document.getElementById('typeStats');
    if (!statsContainer) return;

    const typeCounts = {};
    items.forEach(item => {
        if (!typeCounts[item.type]) {
            typeCounts[item.type] = { total: 0, pending: 0, found: 0 };
        }
        typeCounts[item.type].total++;
        if (item.status === 'ยังไม่พบเจ้าของ') {
            typeCounts[item.type].pending++;
        } else {
            typeCounts[item.type].found++;
        }
    });

    const types = Object.keys(typeCounts);
    if (types.length === 0) {
        statsContainer.innerHTML = '<p class="text-gray-500 text-center py-4">ไม่มีข้อมูล</p>';
        return;
    }

    statsContainer.innerHTML = types.map(type => {
        const stats = typeCounts[type];
        const foundPercent = stats.total > 0 ? Math.round((stats.found / stats.total) * 100) : 0;
        return `
            <div class="border border-gray-200 rounded-lg p-4">
                <div class="flex justify-between items-center mb-2">
                    <h3 class="font-semibold text-gray-800">${type}</h3>
                    <span class="text-sm text-gray-600">ทั้งหมด ${stats.total} รายการ</span>
                </div>
                <div class="flex gap-4 text-sm">
                    <div class="flex-1">
                        <div class="flex justify-between mb-1">
                            <span class="text-gray-600">ยังไม่พบ</span>
                            <span class="font-medium text-yellow-600">${stats.pending}</span>
                        </div>
                        <div class="w-full bg-gray-200 rounded-full h-2">
                            <div class="bg-yellow-500 h-2 rounded-full" style="width: ${stats.total > 0 ? (stats.pending / stats.total) * 100 : 0}%"></div>
                        </div>
                    </div>
                    <div class="flex-1">
                        <div class="flex justify-between mb-1">
                            <span class="text-gray-600">พบแล้ว</span>
                            <span class="font-medium text-green-600">${stats.found} (${foundPercent}%)</span>
                        </div>
                        <div class="w-full bg-gray-200 rounded-full h-2">
                            <div class="bg-green-500 h-2 rounded-full" style="width: ${stats.total > 0 ? (stats.found / stats.total) * 100 : 0}%"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

document.addEventListener('DOMContentLoaded', loadReport);

