let allItems = [];

function loadItems() {
    const storedItems = localStorage.getItem('lostItems');
    if (storedItems) {
        allItems = JSON.parse(storedItems);
        displayItems(allItems);
    } else {
        try {
            fetch('data/items.json')
                .then(response => response.json())
                .then(data => {
                    allItems = data;
                    localStorage.setItem('lostItems', JSON.stringify(allItems));
                    displayItems(allItems);
                })
                .catch(error => {
                    console.error('Error loading items:', error);
                    allItems = [];
                    displayItems(allItems);
                });
        } catch (error) {
            console.error('Error loading items:', error);
            allItems = [];
            displayItems(allItems);
        }
    }
}

function displayItems(items) {
    const resultsDiv = document.getElementById('results');
    const noResultsDiv = document.getElementById('noResults');
    
    if (items.length === 0) {
        resultsDiv.innerHTML = '';
        noResultsDiv.classList.remove('hidden');
        return;
    }
    
    noResultsDiv.classList.add('hidden');
    resultsDiv.innerHTML = items.map(item => `
        <div class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
            <div class="flex justify-between items-start mb-3">
                <h3 class="text-xl font-semibold text-gray-800">${item.name}</h3>
                <span class="px-3 py-1 text-xs rounded-full ${
                    item.status === 'พบเจ้าของแล้ว' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                }">
                    ${item.status}
                </span>
            </div>
            <div class="space-y-2 text-sm text-gray-600">
                <p><span class="font-medium">ประเภท:</span> ${item.type}</p>
                <p><span class="font-medium">วันที่พบ:</span> ${formatDate(item.foundDate)}</p>
                <p><span class="font-medium">สถานที่พบ:</span> ${item.foundLocation}</p>
                ${item.description ? `<p class="mt-2">${item.description}</p>` : ''}
                ${item.contact ? `<p class="mt-2"><span class="font-medium">ติดต่อ:</span> ${item.contact}</p>` : ''}
            </div>
        </div>
    `).join('');
}

function searchItems() {
    const searchName = document.getElementById('searchName').value.toLowerCase().trim();
    const searchType = document.getElementById('searchType').value;
    
    let filteredItems = allItems;
    
    if (searchName) {
        filteredItems = filteredItems.filter(item => 
            item.name.toLowerCase().includes(searchName)
        );
    }
    
    if (searchType) {
        filteredItems = filteredItems.filter(item => 
            item.type === searchType
        );
    }
    
    displayItems(filteredItems);
}

function clearSearch() {
    document.getElementById('searchName').value = '';
    document.getElementById('searchType').value = '';
    displayItems(allItems);
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

document.addEventListener('DOMContentLoaded', loadItems);

