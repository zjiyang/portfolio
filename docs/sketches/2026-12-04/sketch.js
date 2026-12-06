// 2026-12-04

let img;

function preload() {
    img = loadImage('assets/water.jpg');
}

function setup() {
    createCanvas(880, 880);
    img.filter(GRAY);
}

function draw() {
    background(255);
    imageMode(CENTER)
    translate(width/2, height/2);
    scale(0.2);
    push();
    image(img, 0, 0);
    pop();
}
