// ===========================
// Configuration
// ===========================
const CONFIG = {
    password: "280766", // Change this to your secret password
    relationshipStartDate: new Date("2023-07-28T02:18:00"), // Change to your actual date
    imageCount: 6 // Number of card images we have
};

// ===========================
// Navigation System
// ===========================
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
}

// ===========================
// Password Section - PIN Pad
// ===========================
let pinCode = '';

function initPasswordSection() {
    const pinDisplay = document.querySelector('.pin-dots');
    const passwordError = document.getElementById('password-error');
    const pinButtons = document.querySelectorAll('.pin-btn');

    pinButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const number = btn.dataset.number;
            const action = btn.dataset.action;

            if (number) {
                // Add number to PIN
                if (pinCode.length < 10) {
                    pinCode += number;
                    updatePinDisplay();
                }
            } else if (action === 'delete') {
                // Delete last digit
                pinCode = pinCode.slice(0, -1);
                updatePinDisplay();
                passwordError.textContent = '';
            } else if (action === 'submit') {
                // Check password
                checkPassword();
            }
        });
    });

    function updatePinDisplay() {
        pinDisplay.innerHTML = '';
        for (let i = 0; i < pinCode.length; i++) {
            const dot = document.createElement('div');
            dot.className = 'pin-dot';
            pinDisplay.appendChild(dot);
        }
    }

    function checkPassword() {
        if (pinCode === CONFIG.password) {
            passwordError.textContent = '';
            pinCode = '';
            updatePinDisplay();
            showSection('matching-game-section');
            initMatchingGame();
        } else {
            passwordError.textContent = '🌸 ลองคิดดีๆนะ อาจจะเป็นตัวเลขที่มีความหมายกับเรา 😊';
            pinCode = '';
            updatePinDisplay();
        }
    }
}

// ===========================
// Matching Game
// ===========================
let matchingGameState = {
    cards: [],
    flippedCards: [],
    matchedPairs: 0,
    canFlip: true
};

function initMatchingGame() {
    const grid = document.getElementById('matching-grid');
    grid.innerHTML = '';

    // Create pairs of cards (use available images)
    const pairs = [];
    for (let i = 1; i <= CONFIG.imageCount; i++) {
        pairs.push(i, i);
    }

    // Shuffle cards
    const shuffled = pairs.sort(() => Math.random() - 0.5);

    // Create card elements
    shuffled.forEach((imageNum, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.index = index;
        card.dataset.value = imageNum;

        card.innerHTML = `
            <div class="card-face card-front">💕</div>
            <div class="card-face card-back">
                <img src="images/couple_card_${imageNum}_*.png" alt="Card ${imageNum}">
            </div>
        `;

        card.addEventListener('click', () => flipCard(card));
        grid.appendChild(card);
    });

    // Fix image paths after images are loaded
    setTimeout(() => {
        fixImagePaths();
    }, 100);

    matchingGameState = {
        cards: Array.from(grid.children),
        flippedCards: [],
        matchedPairs: 0,
        canFlip: true
    };
}

function fixImagePaths() {
    // Get actual image file names and update src
    const images = [
        't1.jpg',
        't2.jpg',
        't3.png',
        't4.png',
        't5.jpg',
        't6.jpg'
    ];

    document.querySelectorAll('.card-back img').forEach((img, index) => {
        const cardValue = parseInt(img.closest('.card').dataset.value);
        img.src = `images/${images[cardValue - 1]}`;
    });
}

function flipCard(card) {
    if (!matchingGameState.canFlip) return;
    if (card.classList.contains('flipped')) return;
    if (card.classList.contains('matched')) return;
    if (matchingGameState.flippedCards.length >= 2) return;

    // Flip the card
    card.classList.add('flipped');
    matchingGameState.flippedCards.push(card);

    // Check for match when 2 cards are flipped
    if (matchingGameState.flippedCards.length === 2) {
        matchingGameState.canFlip = false;
        setTimeout(checkMatch, 800);
    }
}

