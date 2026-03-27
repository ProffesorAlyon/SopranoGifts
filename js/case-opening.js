// Case Opening Animation - CS:GO Style

class CaseOpening {
    constructor() {
        this.overlay = null;
        this.track = null;
        this.isSpinning = false;
        this.currentCase = null;
        this.onComplete = null;
        this.animationId = null;
        this.items = [];
        this.finalItem = null;
    }

    init() {
        this.createOverlay();
        this.attachEventListeners();
    }

    createOverlay() {
        // Create overlay HTML
        this.overlay = document.createElement('div');
        this.overlay.className = 'case-opening-overlay';
        this.overlay.innerHTML = `
            <button class="sound-toggle" id="soundToggle">🔊</button>
            <button class="case-opening-close" id="closeOpening">✕</button>
            <div class="case-opening-header">
                <div class="case-opening-title">Открытие кейса</div>
                <div class="case-opening-subtitle">Удача на вашей стороне!</div>
            </div>
            <div class="roulette-container">
                <div class="roulette-marker"></div>
                <div class="roulette-window">
                    <div class="roulette-track" id="rouletteTrack"></div>
                </div>
            </div>
            <button class="case-opening-btn" id="openCaseBtn">Открыть кейс</button>
        `;

        document.body.appendChild(this.overlay);
        this.track = document.getElementById('rouletteTrack');
    }

    attachEventListeners() {
        const closeBtn = document.getElementById('closeOpening');
        const openBtn = document.getElementById('openCaseBtn');
        const soundToggle = document.getElementById('soundToggle');

        closeBtn.addEventListener('click', () => this.close());
        openBtn.addEventListener('click', () => this.startSpin());

        // Close on overlay click
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay && !this.isSpinning) {
                this.close();
            }
        });

        // Sound toggle
        let soundEnabled = true;
        soundToggle.addEventListener('click', () => {
            soundEnabled = !soundEnabled;
            soundToggle.textContent = soundEnabled ? '🔊' : '🔇';
            soundToggle.classList.toggle('muted', !soundEnabled);
        });
    }

    open(caseData) {
        this.currentCase = caseData;
        this.isSpinning = false;
        this.finalItem = null;

        // Generate roulette items
        this.generateRouletteItems();

        // Update title
        const title = this.overlay.querySelector('.case-opening-title');
        title.textContent = `Открытие: ${caseData.name}`;

        // Reset track position
        this.track.style.transform = 'translateX(0)';
        this.track.style.transition = 'none';

        // Enable button
        const openBtn = document.getElementById('openCaseBtn');
        openBtn.disabled = false;
        openBtn.textContent = `Открыть за ${caseData.price} ⭐`;
        openBtn.classList.remove('spinning');

        // Show overlay
        this.overlay.classList.add('active');

        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    }

    close() {
        if (this.isSpinning) return;

        this.overlay.classList.remove('active');
        document.body.style.overflow = '';

        // Cancel any pending animation
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    generateRouletteItems() {
        // Generate 50 random items for the roulette
        const items = [];
        const caseItems = this.currentCase.items;

        for (let i = 0; i < 50; i++) {
            const randomIndex = Math.floor(Math.random() * caseItems.length);
            const item = GIFTS[caseItems[randomIndex].giftId];
            items.push(item);
        }

        // Set winning item at position 42 (visible in center at end)
        this.winningIndex = 42;
        this.finalItem = getRandomGift(this.currentCase.id);
        items[this.winningIndex] = this.finalItem;

        this.items = items;
        this.renderItems();
    }

    renderItems() {
        this.track.innerHTML = this.items.map((item, index) => `
            <div class="roulette-item ${index === this.winningIndex ? 'winner' : ''}" data-index="${index}">
                <div class="roulette-item-emoji">${item.emoji}</div>
                <div class="roulette-item-name">${item.name}</div>
            </div>
        `).join('');
    }

    startSpin() {
        if (this.isSpinning) return;

        const openBtn = document.getElementById('openCaseBtn');
        const balance = getBalance();

        if (balance < this.currentCase.price) {
            alert('Недостаточно звезд! Пополните баланс.');
            return;
        }

        // Deduct balance
        setBalance(balance - this.currentCase.price);
        updateBalanceDisplay();

        this.isSpinning = true;
        openBtn.disabled = true;
        openBtn.textContent = 'Открывается...';
        openBtn.classList.add('spinning');

        // Calculate animation
        const itemWidth = 130; // item width + margin
        const centerOffset = window.innerWidth < 640 ? 50 : 60; // half of item width
        const targetPosition = (this.winningIndex * itemWidth) - (window.innerWidth / 2) + centerOffset + 300;

        // Animation phases
        const startTime = performance.now();
        const duration = 5000; // 5 seconds
        const startPosition = 0;

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function (easeOutQuart)
            const easeProgress = 1 - Math.pow(1 - progress, 4);

            const currentPosition = startPosition + (targetPosition * easeProgress);
            this.track.style.transform = `translateX(-${currentPosition}px)`;

            if (progress < 1) {
                this.animationId = requestAnimationFrame(animate);
            } else {
                this.onSpinComplete();
            }
        };

        this.animationId = requestAnimationFrame(animate);
    }

    onSpinComplete() {
        this.isSpinning = false;
        const openBtn = document.getElementById('openCaseBtn');
        openBtn.classList.remove('spinning');

        // Highlight winning item
        const winnerElement = this.track.querySelector(`[data-index="${this.winningIndex}"]`);
        if (winnerElement) {
            winnerElement.classList.add('winner-anim');
        }

        // Add to inventory
        addToInventory(this.finalItem, this.currentCase.price);

        // Delay before showing result
        setTimeout(() => {
            this.close();
            if (this.onComplete) {
                this.onComplete(this.finalItem);
            }
        }, 1500);
    }

    setOnComplete(callback) {
        this.onComplete = callback;
    }
}

// Create global instance
const caseOpening = new CaseOpening();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    caseOpening.init();
});
