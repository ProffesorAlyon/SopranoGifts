// Easy Gift App - Main Logic

// Update balance display
function updateBalanceDisplay() {
    const balanceElements = document.querySelectorAll('.balance-amount');
    const balance = getBalance();
    balanceElements.forEach(el => {
        el.textContent = balance.toLocaleString();
    });
}

// Show result modal
function showResultModal(gift) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay result-modal active';
    modal.innerHTML = `
        <div class="modal">
            <div class="modal-header">
                <div class="modal-title">🎉 Поздравляем!</div>
                <div class="modal-subtitle">Вы получили подарок</div>
            </div>
            <div class="modal-body">
                <div class="result-gift">
                    <span class="result-gift-emoji">${gift.emoji}</span>
                    <div class="result-gift-name">${gift.name}</div>
                    <div class="result-gift-value">${gift.value} ⭐</div>
                </div>
            </div>
            <div class="modal-footer result-buttons">
                <button class="btn btn-success" id="withdrawBtn">
                    📤 Вывести подарок
                </button>
                <button class="btn btn-primary" id="sellBtn">
                    💰 Продать за ${Math.floor(gift.value * 0.7)} ⭐
                </button>
                <button class="btn btn-secondary" id="continueBtn">
                    Продолжить
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';

    // Get the last added item from inventory
    const inventory = getInventory();
    const lastItem = inventory[inventory.length - 1];

    // Event listeners
    document.getElementById('withdrawBtn').addEventListener('click', () => {
        if (lastItem) {
            withdrawItem(lastItem.id);
            showNotification('Подарок выведен!', 'success');
        }
        closeModal();
    });

    document.getElementById('sellBtn').addEventListener('click', () => {
        if (lastItem) {
            const sellPrice = sellItem(lastItem.id);
            updateBalanceDisplay();
            showNotification(`Продано за ${sellPrice} ⭐`, 'success');
        }
        closeModal();
    });

    document.getElementById('continueBtn').addEventListener('click', closeModal);

    function closeModal() {
        modal.remove();
        document.body.style.overflow = '';
    }
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === 'success' ? '#34C759' : type === 'error' ? '#FF3B30' : '#6C5DD3'};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        font-weight: 600;
        z-index: 1000;
        animation: slideDown 0.3s ease;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideUp 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Render cases
function renderCases() {
    const container = document.getElementById('casesContainer');
    if (!container) return;

    container.innerHTML = CASES.map(caseData => `
        <div class="case-card" data-case-id="${caseData.id}">
            <div class="case-image" style="background: ${caseData.color};">
                <div class="case-image-bg"></div>
                <div class="case-image-content">📦</div>
            </div>
            <div class="case-info">
                <div class="case-name">${caseData.name}</div>
                <div class="case-price">
                    <span class="case-price-value">
                        <span class="star">⭐</span> ${caseData.price}
                    </span>
                    <button class="btn-open" data-case-id="${caseData.id}">Открыть</button>
                </div>
            </div>
        </div>
    `).join('');

    // Add click handlers
    container.querySelectorAll('.case-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-open')) {
                e.stopPropagation();
                const caseId = e.target.dataset.caseId;
                const caseData = CASES.find(c => c.id === caseId);
                if (caseData) {
                    openCase(caseData);
                }
            } else {
                const caseId = card.dataset.caseId;
                const caseData = CASES.find(c => c.id === caseId);
                if (caseData) {
                    openCase(caseData);
                }
            }
        });
    });
}

// Open case
function openCase(caseData) {
    caseOpening.open(caseData);
    caseOpening.setOnComplete((gift) => {
        showResultModal(gift);
    });
}

// Add animations to style
const style = document.createElement('style');
style.textContent = `
    @keyframes slideDown {
        from {
            transform: translateX(-50%) translateY(-100%);
            opacity: 0;
        }
        to {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
        }
    }
    @keyframes slideUp {
        from {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
        }
        to {
            transform: translateX(-50%) translateY(-100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    updateBalanceDisplay();
    renderCases();
});