function checkMatch() {
    const [card1, card2] = matchingGameState.flippedCards;
    const value1 = card1.dataset.value;
    const value2 = card2.dataset.value;

    if (value1 === value2) {
        // Match found! Keep cards flipped open permanently
        // FORCE rotation with inline styles (highest priority)
        card1.style.transform = 'rotateY(180deg)';
        card1.style.transition = 'none';
        card2.style.transform = 'rotateY(180deg)';
        card2.style.transition = 'none';

        // Add both 'matched' AND 'flipped' classes (like the working test file)
        card1.classList.add('matched');
        card2.classList.add('matched');
        card1.classList.add('flipped');  // ← Explicitly keep flipped class
        card2.classList.add('flipped');  // ← Explicitly keep flipped class

        createHeartBurst(card1);
        createHeartBurst(card2);
        matchingGameState.matchedPairs++;

        // Check if game is complete
        if (matchingGameState.matchedPairs === CONFIG.imageCount) {
            setTimeout(() => {
                document.getElementById('matching-complete').classList.remove('hidden');
            }, 500);
        }
    } else {
        // No match, flip back after delay
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
        }, 500);
    }

    matchingGameState.flippedCards = [];
    matchingGameState.canFlip = true;
}

function createHeartBurst(element) {
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const hearts = ['❤️', '💕', '💖', '💗', '💝'];
    for (let i = 0; i < 5; i++) {
        const heart = document.createElement('div');
        heart.className = 'heart-particle';
        heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        heart.style.left = centerX + 'px';
        heart.style.top = centerY + 'px';

        const angle = (Math.PI * 2 * i) / 5;
        const distance = 50 + Math.random() * 50;
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance;

        heart.style.setProperty('--tx', tx + 'px');
        heart.style.setProperty('--ty', ty + 'px');

        document.body.appendChild(heart);

        setTimeout(() => heart.remove(), 1000);
    }
}

// Next button for matching game
document.getElementById('matching-next-btn')?.addEventListener('click', () => {
    showSection('jigsaw-section');
    initJigsawPuzzle();
});

// ===========================
// Jigsaw Puzzle
// ===========================
let jigsawState = {
    pieces: [],
    positions: [],
    draggedPiece: null,
    draggedIndex: null
};

function initJigsawPuzzle() {
    const grid = document.getElementById('jigsaw-grid');
    grid.innerHTML = '';

    // Create 9 puzzle pieces
    const positions = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const shuffled = positions.sort(() => Math.random() - 0.5);

    shuffled.forEach((correctPos, currentIndex) => {
        const piece = document.createElement('div');
        piece.className = 'puzzle-piece';
        piece.draggable = true;
        piece.dataset.correctPosition = correctPos;
        piece.dataset.currentIndex = currentIndex;

        // Set background position based on correct position
        const row = Math.floor(correctPos / 3);
        const col = correctPos % 3;
        piece.style.backgroundImage = 'url(images/t7.jpg)';
        piece.style.backgroundPosition = `${col * -100}% ${row * -100}%`;

        piece.addEventListener('dragstart', handleDragStart);
        piece.addEventListener('dragover', handleDragOver);
        piece.addEventListener('drop', handleDrop);
        piece.addEventListener('dragend', handleDragEnd);

        grid.appendChild(piece);
    });

    jigsawState.pieces = Array.from(grid.children);
    jigsawState.positions = shuffled;
}

function handleDragStart(e) {
    jigsawState.draggedPiece = e.target;
    jigsawState.draggedIndex = parseInt(e.target.dataset.currentIndex);
    e.target.classList.add('dragging');
}

function handleDragOver(e) {
    e.preventDefault();
}

function handleDrop(e) {
    e.preventDefault();

    if (e.target.classList.contains('puzzle-piece')) {
        const dropIndex = parseInt(e.target.dataset.currentIndex);
        swapPieces(jigsawState.draggedIndex, dropIndex);
    }
}

function swapPieces(fromIndex, toIndex) {
    // Swap positions
    const tempPos = jigsawState.positions[fromIndex];
    jigsawState.positions[fromIndex] = jigsawState.positions[toIndex];
    jigsawState.positions[toIndex] = tempPos;

    // Update visual positions
    updateJigsawVisuals();

    // Check if puzzle is solved
    setTimeout(checkJigsawComplete, 300);
}

// Touch support variables
let touchStartX = 0;
let touchStartY = 0;
let touchedPiece = null;
let touchClone = null;

function handleTouchStart(e) {
    e.preventDefault(); // Prevent scrolling while dragging
    const touch = e.touches[0];
    touchedPiece = e.target;

    // Store original index
    jigsawState.draggedIndex = parseInt(touchedPiece.dataset.currentIndex);

    // Create a clone for visual dragging
    touchClone = touchedPiece.cloneNode(true);
    touchClone.classList.add('dragging-clone');
    touchClone.style.position = 'fixed';
    touchClone.style.left = (touch.clientX - touchedPiece.offsetWidth / 2) + 'px';
    touchClone.style.top = (touch.clientY - touchedPiece.offsetHeight / 2) + 'px';
    touchClone.style.width = touchedPiece.offsetWidth + 'px';
    touchClone.style.height = touchedPiece.offsetHeight + 'px';
    touchClone.style.zIndex = '1000';
    touchClone.style.opacity = '0.8';
    touchClone.style.pointerEvents = 'none'; // Allow touch to pass through to check element below

    document.body.appendChild(touchClone);
    touchedPiece.style.opacity = '0.5';
}

