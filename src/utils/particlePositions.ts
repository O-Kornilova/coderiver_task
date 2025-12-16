import * as THREE from 'three';

// SVG path дані з експортованих файлів
const pathData = [
  // Vector 388 (фіолетова хвиля, найближча)
  "M-23 148.884C-19.5 133.058 3.1 99.0574 65.5 89.6561C143.5 77.9046 168.5 94.8268 191 101.408C213.5 107.989 221.5 124.911 258 127.731C294.5 130.552 336 49.701 372.5 60.5124C409 71.3238 456.5 75.0842 476 101.408C495.5 127.731 601.5 156.405 622.5 182.729C643.5 209.052 678.5 245.717 712 260.289C745.5 274.861 789 282.852 808.5 282.852C824.1 282.852 861.667 267.81 878.5 260.289",
  
  // Vector 387 (фіолетова хвиля, середня)
  "M-23 223.279C-19.5 207.453 3.1 173.452 65.5 164.051C143.5 152.3 168.5 169.222 191 175.803C213.5 182.383 221.5 199.306 258 202.126C294.5 204.946 336 124.096 372.5 134.907C409 145.719 456.5 149.479 476 175.803C495.5 202.126 601.5 230.8 622.5 257.124C643.5 283.447 678.5 320.112 712 334.684C745.5 349.256 789 357.247 808.5 357.247C824.1 357.247 861.667 342.205 878.5 334.684",
];

/**
 * Парсить SVG path команди та витягує координати точок
 */
function parseSVGPath(pathString: string): THREE.Vector2[] {
  const points: THREE.Vector2[] = [];
  
  // Спрощений парсер для M (moveTo) та C (cubic Bezier)
  const commands = pathString.match(/[MC][^MC]*/g) || [];
  
  commands.forEach(cmd => {
    const type = cmd[0];
    const coords = cmd.slice(1).trim().split(/[\s,]+/).map(Number);
    
    if (type === 'M' && coords.length >= 2) {
      // MoveTo - стартова точка
      points.push(new THREE.Vector2(coords[0], coords[1]));
    } else if (type === 'C' && coords.length >= 6) {
      // Cubic Bezier - беремо всі контрольні точки та кінцеву
      // coords: [cp1x, cp1y, cp2x, cp2y, x, y]
      points.push(new THREE.Vector2(coords[0], coords[1]));
      points.push(new THREE.Vector2(coords[2], coords[3]));
      points.push(new THREE.Vector2(coords[4], coords[5]));
    }
  });
  
  return points;
}

/**
 * Інтерполює точки по кривій Безьє для створення гладкої лінії
 */
function interpolateCurve(points: THREE.Vector2[], segments: number): THREE.Vector2[] {
  const interpolated: THREE.Vector2[] = [];
  
  for (let i = 0; i < segments; i++) {
    const t = i / (segments - 1);
    // Просте лінійне інтерполювання між точками
    const pointIndex = Math.floor(t * (points.length - 1));
    const nextIndex = Math.min(pointIndex + 1, points.length - 1);
    const localT = (t * (points.length - 1)) - pointIndex;
    
    const point = points[pointIndex];
    const nextPoint = points[nextIndex];
    
    interpolated.push(
      new THREE.Vector2(
        point.x + (nextPoint.x - point.x) * localT,
        point.y + (nextPoint.y - point.y) * localT
      )
    );
  }
  
  return interpolated;
}

/**
 * Генерує позиції частинок на основі SVG path
 * Частинки щільно розташовані ВЗДОВЖ кривих, формуючи чіткі лінії
 */
export function generateParticlePositions(count: number = 10000): Float32Array {
  const positions = new Float32Array(count * 3);
  
  // Парсимо всі path
  const allCurves = pathData.map(path => parseSVGPath(path));
  
  // Інтерполюємо з ДУЖЕ великою кількістю точок для щільності
  const interpolatedCurves = allCurves.map(curve => 
    interpolateCurve(curve, 300) // багато точок = щільна лінія
  );
  
  let index = 0;
  
  // Для кожної кривої створюємо БАГАТО шарів частинок
  interpolatedCurves.forEach((curve, curveIndex) => {
    // Кожна крива має декілька шарів (для товщини лінії)
    const layersPerCurve = 5; // зменшено з 8 до 5
    
    for (let layer = 0; layer < layersPerCurve; layer++) {
      // Розподіляємо частинки по точках кривої
      const particlesPerLayer = Math.floor(curve.length * 0.6); // менше щільність = окремі крапки
      
      for (let i = 0; i < particlesPerLayer && index < count; i++) {
        // Беремо точку на кривій
        const t = i / particlesPerLayer;
        const pointIndex = Math.floor(t * (curve.length - 1));
        const point = curve[pointIndex];
        
        // Конвертуємо координати
        const x = (point.x - 720) / 100;
        const y = -(point.y - 275) / 100;
        
        // ПОМІРНИЙ розкид для видимих окремих крапок
        // Розкид залежить від шару - центральні шари щільніші
        const spreadFactor = Math.abs(layer - layersPerCurve / 2) / layersPerCurve;
        const maxSpread = 0.25; // збільшено для окремих крапок
        
        const spreadX = (Math.random() - 0.5) * maxSpread * (1 + spreadFactor);
        const spreadY = (Math.random() - 0.5) * maxSpread * (1 + spreadFactor);
        
        // Z координата - різні шари на різній глибині
        const z = -curveIndex * 0.2 - layer * 0.05 + (Math.random() - 0.5) * 0.02;
        
        positions[index * 3] = x + spreadX;
        positions[index * 3 + 1] = y + spreadY;
        positions[index * 3 + 2] = z;
        
        index++;
      }
    }
  });
  
  // Якщо залишилися порожні слоти - заповнюємо додатковими частинками
  while (index < count) {
    const randomCurve = interpolatedCurves[Math.floor(Math.random() * interpolatedCurves.length)];
    const randomPoint = randomCurve[Math.floor(Math.random() * randomCurve.length)];
    
    const x = (randomPoint.x - 720) / 100;
    const y = -(randomPoint.y - 275) / 100;
    
    // Дуже маленький розкид
    positions[index * 3] = x + (Math.random() - 0.5) * 0.12;
    positions[index * 3 + 1] = y + (Math.random() - 0.5) * 0.12;
    positions[index * 3 + 2] = (Math.random() - 0.5) * 0.3;
    
    index++;
  }
  
  return positions;
}

/**
 * Генерує кольори для частинок (градієнт від фіолетового до рожевого)
 */
export function generateParticleColors(count: number): Float32Array {
  const colors = new Float32Array(count * 3);
  
  // Кольори з дизайну
  const color1 = new THREE.Color('#9D50FE'); // фіолетовий
  const color2 = new THREE.Color('#FFB0A6'); // рожевий
  
  for (let i = 0; i < count; i++) {
    // Градієнт від фіолетового до рожевого
    const t = Math.random(); // випадкове змішування для варіації
    const color = color1.clone().lerp(color2, t);
    
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  
  return colors;
}
