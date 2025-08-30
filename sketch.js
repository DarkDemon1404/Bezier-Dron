// sketch.js - p5.js interactive prototype for Bézier curves (drone trajectories)
// Controls: Drag points, drag obstacle. Use sliders for t on cubic and quadratic.

let canvasW = 900, canvasH = 600;
let pointsC = []; // cubic control points (A,B,C,D)
let pointsQ = []; // quad control points (E,F,G)
let obstacle = {x: 450, y: 300, r: 40};
let dragging = null;
let dragOffset = {x:0,y:0};

let showCubic = true, showQuad = true, showGrid = true;

// GUI elements (from DOM)
let tCubicSlider, tQuadSlider, tCubicVal, tQuadVal, showCubicCheckbox, showQuadCheckbox, showGridCheckbox;

function setup() {
  const canvas = createCanvas(canvasW, canvasH);
  canvas.parent('canvas-container');
  // initial points (in canvas coordinates)
  pointsC.push(createVector(100, 450)); // A
  pointsC.push(createVector(300, 150)); // B
  pointsC.push(createVector(600, 150)); // C
  pointsC.push(createVector(800, 450)); // D

  pointsQ.push(createVector(80, 120));  // E
  pointsQ.push(createVector(450, 80));  // F
  pointsQ.push(createVector(820, 120)); // G

  // attach DOM elements
  tCubicSlider = select('#tCubic');
  tQuadSlider = select('#tQuad');
  tCubicVal = select('#tCubicVal');
  tQuadVal = select('#tQuadVal');
  showCubicCheckbox = select('#showCubic');
  showQuadCheckbox = select('#showQuad');
  showGridCheckbox = select('#showGrid');

  // listeners
  tCubicSlider.input(()=> tCubicVal.html(parseFloat(tCubicSlider.value()).toFixed(2)));
  tQuadSlider.input(()=> tQuadVal.html(parseFloat(tQuadSlider.value()).toFixed(2)));
  showCubic = showCubicCheckbox.elt.checked;
  showQuad = showQuadCheckbox.elt.checked;
  showGrid = showGridCheckbox.elt.checked;
  showCubicCheckbox.changed(()=> showCubic = showCubicCheckbox.elt.checked);
  showQuadCheckbox.changed(()=> showQuad = showQuadCheckbox.elt.checked);
  showGridCheckbox.changed(()=> showGrid = showGridCheckbox.elt.checked);

  pixelDensity(1);
}

function draw() {
  background(250);
  // draw grid/axes
  if(showGrid) drawGrid();

  // draw obstacle
  noStroke();
  fill(255,60,60,80);
  circle(obstacle.x, obstacle.y, obstacle.r*2);
  stroke(200,0,0);
  noFill();
  circle(obstacle.x, obstacle.y, obstacle.r*2);

  // draw cubic curve
  if(showCubic){
    stroke(30,100,220);
    strokeWeight(2);
    noFill();
    beginShape();
    for(let t=0;t<=1.0001;t+=0.01){
      let p = bezierCubicPoint(t, pointsC);
      vertex(p.x, p.y);
    }
    endShape();
  }

  // draw quadratic curve
  if(showQuad){
    stroke(20,150,80);
    strokeWeight(2);
    noFill();
    beginShape();
    for(let t=0;t<=1.0001;t+=0.01){
      let p = bezierQuadraticPoint(t, pointsQ);
      vertex(p.x, p.y);
    }
    endShape();
  }

  // draw control polygons and points (cubic)
  drawControlPolygon(pointsC, color(150,30,30));
  // quadratic
  drawControlPolygon(pointsQ, color(150,0,150));

  // draw moving points and tangents
  let tC = float(tCubicSlider.value());
  let tQ = float(tQuadSlider.value());
  let Pc = bezierCubicPoint(tC, pointsC);
  let dPc = bezierCubicDerivative(tC, pointsC);
  let Pq = bezierQuadraticPoint(tQ, pointsQ);
  let dPq = bezierQuadraticDerivative(tQ, pointsQ);

  // cubic moving point
  fill(0); stroke(0);
  circle(Pc.x, Pc.y, 10);
  // tangent vector (scale down for visibility)
  stroke(0); strokeWeight(2);
  line(Pc.x, Pc.y, Pc.x + dPc.x*0.2, Pc.y + dPc.y*0.2);

  // quadratic moving point
  fill(0,200,200); stroke(0,150,150);
  circle(Pq.x, Pq.y, 10);
  stroke(0,150,150); strokeWeight(2);
  line(Pq.x, Pq.y, Pq.x + dPq.x*0.2, Pq.y + dPq.y*0.2);

  // labels
  noStroke();
  fill(0);
  textSize(12);
  text('Cúbica: P0..P3 (arrastrar puntos rojos)', 10, 18);
  text('Cuadrática: P0..P2 (arrastrar puntos morados)', 10, 36);
  text('Obstáculo (arrastrable): rojo semitransparente', 10, 54);
}

