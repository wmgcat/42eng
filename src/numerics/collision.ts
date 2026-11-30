
/**
 * Проверка столкновений
 * @type {Object}
*/
math.collision = {};

/**
 * Проверяет есть ли точка на прямоугольнике
 * 
 * @param  {number} px X точки
 * @param  {number} py Y точки
 * @param  {number} x X
 * @param  {number} y Y
 * @param  {number} w Ширина
 * @param  {number} [h=w] Высота
 * @return {bool}
 */
math.collision.rect = (px, py, x, y, w, h) => (
  (px >= x && py >= y) && (px <= x + w && py <= y + (h || w))
);

/**
 * Проверяет есть ли точка в окружности
 *
 * @param {number} px X точки
 * @param {number} py Y точки
 * @param {number} x X
 * @param {number} y Y
 * @param {number} range Радиус
 *
 * @return {bool}
*/
math.collision.circle = (px, py, x, y, range) => (math.distance(px, py, x, y) <= range);

/**
 * Проверка столкновений с мышкой
 * @type {Object}
*/
math.collision.mouse = {};

/**
 * Проверка столкновений мышки с прямоугольником
 * 
 * @param  {number} x X
 * @param  {number} y Y
 * @param  {number} w Ширина
 * @param  {number} [h=w] Высота
 * @return {bool}
 */
math.collision.mouse.rect = (x, y, w, h) => math.collision.rect(mouse.x, mouse.y, x, y, w, (h || w));

/**
 * Проверка столкновений мышки с прямоугольником, относительно камеры
 * 
 * @param  {number} x X
 * @param  {number} y Y
 * @param  {number} w Ширина
 * @param  {number} [h=w] Высота
 * @return {bool}
*/
math.collision.mouse.grect = (x, y, w, h) => math.collision.rect(
  mouse.x - cameraes[current_camera].x, mouse.y - cameraes[current_camera].y,
  x, y,
  w, h || w
);

/**
 * Проверка столкновений мышки с окружностью
 * 
 * @param  {number} x X
 * @param  {number} y Y
 * @param  {number} range Радиус
 * @return {bool}
*/
math.collision.mouse.circle = (x, y, range) => math.collision.circle(mouse.x, mouse.y, x, y, range);


/**
 * Проверка столкновений мышки с окружностью, относительно камеры
 * 
 * @param  {number} x X
 * @param  {number} y Y
 * @param  {number} range Радиус
 * @return {bool}
*/
math.collision.mouse.gcircle = (x, y, range) => math.collision.circle(
  mouse.display_x, mouse.display_y,
  x, y,
  range
);