function handleTouchMove(e) {
    e.preventDefault();
    if (!touchClone) return;

    const touch = e.touches[0];
    touchClone.style.left = (touch.clientX - touchClone.offsetWidth / 2) + 'px';
    touchClone.style.top = (touch.clientY - touchClone.offsetHeight / 2) + 'px';
}

function handleTouchEnd(e) {
    if (!touchClone) return;

    const touch = e.changedTouches[0];
    touchedPiece.style.opacity = '1';
    touchClone.remove();
    touchClone = null;

    // Find element below the drop point
    // We need to temporarily hide the clone (already done by removing) to see what's under
    const dropTarget = document.elementFromPoint(touch.clientX, touch.clientY);

    if (dropTarget && dropTarget.classList.contains('puzzle-piece')) {
        const dropIndex = parseInt(dropTarget.dataset.currentIndex);
        if (dropIndex !== jigsawState.draggedIndex) {
            swapPieces(jigsawState.draggedIndex, dropIndex);
        }
    }
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
}

function updateJigsawVisuals() {
    const grid = document.getElementById('jigsaw-grid');
    const newPieces = jigsawState.positions.map((correctPos, index) => {
        const piece = document.createElement('div');
        piece.className = 'puzzle-piece';
        piece.draggable = true;
        piece.dataset.correctPosition = correctPos;
        piece.dataset.currentIndex = index;

        const row = Math.floor(correctPos / 3);
        const col = correctPos % 3;
        piece.style.backgroundImage = 'url(images/t7.jpg)';
        piece.style.backgroundPosition = `${col * -100}% ${row * -100}%`;

        piece.addEventListener('dragstart', handleDragStart);
        piece.addEventListener('dragover', handleDragOver);
        piece.addEventListener('drop', handleDrop);
        piece.addEventListener('dragend', handleDragEnd);

        // Touch events
        piece.addEventListener('touchstart', handleTouchStart, { passive: false });
        piece.addEventListener('touchmove', handleTouchMove, { passive: false });
        piece.addEventListener('touchend', handleTouchEnd);

        return piece;
    });

    grid.innerHTML = '';
    newPieces.forEach(piece => grid.appendChild(piece));
    jigsawState.pieces = newPieces;
}

function checkJigsawComplete() {
    const isComplete = jigsawState.positions.every((pos, index) => pos === index);

    if (isComplete) {
        document.getElementById('jigsaw-complete').classList.remove('hidden');

        // Animate all pieces
        jigsawState.pieces.forEach((piece, index) => {
            setTimeout(() => {
                piece.style.transform = 'scale(1.05)';
                setTimeout(() => {
                    piece.style.transform = 'scale(1)';
                }, 200);
            }, index * 50);
        });
    }
}

// Next button for jigsaw
document.getElementById('jigsaw-next-btn')?.addEventListener('click', () => {
    showSection('time-counter-section');
    initTimeCounter();
});

// ===========================
// Time Counter
// ===========================
let timeCounterInterval;

function initTimeCounter() {
    updateTimeCounter();
    timeCounterInterval = setInterval(updateTimeCounter, 1000);
}

function updateTimeCounter() {
    const now = new Date();
    const diff = now - CONFIG.relationshipStartDate;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    document.getElementById('days').textContent = days;
    document.getElementById('hours').textContent = hours;
    document.getElementById('minutes').textContent = minutes;
    document.getElementById('seconds').textContent = seconds;
}

// Gallery button
document.getElementById('gallery-btn')?.addEventListener('click', () => {
    if (timeCounterInterval) {
        clearInterval(timeCounterInterval);
    }
    showSection('gallery-section');
    initGallery();
});

// ===========================
// Gallery - MOUSE DRAGGABLE
// ===========================
let galleryState = {
    currentIndex: 0,
    images: [
        't10.png',
        't2.jpg',
        't15.png',
        't4.png',
        't5.jpg',
        't6.jpg',
        't7.jpg',

        't9.png',
        't1.jpg',
        't11.png',
        't12.png',
        't13.png',
        't14.png',
        't3.png',
        't16.png',
        't17.png'

    ]
};