function drawGrid(){
  stroke(200); strokeWeight(1);
  for(let x=0;x<width;x+=40){
    line(x,0,x,height);
  }
  for(let y=0;y<height;y+=40){
    line(0,y,width,y);
  }
  // axes
  stroke(100); strokeWeight(1.5);
  line(0,height/2,width,height/2);
  line(width/2,0,width/2,height);
}

function drawControlPolygon(points, col){
  stroke(col); strokeWeight(1);
  noFill();
  beginShape();
  for(let p of points) vertex(p.x, p.y);
  endShape();
  // points
  for(let i=0;i<points.length;i++){
    let p = points[i];
    fill(col.levels[0], col.levels[1], col.levels[2]);
    stroke(0);
    circle(p.x, p.y, 10);
    fill(255); textSize(12); noStroke();
    text('P' + i, p.x+8, p.y-8);
  }
}

// Bézier helpers
function bezierQuadraticPoint(t, pts){
  let P0=pts[0], P1=pts[1], P2=pts[2];
  let x = (1-t)*(1-t)*P0.x + 2*(1-t)*t*P1.x + t*t*P2.x;
  let y = (1-t)*(1-t)*P0.y + 2*(1-t)*t*P1.y + t*t*P2.y;
  return createVector(x,y);
}
function bezierCubicPoint(t, pts){
  let P0=pts[0], P1=pts[1], P2=pts[2], P3=pts[3];
  let x = (1-t)*(1-t)*(1-t)*P0.x + 3*(1-t)*(1-t)*t*P1.x + 3*(1-t)*t*t*P2.x + t*t*t*P3.x;
  let y = (1-t)*(1-t)*(1-t)*P0.y + 3*(1-t)*(1-t)*t*P1.y + 3*(1-t)*t*t*P2.y + t*t*t*P3.y;
  return createVector(x,y);
}
function bezierQuadraticDerivative(t, pts){
  let P0=pts[0], P1=pts[1], P2=pts[2];
  let dx = 2*(1-t)*(P1.x - P0.x) + 2*t*(P2.x - P1.x);
  let dy = 2*(1-t)*(P1.y - P0.y) + 2*t*(P2.y - P1.y);
  return createVector(dx,dy);
}
function bezierCubicDerivative(t, pts){
  let P0=pts[0], P1=pts[1], P2=pts[2], P3=pts[3];
  let dx = 3*(1-t)*(1-t)*(P1.x - P0.x) + 6*(1-t)*t*(P2.x - P1.x) + 3*t*t*(P3.x - P2.x);
  let dy = 3*(1-t)*(1-t)*(P1.y - P0.y) + 6*(1-t)*t*(P2.y - P1.y) + 3*t*t*(P3.y - P2.y);
  return createVector(dx,dy);
}

// Interactivity: dragging points or obstacle
function mousePressed(){
  // only if inside canvas area
  if(mouseX < 0 || mouseY < 0 || mouseX > width || mouseY > height) return;
  // check control points
  for(let i=0;i<pointsC.length;i++){
    if(dist(mouseX, mouseY, pointsC[i].x, pointsC[i].y) < 10){
      dragging = {type:'pc', idx:i};
      dragOffset.x = pointsC[i].x - mouseX;
      dragOffset.y = pointsC[i].y - mouseY;
      return;
    }
  }
  for(let i=0;i<pointsQ.length;i++){
    if(dist(mouseX, mouseY, pointsQ[i].x, pointsQ[i].y) < 10){
      dragging = {type:'pq', idx:i};
      dragOffset.x = pointsQ[i].x - mouseX;
      dragOffset.y = pointsQ[i].y - mouseY;
      return;
    }
  }
  // obstacle
  if(dist(mouseX, mouseY, obstacle.x, obstacle.y) < obstacle.r){
    dragging = {type:'ob'};
    dragOffset.x = obstacle.x - mouseX;
    dragOffset.y = obstacle.y - mouseY;
    return;
  }
}

function mouseDragged(){
  if(!dragging) return;
  if(dragging.type === 'pc'){
    pointsC[dragging.idx].x = mouseX + dragOffset.x;
    pointsC[dragging.idx].y = mouseY + dragOffset.y;
  } else if(dragging.type === 'pq'){
    pointsQ[dragging.idx].x = mouseX + dragOffset.x;
    pointsQ[dragging.idx].y = mouseY + dragOffset.y;
  } else if(dragging.type === 'ob'){
    obstacle.x = mouseX + dragOffset.x;
    obstacle.y = mouseY + dragOffset.y;
  }
}

function mouseReleased(){
  dragging = null;
}
