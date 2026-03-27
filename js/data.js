// Данные кейсов и подарков Easy Gift

// Телеграм подарки (не NFT, обычные)
const GIFTS = {
    cake: {
        id: 'cake',
        name: 'Кекс',
        emoji: '🧁',
        color: '#FFB6C1',
        value: 5
    },
    bear: {
        id: 'bear',
        name: 'Плюшевый медведь',
        emoji: '🧸',
        color: '#D2691E',
        value: 10
    },
    bouquet: {
        id: 'bouquet',
        name: 'Букет',
        emoji: '💐',
        color: '#FF69B4',
        value: 15
    },
    heart: {
        id: 'heart',
        name: 'Сердце',
        emoji: '❤️',
        color: '#DC143C',
        value: 25
    },
    fireplace: {
        id: 'fireplace',
        name: 'Камин',
        emoji: '🕯️',
        color: '#FF4500',
        value: 35
    },
    crown: {
        id: 'crown',
        name: 'Корона',
        emoji: '👑',
        color: '#FFD700',
        value: 50
    },
    star: {
        id: 'star',
        name: 'Звезда',
        emoji: '⭐',
        color: '#FFA500',
        value: 100
    },
    ring: {
        id: 'ring',
        name: 'Кольцо',
        emoji: '💍',
        color: '#C0C0C0',
        value: 75
    },
    diamond: {
        id: 'diamond',
        name: 'Бриллиант',
        emoji: '💎',
        color: '#00CED1',
        value: 150
    },
    rocket: {
        id: 'rocket',
        name: 'Ракета',
        emoji: '🚀',
        color: '#4169E1',
        value: 200
    }
};

// Кейсы
const CASES = [
    {
        id: 'standard',
        name: 'Стандартный',
        price: 10,
        color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        items: [
            { giftId: 'cake', probability: 0.30 },
            { giftId: 'bear', probability: 0.25 },
            { giftId: 'bouquet', probability: 0.20 },
            { giftId: 'heart', probability: 0.15 },
            { giftId: 'crown', probability: 0.08 },
            { giftId: 'star', probability: 0.02 }
        ]
    },
    {
        id: 'premium',
        name: 'Премиум',
        price: 50,
        color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        items: [
            { giftId: 'heart', probability: 0.25 },
            { giftId: 'fireplace', probability: 0.20 },
            { giftId: 'crown', probability: 0.15 },
            { giftId: 'star', probability: 0.15 },
            { giftId: 'ring', probability: 0.15 },
            { giftId: 'diamond', probability: 0.08 },
            { giftId: 'rocket', probability: 0.02 }
        ]
    },
    {
        id: 'legendary',
        name: 'Легендарный',
        price: 100,
        color: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
        items: [
            { giftId: 'crown', probability: 0.20 },
            { giftId: 'star', probability: 0.20 },
            { giftId: 'ring', probability: 0.20 },
            { giftId: 'diamond', probability: 0.25 },
            { giftId: 'rocket', probability: 0.15 }
        ]
    }
];

// Получить случайный подарок из кейса
function getRandomGift(caseId) {
    const caseData = CASES.find(c => c.id === caseId);
    if (!caseData) return null;

    const random = Math.random();
    let cumulativeProbability = 0;

    for (const item of caseData.items) {
        cumulativeProbability += item.probability;
        if (random <= cumulativeProbability) {
            return GIFTS[item.giftId];
        }
    }

    return GIFTS[caseData.items[caseData.items.length - 1].giftId];
}

// Получить все предметы для рулетки (с повторениями для эффекта)
function getRouletteItems(caseId, count = 50) {
    const caseData = CASES.find(c => c.id === caseId);
    if (!caseData) return [];

    const items = [];
    for (let i = 0; i < count; i++) {
        const randomIndex = Math.floor(Math.random() * caseData.items.length);
        items.push(GIFTS[caseData.items[randomIndex].giftId]);
    }
    return items;
}

// LocalStorage helpers
const STORAGE_KEYS = {
    BALANCE: 'easygift_balance',
    INVENTORY: 'easygift_inventory'
};

function getBalance() {
    return parseInt(localStorage.getItem(STORAGE_KEYS.BALANCE)) || 1000;
}

function setBalance(amount) {
    localStorage.setItem(STORAGE_KEYS.BALANCE, amount);
}

function getInventory() {
    const data = localStorage.getItem(STORAGE_KEYS.INVENTORY);
    return data ? JSON.parse(data) : [];
}

function addToInventory(gift, casePrice) {
    const inventory = getInventory();
    inventory.push({
        id: Date.now().toString(),
        giftId: gift.id,
        name: gift.name,
        emoji: gift.emoji,
        value: gift.value,
        date: new Date().toISOString(),
        withdrawn: false,
        sold: false,
        casePrice: casePrice
    });
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory));
}

function updateInventoryItem(itemId, updates) {
    const inventory = getInventory();
    const item = inventory.find(i => i.id === itemId);
    if (item) {
        Object.assign(item, updates);
        localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory));
    }
}

function sellItem(itemId) {
    const inventory = getInventory();
    const item = inventory.find(i => i.id === itemId);
    if (item && !item.sold) {
        const sellPrice = Math.floor(item.value * 0.7); // Продаем за 70% стоимости
        const currentBalance = getBalance();
        setBalance(currentBalance + sellPrice);
        item.sold = true;
        item.sellPrice = sellPrice;
        localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory));
        return sellPrice;
    }
    return 0;
}

function withdrawItem(itemId) {
    const inventory = getInventory();
    const item = inventory.find(i => i.id === itemId);
    if (item && !item.withdrawn && !item.sold) {
        item.withdrawn = true;
        localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory));
        return true;
    }
    return false;
}
