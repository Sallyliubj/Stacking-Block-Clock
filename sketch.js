let hourBlocks = [];
let minuteBlocks = [];
let secondBlocks = [];

let prevHour = -1;
let prevMinute = -1;
let prevSecond = -1;

let hourBlockHeight;
let minSecBlockHeight;
let blockWidth;

let fallingBlocks = [];

let canvasWidth = 900;
let canvasHeight = 800;
let headerHeight = 100;


function setup() {
    createCanvas(canvasWidth, canvasHeight);
    
    // calculate block sizes 
    let availableHeight = canvasHeight - headerHeight;
    hourBlockHeight = availableHeight / 24;
    minSecBlockHeight = availableHeight / 60;
    blockWidth = canvasWidth / 3.5;
    
    // initialize with current time
    let hr = hour() % 24;
    let min = minute();
    let sec = second();
    
    // pre-fill with existing blocks 
    for (let i = 0; i < hr; i++) {
        let color = getBlockColor('hour', i);
        hourBlocks.push({y: canvasHeight - (i + 1) * hourBlockHeight, settled: true, color: color});
    }
    for (let i = 0; i < min; i++) {
        let color = getBlockColor('minute', i);
        minuteBlocks.push({y: canvasHeight - (i + 1) * minSecBlockHeight, settled: true, color: color});
    }
    for (let i = 0; i < sec; i++) {
        let color = getBlockColor('second', i);
        secondBlocks.push({y: canvasHeight - (i + 1) * minSecBlockHeight, settled: true, color: color});
    }
    
    prevHour = hr;
    prevMinute = min;
    prevSecond = sec;
}

function draw() {
    let hr = hour() % 24;
    let min = minute();
    let sec = second();
    
    // check for minute changes and log to console
    if (min !== prevMinute && prevMinute !== -1) {
        console.log(min);
    }
    
    // detect hour change 
    if (hr !== prevHour && prevHour !== -1) {
        // check if we need to clear (when going from 23 to 0)
        if (hr === 0 && prevHour === 23) {
            hourBlocks = [];
        }
        addFallingBlock('hour', hr);
        prevHour = hr;
    }
    
    // add minute block
    if (min !== prevMinute && prevMinute !== -1) {
        // check if we need to clear (when going from 59 to 0)
        if (min === 0 && prevMinute === 59) {
            minuteBlocks = [];
        }
        addFallingBlock('minute', min);
        prevMinute = min;
    }
    
    // add second block
    if (sec !== prevSecond && prevSecond !== -1) {
        // check if need to clear (when going from 59 to 0)
        if (sec === 0 && prevSecond === 59) {
            secondBlocks = [];
        }
        addFallingBlock('second', sec);
        prevSecond = sec;
    }
    
    updateFallingBlocks();
    
    background(255);
    
    drawBlocks();
    // drawLabels();
    // drawCurrentTime(hr, min, sec);
}

function getBlockColor(type, count) {
    let colorIndex;

    if (type === 'hour') {
        // 4 colors for every 6 hours
        colorIndex = Math.floor(count / 6);
    } else {
        // 4 colors for every 15 minutes/seconds
        colorIndex = Math.floor(count / 15);
    }

    let colorPalettes = {
        hour: [
            [255, 120, 120], 
            [255, 180, 120],
            [255, 120, 180],
            [180, 120, 255]
        ],
        minute: [
            [120, 255, 120],
            [180, 255, 120],
            [120, 255, 180],
            [120, 180, 255]
        ],
        second: [
            [120, 150, 255],
            [180, 120, 255],
            [255, 120, 180],
            [255, 180, 120]
        ]
    };

    return colorPalettes[type][colorIndex % 4];
}

function addFallingBlock(type, count) {
    let x, targetY, blockHeight, color;
    let blocks;

    if (type === 'hour') {
        x = canvasWidth / 6;
        blockHeight = hourBlockHeight;
        targetY = canvasHeight - (hourBlocks.length + 1) * blockHeight;
        blocks = hourBlocks;
    } else if (type === 'minute') {
        x = canvasWidth / 2;
        blockHeight = minSecBlockHeight;
        targetY = canvasHeight - (minuteBlocks.length + 1) * blockHeight;
        blocks = minuteBlocks;
    } else { // second
        x = canvasWidth * 5 / 6;
        blockHeight = minSecBlockHeight;
        targetY = canvasHeight - (secondBlocks.length + 1) * blockHeight;
        blocks = secondBlocks;
    }

    color = getBlockColor(type, count);

    fallingBlocks.push({
        type: type,
        x: x,
        y: headerHeight - blockHeight,
        targetY: targetY,
        blockHeight: blockHeight,
        color: color,
        velocity: 0,
        gravity: 0.5,
        blocks: blocks,
        count: count
    });
}

