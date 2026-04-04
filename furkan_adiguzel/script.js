// ============================================
// PHASE 5: PERSISTENCE & RESET BUTTON
// ============================================
// Complete seesaw simulation with:
// - localStorage persistence
// - Reset button handler
// - Page load state restoration

// ============================================
// CONSTANTS
// ============================================

const PLANK_WIDTH = 400;
const PIVOT_X = PLANK_WIDTH / 2;
const MAX_ANGLE = 30;
const TORQUE_DIVISOR = 10;
const STORAGE_KEY = 'seesawState';

const OBJECT_COLORS = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
    '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B88B', '#B19EFF'
];

// ============================================
// GLOBAL STATE
// ============================================

let seesawObjects = [];

let seesawState = {
    objects: [],
    leftTorque: 0,
    rightTorque: 0,
    angle: 0
};

let objectIdCounter = 1;

// ============================================
// DOM REFERENCES
// ============================================

const plankElement = document.getElementById('plank');
const plankObjectsContainer = document.getElementById('plankObjects');
const leftWeightDisplay = document.getElementById('leftWeight');
const rightWeightDisplay = document.getElementById('rightWeight');
const resetButton = document.getElementById('resetButton');

// ============================================
// UTILITY FUNCTIONS
// ============================================

function generateRandomWeight() {
    return Math.floor(Math.random() * 10) + 1;
}

function getRandomColor() {
    return OBJECT_COLORS[Math.floor(Math.random() * OBJECT_COLORS.length)];
}

function calculateDistanceFromPivot(positionX) {
    return Math.abs(positionX - PIVOT_X);
}

function determineSide(positionX) {
    if (positionX < PIVOT_X) {
        return 'left';
    } else {
        return 'right';
    }
}

// ============================================
// PHYSICS CALCULATIONS
// ============================================

function calculateLeftTorque() {
    let leftTorque = 0;
    
    for (let i = 0; i < seesawObjects.length; i++) {
        let obj = seesawObjects[i];
        if (obj.side === 'left') {
            let torque = obj.weight * obj.distance;
            leftTorque += torque;
        }
    }
    
    return leftTorque;
}

function calculateRightTorque() {
    let rightTorque = 0;
    
    for (let i = 0; i < seesawObjects.length; i++) {
        let obj = seesawObjects[i];
        if (obj.side === 'right') {
            let torque = obj.weight * obj.distance;
            rightTorque += torque;
        }
    }
    
    return rightTorque;
}

function calculateAngle(leftTorque, rightTorque) {
    let torqueDifference = rightTorque - leftTorque;
    let angle = torqueDifference / TORQUE_DIVISOR;
    angle = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, angle));
    
    return angle;
}

// ============================================
// STATE UPDATE
// ============================================

function updateSeesawBalance() {
    let leftTorque = calculateLeftTorque();
    let rightTorque = calculateRightTorque();
    let angle = calculateAngle(leftTorque, rightTorque);
    
    seesawState.leftTorque = leftTorque;
    seesawState.rightTorque = rightTorque;
    seesawState.angle = angle;
    seesawState.objects = seesawObjects;
    
    // NEW: Save state to localStorage
    saveState();
}

// ============================================
// PERSISTENCE FUNCTIONS
// ============================================

// NEW: Save state to browser storage
function saveState() {
    let stateJson = JSON.stringify(seesawState);
    localStorage.setItem(STORAGE_KEY, stateJson);
}

// NEW: Load state from browser storage
function loadState() {
    let savedStateJson = localStorage.getItem(STORAGE_KEY);
    
    if (savedStateJson) {
        try {
            let savedState = JSON.parse(savedStateJson);
            seesawState = savedState;
            seesawObjects = savedState.objects;
            
            // Update counter to not reuse IDs
            if (seesawObjects.length > 0) {
                let maxId = Math.max(...seesawObjects.map(obj => obj.id));
                objectIdCounter = maxId + 1;
            }
        } catch (error) {
            console.error('Error loading state from localStorage:', error);
        }
    }
}

// ============================================
// RENDERING FUNCTIONS
// ============================================

function applyPlankRotation() {
    let angle = seesawState.angle;
    plankElement.style.transform = `rotate(${angle}deg)`;
}

function updateWeightDisplay() {
    let totalLeftWeight = 0;
    let totalRightWeight = 0;
    
    for (let i = 0; i < seesawObjects.length; i++) {
        let obj = seesawObjects[i];
        if (obj.side === 'left') {
            totalLeftWeight += obj.weight;
        } else {
            totalRightWeight += obj.weight;
        }
    }
    
    leftWeightDisplay.textContent = totalLeftWeight;
    rightWeightDisplay.textContent = totalRightWeight;
}

function renderObjects() {
    plankObjectsContainer.innerHTML = '';
    
    for (let i = 0; i < seesawObjects.length; i++) {
        let obj = seesawObjects[i];
        
        let objectElement = document.createElement('div');
        objectElement.className = 'object';
        objectElement.id = 'object-' + obj.id;
        objectElement.style.left = obj.positionX + 'px';
        objectElement.style.background = obj.color;
        objectElement.textContent = obj.weight + 'kg';
        
        plankObjectsContainer.appendChild(objectElement);
    }
}

function render() {
    applyPlankRotation();
    updateWeightDisplay();
    renderObjects();
}

// ============================================
// INTERACTION HANDLERS
// ============================================

function handlePlankClick(event) {
    let plankRect = plankElement.getBoundingClientRect();
    let clickX = event.clientX - plankRect.left;
    
    // Ensure click is within plank bounds
    if (clickX < 0 || clickX > PLANK_WIDTH) {
        return;
    }
    
    // Create new object
    let weight = generateRandomWeight();
    let distance = calculateDistanceFromPivot(clickX);
    let side = determineSide(clickX);
    
    let newObject = {
        id: objectIdCounter,
        weight: weight,
        positionX: clickX,
        distance: distance,
        side: side,
        color: getRandomColor()
    };
    
    // Add to array
    seesawObjects.push(newObject);
    objectIdCounter++;
    
    // Update physics and render
    updateSeesawBalance();
    render();
}

// NEW: Handle reset button click
function handleResetClick() {
    // Clear all objects
    seesawObjects = [];
    objectIdCounter = 1;
    
    // Reset state
    seesawState = {
        objects: [],
        leftTorque: 0,
        rightTorque: 0,
        angle: 0
    };
    
    // Clear localStorage
    localStorage.removeItem(STORAGE_KEY);
    
    // Update visuals
    render();
}

// ============================================
// INITIALIZATION
// ============================================

function initializeApp() {
    // Load saved state from localStorage
    loadState();
    
    // Attach event listeners
    plankElement.addEventListener('click', handlePlankClick);
    resetButton.addEventListener('click', handleResetClick);
    
    // Initial render
    render();
    
    console.log('Seesaw simulation ready! State loaded from localStorage.');
}

// Run initialization when page loads
document.addEventListener('DOMContentLoaded', initializeApp);
