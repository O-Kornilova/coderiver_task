import * as THREE from 'three';

/**
 * Створює canvas текстуру для частинки
 * Білий круг з м'яким градієнтом (як точки на дизайні)
 */
export function createParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  const size = 128; // розмір текстури
  canvas.width = size;
  canvas.height = size;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Cannot get 2D context');
  }
  
  const center = size / 2;
  const radius = size / 2;
  
  // Радіальний градієнт для м'якого свічення
  const gradient = ctx.createRadialGradient(center, center, 0, center, center, radius);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');      // центр - білий
  gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');  // трохи прозоріший
  gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.3)');  // ще прозоріший
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');      // край - повністю прозорий
  
  // Заповнюємо
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  
  // Створюємо текстуру з canvas
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  
  return texture;
}
