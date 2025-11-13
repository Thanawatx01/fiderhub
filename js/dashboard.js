let items = [];
let users = [];
let currentTab = 'items';

function loadData() {
    if (!requireLogin()) {
        return;
    }

    const storedItems = localStorage.getItem('lostItems');
    if (storedItems) {
        items = JSON.parse(storedItems);
    } else {
        try {
            fetch('data/items.json')
                .then(res => res.json())
                .then(data => {
                    items = data;
                    localStorage.setItem('lostItems', JSON.stringify(items));
                    updateAll();
                })
                .catch(() => {
                    items = [];
                    updateAll();
                });
        } catch (e) {
            items = [];
            updateAll();
        }
    }

    initializeUsers().then(loadedUsers => {
        users = loadedUsers;
        updateAll();
        displayUserInfo();
    });
}

function updateAll() {
    displayItems();
    displayUsers();
    updateStatistics();
    updateChart();
}

function displayUserInfo() {
    const user = getCurrentUser();
    if (user) {
        const userInfo = document.getElementById('userInfo');
        if (userInfo) {
            userInfo.textContent = `สวัสดี, ${user.name}`;
        }
    }
}

function updateStatistics() {
    const total = items.length;
    const pending = items.filter(i => i.status === 'ยังไม่พบเจ้าของ').length;
    const found = items.filter(i => i.status === 'พบเจ้าของแล้ว').length;
    const totalUsers = users.length;

    document.getElementById('statTotal').textContent = total;
    document.getElementById('statPending').textContent = pending;
    document.getElementById('statFound').textContent = found;
    document.getElementById('statUsers').textContent = totalUsers;
}

function updateChart() {
    const chartContainer = document.getElementById('chartContainer');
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
}

function showTab(tab) {
    currentTab = tab;
    
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('border-indigo-500', 'text-indigo-600');
        btn.classList.add('border-transparent', 'text-gray-500');
    });
    
    if (tab === 'items') {
        document.getElementById('tab-items').classList.add('border-indigo-500', 'text-indigo-600');
        document.getElementById('tab-items').classList.remove('border-transparent', 'text-gray-500');
        document.getElementById('items-tab').classList.remove('hidden');
        document.getElementById('users-tab').classList.add('hidden');
    } else {
        document.getElementById('tab-users').classList.add('border-indigo-500', 'text-indigo-600');
        document.getElementById('tab-users').classList.remove('border-transparent', 'text-gray-500');
        document.getElementById('items-tab').classList.add('hidden');
        document.getElementById('users-tab').classList.remove('hidden');
    }
}

function displayItems() {
    const itemsList = document.getElementById('items-list');
    if (!itemsList) return;
    
    if (items.length === 0) {
        itemsList.innerHTML = '<p class="text-gray-500 text-center py-8">ยังไม่มีรายการของหาย</p>';
        return;
    }
    
    itemsList.innerHTML = items.map(item => `
        <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
            <div class="flex justify-between items-start mb-3">
                <div>
                    <h3 class="text-lg font-semibold">${item.name}</h3>
                    <p class="text-sm text-gray-600">${item.type}</p>
                </div>
                <span class="px-2 py-1 text-xs rounded-full ${
                    item.status === 'พบเจ้าของแล้ว' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                }">
                    ${item.status}
                </span>
            </div>
            <p class="text-sm text-gray-600 mb-2">${item.description || '-'}</p>
            <div class="text-xs text-gray-500 space-y-1">
                <p>วันที่พบ: ${item.foundDate}</p>
                <p>สถานที่: ${item.foundLocation}</p>
            </div>
            <div class="mt-4 flex gap-2">
                <button onclick="editItem(${item.id})" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm">
                    แก้ไข
                </button>
                <button onclick="deleteItem(${item.id})" class="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded text-sm">
                    ลบ
                </button>
            </div>
        </div>
    `).join('');
}

function displayUsers() {
    const usersList = document.getElementById('users-list');
    if (!usersList) return;
    
    if (users.length === 0) {
        usersList.innerHTML = '<p class="text-gray-500 text-center py-8">ยังไม่มีผู้ใช้</p>';
        return;
    }
    
    usersList.innerHTML = users.map(user => `
        <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
            <div class="flex justify-between items-start mb-3">
                <div>
                    <h3 class="text-lg font-semibold">${user.name}</h3>
                    <p class="text-sm text-gray-600">${user.email}</p>
                </div>
                <span class="px-2 py-1 text-xs rounded-full ${
                    user.role === 'admin' 
                        ? 'bg-purple-100 text-purple-800' 
                        : user.role === 'staff'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-800'
                }">
                    ${getRoleName(user.role)}
                </span>
            </div>
            <p class="text-xs text-gray-500">สร้างเมื่อ: ${user.createdAt}</p>
            <div class="mt-4 flex gap-2">
                <button onclick="editUser(${user.id})" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm">
                    แก้ไข
                </button>
                <button onclick="deleteUser(${user.id})" class="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded text-sm">
                    ลบ
                </button>
            </div>
        </div>
    `).join('');
}

function getRoleName(role) {
    const roles = {
        'admin': 'ผู้ดูแลระบบ',
        'staff': 'เจ้าหน้าที่',
        'user': 'ผู้ใช้ทั่วไป'
    };
    return roles[role] || role;
}

