const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Параметры игры
let score = 0; // Текущий счет игрока
let gameOver = false; // Флаг окончания игры
const gravity = 0.2; // Ускорение свободного падения для птицы
const pipeWidth = 60; // Ширина трубы в пикселях
const pipeGap = 200;//Расстояние между верхней и нижней трубой
const pipeSpeed = 1;// Скорость движения труб слева направо
let pipes = []; // Массив для хранения всех труб
let lastPipe = 0; // Время создания последней трубы (в миллисекундах)

// Параметры птицы
const bird = {
  x: 50, // Начальная горизонтальная позиция
  y: canvas.height / 2, // Начальная вертикальная позиция (по центру)
  width: 40, // Ширина птицы
  height: 30, // Высота птицы
  velocity: 0, // Текущая вертикальная скорость
  
  // Функция прыжка птицы
  jump: function() {
    // Если игра окончена, перезапустим её позже при клике
    if (gameOver) {
      // Пока ничего не делаем, реализуем в следующих этапах
    }
    // Иначе задаём отрицательную скорость (вверх)
    else this.velocity = -4;
  }
};
// Функция отрисовки птицы
function drawBird() {
  // Рисуем птицу как желтый прямоугольник
  ctx.fillStyle = '#FFD700'; // Золотистый цвет
  // Рисуем прямоугольник с центром в позиции bird.x, bird.y
  ctx.fillRect(bird.x - bird.width/2, bird.y - bird.height/2, bird.width, bird.height);
}

// Функция отрисовки всего игрового поля
function drawGame() {
  // Очищаем весь canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Рисуем фон (небо)
  ctx.fillStyle = '#87CEEB';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Рисуем землю (коричневая полоса внизу)
  ctx.fillStyle = '#8B4513';
  ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
  
  // Рисуем птицу
  drawBird();
}

// Основной игровой цикл
function gameLoop() {
  drawGame(); // Отрисовываем текущее состояние
  requestAnimationFrame(gameLoop); // Запрашиваем следующий кадр
}

// Запуск игры
gameLoop();
// Функция обновления состояния игры
function updateGame() {
  // Обновляем скорость и позицию птицы
  bird.velocity += gravity; // Применяем гравитацию
  bird.y += bird.velocity; // Обновляем позицию
  
  // Проверяем падение птицы на "землю" (нижние 20 пикселей)
  if (bird.y + bird.height/2 > canvas.height - 20) {
    bird.y = canvas.height - 20 - bird.height/2; // Фиксируем птицу на земле
    bird.velocity = 0; // Останавливаем падение
  }
}

// Обработчики событий для управления птицей
// Клик по canvas
canvas.addEventListener('click', () => bird.jump());
// Нажатие пробела на клавиатуре
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') bird.jump();
});

// Обновляем основной игровой цикл
function gameLoop() {
  updateGame(); // Обновляем состояние игры
  drawGame(); // Отрисовываем текущее состояние
  requestAnimationFrame(gameLoop); // Запрашиваем следующий кадр
}
// Функция создания новой пары труб
function createPipe() {
  // Генерируем случайную высоту для верхней трубы (оставляя место для прохода)
  const topHeight = Math.floor(Math.random() * (canvas.height - pipeGap - 100)) + 50;
  
  // Добавляем новую трубу в массив
  pipes.push({
    x: canvas.width, // Начальная позиция справа за пределами экрана
    topHeight: topHeight, // Высота верхней трубы
    bottomY: topHeight + pipeGap, // Позиция начала нижней трубы
    passed: false // Флаг, показывающий, пролетела ли птица мимо трубы
  });
}

// Функция отрисовки всех труб
function drawPipes() {
  ctx.fillStyle = '#4CAF50'; // Зеленый цвет для труб
  
  // Проходим по всем трубам в массиве
  pipes.forEach(pipe => {
    // Рисуем верхнюю трубу (от верха экрана до topHeight)
    ctx.fillRect(pipe.x, 0, pipeWidth, pipe.topHeight);
    // Рисуем нижнюю трубу (от bottomY до низа экрана)
    ctx.fillRect(pipe.x, pipe.bottomY, pipeWidth, canvas.height - pipe.bottomY);
  });
}