function updateFallingBlocks() {
    for (let i = fallingBlocks.length - 1; i >= 0; i--) {
        let block = fallingBlocks[i];
        
        block.velocity += block.gravity;
        block.y += block.velocity;
        
        if (block.y >= block.targetY) {
            block.y = block.targetY;
            block.blocks.push({y: block.targetY, settled: true, color: block.color});
            fallingBlocks.splice(i, 1);
        }
    }
}

function drawBlocks() {
    // draw hour blocks
    for (let block of hourBlocks) {
        push();
        fill(block.color[0], block.color[1], block.color[2], 200);
        stroke(block.color[0] + 50, block.color[1] + 50, block.color[2] + 50);
        strokeWeight(2);
        rect(canvasWidth / 6 - blockWidth / 2, block.y, blockWidth, hourBlockHeight);
        pop();
    }

    // draw minute blocks
    for (let block of minuteBlocks) {
        push();
        fill(block.color[0], block.color[1], block.color[2], 200);
        stroke(block.color[0] + 50, block.color[1] + 50, block.color[2] + 50);
        strokeWeight(2);
        rect(canvasWidth / 2 - blockWidth / 2, block.y, blockWidth, minSecBlockHeight);
        pop();
    }

    // draw second blocks
    for (let block of secondBlocks) {
        push();
        fill(block.color[0], block.color[1], block.color[2], 200);
        stroke(block.color[0] + 50, block.color[1] + 50, block.color[2] + 50);
        strokeWeight(2);
        rect(canvasWidth * 5 / 6 - blockWidth / 2, block.y, blockWidth, minSecBlockHeight);
        pop();
    }

    // draw falling blocks
    for (let block of fallingBlocks) {
        push();
        fill(block.color[0], block.color[1], block.color[2], 220);
        stroke(block.color[0] + 50, block.color[1] + 50, block.color[2] + 50);
        strokeWeight(3);
        rect(block.x - blockWidth / 2, block.y, blockWidth, block.blockHeight);
        pop();
    }
}

// function drawLabels() {
    // draw header background
    // push();
    // fill(245, 245, 245, 240);
    // noStroke();
    // rect(0, 0, canvasWidth, headerHeight);
    // pop();
    
    // // separator line
    // push();
    // stroke(200);
    // strokeWeight(2);
    // line(0, headerHeight, canvasWidth, headerHeight);
    // pop();
    
    // textAlign(CENTER, TOP);
    // textFont('monospace');
    
    // // hour label
    // push();
    // fill(255, 200, 200);
    // textSize(22);
    // text('HOUR', canvasWidth / 6, 15);
    // textSize(36);
    // fill(255, 220, 220);
    // text(hourBlocks.length, canvasWidth / 6, 45);
    // pop();

    // // minute label
    // push();
    // fill(200, 255, 200);
    // textSize(22);
    // text('MINUTE', canvasWidth / 2, 15);
    // textSize(36);
    // fill(220, 255, 220);
    // text(minuteBlocks.length, canvasWidth / 2, 45);
    // pop();

    // // second label
    // push();
    // fill(200, 220, 255);
    // textSize(22);
    // text('SECOND', canvasWidth * 5 / 6, 15);
    // textSize(36);
    // fill(220, 240, 255);
    // text(secondBlocks.length, canvasWidth * 5 / 6, 45);
    // pop();
// }

function drawCurrentTime(hr, min, sec) {
    push();
    textAlign(CENTER, TOP);
    textSize(20);
    // dark text for light background
    fill(0);
    textFont('monospace');
    let timeStr = nf(hr, 2) + ':' + nf(min, 2) + ':' + nf(sec, 2);
    text(timeStr, canvasWidth / 2, 45);
    pop();
}