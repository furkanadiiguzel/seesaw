

const PLANK_WIDTH = 400;
const PIVOT_X = PLANK_WIDTH / 2; 
const MAX_ANGLE = 30;
const TORQUE_DIVISOR = 10;

let seesawObjects = [];

let seesawState = {
    objects: [],
    leftTorque: 0,
    rightTorque: 0,
    angle: 0
};

let objectIdCounter = 1;

//randomize function to create weight of objects 1 to 10 
function generateRandomWeight() {
    return Math.floor(Math.random() * 10) + 1;
}

//calculating distance from pivot to use real physics in project. 
//seesaw position will change not only the weight, but also according to distance
function calculateDistanceFromPivot(positionX) {
    return Math.abs(positionX - PIVOT_X);
}

//determining the position of the side of the object.
function determineSide(positionX) {
    if (positionX < PIVOT_X) {
        return 'left';
    } else {
        return 'right';
    }
}

//calculating torques of both sides using distance and weight. 
//I will use them to calculate the angle of the seesaw.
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

// Calculate angle from torque difference
// Formula: angle = (rightTorque - leftTorque) / TORQUE_DIVISOR
// Clamped between -MAX_ANGLE and +MAX_ANGLE
function calculateAngle(leftTorque, rightTorque) {
    let torqueDifference = rightTorque - leftTorque;
    let angle = torqueDifference / TORQUE_DIVISOR;
    angle = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, angle));
    
    return angle;
}

function updateSeesawBalance() {
    // Recalculate all physics
    let leftTorque = calculateLeftTorque();
    let rightTorque = calculateRightTorque();
    let angle = calculateAngle(leftTorque, rightTorque);
    
    // Update state object
    seesawState.leftTorque = leftTorque;
    seesawState.rightTorque = rightTorque;
    seesawState.angle = angle;
    seesawState.objects = seesawObjects;
    
}

//initilation
document.addEventListener('DOMContentLoaded', function() {
    console.log('Phase 2: Data model and physics ready');
    console.log('Constants:', { PLANK_WIDTH, PIVOT_X, MAX_ANGLE, TORQUE_DIVISOR });
});