function initGallery() {
    const stack = document.getElementById('gallery-stack');
    stack.innerHTML = '';

    // Only show images from currentIndex onwards
    const remainingImages = galleryState.images.slice(galleryState.currentIndex);

    remainingImages.forEach((img, index) => {
        const card = document.createElement('div');
        card.className = 'gallery-card';
        // ลบ scale ออก - ให้การ์ดทุกใบขนาดเท่ากัน เพียงแค่ซ้อนกัน
        card.style.transform = `translateY(${index * 10}px)`;
        card.style.zIndex = remainingImages.length - index;

        if (index === 0) {
            card.classList.add('top');
        }

        card.innerHTML = `<img src="images/${img}" alt="Gallery ${galleryState.currentIndex + index + 1}">`;
        stack.appendChild(card);
    });

    // เก็บเฉพาะ touch swipe สำหรับมือถือ
    let touchStartX = 0;
    let touchEndX = 0;

    stack.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });

    stack.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });

    function handleSwipe() {
        if (touchStartX - touchEndX > 50) {
            nextGalleryImage();
        }
        if (touchEndX - touchStartX > 50) {
            prevGalleryImage();
        }
    }
}

function nextGalleryImage() {
    if (galleryState.currentIndex >= galleryState.images.length - 1) {
        // Last image, go to letter
        showSection('letter-section');
        initLetter();
        return;
    }

    const stack = document.getElementById('gallery-stack');
    const topCard = stack.children[0];

    topCard.classList.add('exit-right');

    setTimeout(() => {
        topCard.remove();
        galleryState.currentIndex++;

        if (stack.children[0]) {
            stack.children[0].classList.add('top');
        }
    }, 500);
}

function prevGalleryImage() {
    if (galleryState.currentIndex > 0) {
        galleryState.currentIndex--;
        initGallery(); // Reinitialize gallery with previous image
    }
}

// Gallery navigation buttons
document.getElementById('gallery-prev')?.addEventListener('click', prevGalleryImage);
document.getElementById('gallery-next')?.addEventListener('click', nextGalleryImage);

// ===========================
// Letter Section
// ===========================
function initLetter() {
    const envelope = document.getElementById('letter-envelope');
    const letterContent = document.getElementById('letter-content');

    envelope.addEventListener('click', () => {
        envelope.querySelector('.envelope').classList.add('open');

        setTimeout(() => {
            envelope.style.display = 'none';
            letterContent.classList.remove('hidden');
        }, 1000);
    });
}

// ===========================
// Bubble Effects (Always Running)
// ===========================
function initBubbleSystem() {
    setInterval(createBubble, 2000);
}

function createBubble() {
    const container = document.getElementById('bubble-container');
    const bubble = document.createElement('div');
    bubble.className = 'bubble';

    // Random horizontal position
    const startX = Math.random() * window.innerWidth;
    bubble.style.left = startX + 'px';
    bubble.style.bottom = '-100px';

    // Random animation duration
    const duration = 6 + Math.random() * 4;
    bubble.style.animationDuration = duration + 's';

    // Add random couple image
    const randomImage = Math.floor(Math.random() * CONFIG.imageCount) + 1;
    const images = [
        't1.jpg',
        't2.jpg',
        't3.png',
        't4.png',
        't5.jpg',
        't6.jpg'
    ];
    bubble.innerHTML = `<img src="images/${images[randomImage - 1]}" alt="Bubble">`;

    // Click to pop
    bubble.addEventListener('click', () => {
        popBubble(bubble);
    });

    container.appendChild(bubble);

    // Remove after animation
    setTimeout(() => {
        if (bubble.parentNode) {
            bubble.remove();
        }
    }, duration * 1000);
}

function popBubble(bubble) {
    const rect = bubble.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Create heart explosion
    const hearts = ['❤️', '💕', '💖', '💗', '💝', '💘'];
    for (let i = 0; i < 8; i++) {
        const heart = document.createElement('div');
        heart.className = 'heart-particle';
        heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        heart.style.left = centerX + 'px';
        heart.style.top = centerY + 'px';
        heart.style.position = 'fixed';
        heart.style.zIndex = '10000';

        const angle = (Math.PI * 2 * i) / 8;
        const distance = 60 + Math.random() * 60;
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance;

        heart.style.setProperty('--tx', tx + 'px');
        heart.style.setProperty('--ty', ty + 'px');

        document.body.appendChild(heart);

        setTimeout(() => heart.remove(), 1000);
    }

    bubble.remove();
}

// ===========================
// Initialize on Load
// ===========================
document.addEventListener('DOMContentLoaded', () => {
    initPasswordSection();
    initBubbleSystem();

    // Show first section
    showSection('password-section');
});