// Дополняем функцию обновления состояния игры
function updateGame() {
  // Обновляем скорость и позицию птицы (сохраняем предыдущий код)
  bird.velocity += gravity;
  bird.y += bird.velocity;
  
  if (bird.y + bird.height/2 > canvas.height - 20) {
    bird.y = canvas.height - 20 - bird.height/2;
    bird.velocity = 0;
  }

  // Создаем новые трубы с интервалом примерно в 1.5 секунды
  const now = Date.now();
  if (now - lastPipe > 1500) {
    createPipe(); // Создаем новую пару труб
    lastPipe = now; // Обновляем время последнего создания
  }

  // Обновляем положение труб
  for (let i = 0; i < pipes.length; i++) {
    const pipe = pipes[i];
    pipe.x -= pipeSpeed; // Двигаем трубу влево
    
    // Удаляем трубы, ушедшие за левый край экрана
    if (pipe.x + pipeWidth < 0) {
      pipes.splice(i, 1); // Удаляем трубу из массива
      i--; // Корректируем индекс после удаления элемента
    }
  }
}

// Дополняем функцию отрисовки всего игрового поля
function drawGame() {
  // Очищаем весь canvas (сохраняем предыдущий код)
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Рисуем фон (небо)
  ctx.fillStyle = '#87CEEB';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Рисуем землю (коричневая полоса внизу)
  ctx.fillStyle = '#8B4513';
  ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
  
  // Рисуем все трубы
  drawPipes();
  
  // Рисуем птицу
  drawBird();
}
// Функция сброса игры в начальное состояние
function resetGame() {
  score = 0; // Обнуляем счет
  gameOver = false; // Сбрасываем флаг окончания игры
  pipes = []; // Очищаем массив труб
  bird.y = canvas.height / 2; // Возвращаем птицу в центр
  bird.velocity = 0; // Обнуляем скорость птицы
  lastPipe = Date.now(); // Запоминаем текущее время для генерации труб
  document.getElementById('score').textContent = score; // Обновляем отображение счета
}

// Дополняем функцию прыжка птицы
bird.jump = function() {
  // Если игра окончена, перезапускаем её при клике
  if (gameOver) resetGame();
  // Иначе задаём отрицательную скорость (вверх)
  else this.velocity = -5;
}

// Дополняем функцию обновления состояния игры
function updateGame() {
  // Если игра окончена, не обновляем состояние
  if (gameOver) return;
  
  // Обновляем скорость и позицию птицы
  bird.velocity += gravity;
  bird.y += bird.velocity;
  
  // Проверяем падение птицы на "землю" (нижние 20 пикселей)
  if (bird.y + bird.height/2 > canvas.height - 20) {
    gameOver = true; // Если коснулись земли, игра окончена
  }

  // Создаем новые трубы с интервалом примерно в 1.5 секунды
  const now = Date.now();
  if (now - lastPipe > 1500) {
    createPipe();
    lastPipe = now;
  }

  // Обновляем положение и проверяем взаимодействие с трубами
  for (let i = 0; i < pipes.length; i++) {
    const pipe = pipes[i];
    pipe.x -= pipeSpeed; // Двигаем трубу влево
    
    // Проверяем столкновение птицы с трубой:
    // 1. Птица находится по горизонтали в области трубы
    // 2. Птица находится по вертикали выше нижней трубы ИЛИ ниже верхней трубы
    if (
      bird.x + bird.width/2 > pipe.x && 
      bird.x - bird.width/2 < pipe.x + pipeWidth &&
      (bird.y - bird.height/2 < pipe.topHeight || 
       bird.y + bird.height/2 > pipe.bottomY)
    ) {
      gameOver = true; // При столкновении игра окончена
    }
    
    // Проверяем, пролетела ли птица мимо трубы (для подсчета очков)
    if (!pipe.passed && pipe.x + pipeWidth < bird.x) {
      pipe.passed = true; // Отмечаем, что труба пройдена
      score++; // Увеличиваем счет
      document.getElementById('score').textContent = score; // Обновляем отображение
    }
    
    // Удаляем трубы, ушедшие за левый край экрана
    if (pipe.x + pipeWidth < 0) {
      pipes.splice(i, 1);
      i--;
    }
  }
}

// Дополняем функцию отрисовки всего игрового поля
function drawGame() {
  // Очищаем весь canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Рисуем фон (небо)
  ctx.fillStyle = '#87CEEB';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Рисуем землю (коричневая полоса внизу)
  ctx.fillStyle = '#8B4513';
  ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
  
  // Рисуем все трубы
  drawPipes();
  
  // Рисуем птицу
  drawBird();
  
  // Если игра окончена, рисуем затемнение и сообщение
  if (gameOver) {
    // Полупрозрачный затемняющий слой
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Белый текст сообщений
    ctx.fillStyle = 'white';
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Игра окончена!', canvas.width/2, canvas.height/2);
    
    ctx.font = '20px Arial';
    ctx.fillText(`Счет: ${score}`, canvas.width/2, canvas.height/2 + 40);
    ctx.fillText('Нажмите, чтобы начать снова', canvas.width/2, canvas.height/2 + 80);
  }
}

// Запуск игры
resetGame();
gameLoop();

