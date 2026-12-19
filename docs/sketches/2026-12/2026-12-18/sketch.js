//2026-12-18
let img;
let imgG

function preload() {
    img = loadImage('assets/water.jpg');
    imgG = loadImage('assets/water.jpg');
}

function setup() {
    createCanvas(880, 880);
    frameRate(1);
    img.resize(img.width * 0.2, 0);    // 0 means: keep the same proportion
    imgG.resize(imgG.width * 0.2, 0);
    imgG.filter(GRAY);
}

function draw() {
    background(255);

    push();
    imageMode(CENTER);
    translate(width / 2, height / 2);
    image(imgG, 0, 0);
    pop();

    for (let i = 0; i < 45; i++) {
        let imgX = random(0, img.width);     // a random spot on the photo
        let imgY = random(0, img.height);
        let x = imgX + (width - img.width) / 2;    // the same spot on the canvas
        let y = imgY + (height - img.height) / 2;
        let c = img.get(imgX, imgY);
        fill(c);
        noStroke();
        ellipse(x, y, 30, 30);
    }
}