function openItemModal(itemId = null) {
    const modal = document.getElementById('itemModal');
    const form = document.getElementById('itemForm');
    const title = document.getElementById('itemModalTitle');
    
    if (itemId) {
        const item = items.find(i => i.id === itemId);
        if (item) {
            title.textContent = 'แก้ไขของหาย';
            document.getElementById('itemId').value = item.id;
            document.getElementById('itemName').value = item.name;
            document.getElementById('itemType').value = item.type;
            document.getElementById('itemDescription').value = item.description || '';
            document.getElementById('itemFoundDate').value = item.foundDate;
            document.getElementById('itemFoundLocation').value = item.foundLocation;
            document.getElementById('itemStatus').value = item.status;
            document.getElementById('itemContact').value = item.contact || '';
        }
    } else {
        title.textContent = 'เพิ่มของหาย';
        form.reset();
        document.getElementById('itemId').value = '';
        document.getElementById('itemFoundDate').value = new Date().toISOString().split('T')[0];
    }
    
    modal.classList.remove('hidden');
}

function closeItemModal() {
    document.getElementById('itemModal').classList.add('hidden');
    document.getElementById('itemForm').reset();
}

async function saveItem(event) {
    event.preventDefault();
    
    const itemId = document.getElementById('itemId').value;
    const itemData = {
        name: document.getElementById('itemName').value,
        type: document.getElementById('itemType').value,
        description: document.getElementById('itemDescription').value,
        foundDate: document.getElementById('itemFoundDate').value,
        foundLocation: document.getElementById('itemFoundLocation').value,
        status: document.getElementById('itemStatus').value,
        contact: document.getElementById('itemContact').value,
        image: ''
    };
    
    if (itemId) {
        const index = items.findIndex(i => i.id === parseInt(itemId));
        if (index !== -1) {
            items[index] = { ...items[index], ...itemData };
        }
    } else {
        const newId = items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
        items.push({ id: newId, ...itemData });
    }
    
    await saveItemsToStorage();
    updateAll();
    closeItemModal();
}

function editItem(id) {
    openItemModal(id);
}

async function deleteItem(id) {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบรายการนี้?')) {
        items = items.filter(item => item.id !== id);
        await saveItemsToStorage();
        updateAll();
    }
}

function openUserModal(userId = null) {
    const modal = document.getElementById('userModal');
    const form = document.getElementById('userForm');
    const title = document.getElementById('userModalTitle');
    const passwordField = document.getElementById('userPassword');
    
    if (userId) {
        const user = users.find(u => u.id === userId);
        if (user) {
            title.textContent = 'แก้ไขผู้ใช้';
            document.getElementById('userId').value = user.id;
            document.getElementById('userName').value = user.name;
            document.getElementById('userEmail').value = user.email;
            document.getElementById('userRole').value = user.role;
            passwordField.required = false;
            passwordField.placeholder = 'เว้นว่างไว้ถ้าไม่ต้องการเปลี่ยนรหัสผ่าน';
        }
    } else {
        title.textContent = 'เพิ่มผู้ใช้';
        form.reset();
        document.getElementById('userId').value = '';
        passwordField.required = true;
        passwordField.placeholder = '';
    }
    
    modal.classList.remove('hidden');
}

function closeUserModal() {
    document.getElementById('userModal').classList.add('hidden');
    document.getElementById('userForm').reset();
    document.getElementById('userPassword').required = true;
    document.getElementById('userPassword').placeholder = '';
}

async function saveUser(event) {
    event.preventDefault();
    
    const userId = document.getElementById('userId').value;
    const password = document.getElementById('userPassword').value;
    const userData = {
        name: document.getElementById('userName').value,
        email: document.getElementById('userEmail').value,
        role: document.getElementById('userRole').value
    };
    
    if (userId) {
        const index = users.findIndex(u => u.id === parseInt(userId));
        if (index !== -1) {
            if (password) {
                userData.password = password;
            } else {
                userData.password = users[index].password;
            }
            users[index] = { ...users[index], ...userData };
        }
    } else {
        if (!password) {
            alert('กรุณากรอกรหัสผ่าน');
            return;
        }
        const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
        users.push({ 
            id: newId, 
            ...userData,
            password: password,
            createdAt: new Date().toISOString().split('T')[0]
        });
    }
    
    await saveUsersToStorage();
    displayUsers();
    closeUserModal();
}

function editUser(id) {
    openUserModal(id);
}

async function deleteUser(id) {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบผู้ใช้นี้?')) {
        users = users.filter(user => user.id !== id);
        await saveUsersToStorage();
        displayUsers();
    }
}

async function saveItemsToStorage() {
    localStorage.setItem('lostItems', JSON.stringify(items));
    try {
        const response = await fetch('/api/items', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(items)
        });
        if (response.ok) {
            console.log('Items saved to JSON file');
        }
    } catch (error) {
        console.log('Could not save to server:', error);
    }
}

async function saveUsersToStorage() {
    localStorage.setItem('users', JSON.stringify(users));
    try {
        const response = await fetch('/api/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(users)
        });
        if (response.ok) {
            console.log('Users saved to JSON file');
        }
    } catch (error) {
        console.log('Could not save to server:', error);
    }
}

document.addEventListener('DOMContentLoaded', loadData);
