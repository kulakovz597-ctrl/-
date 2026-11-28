// БАЗА ТРЕКОВ ЯНДЕКС МУЗЫКИ
// Как добавить любой трек: открой трек на music.yandex.ru, посмотри на ссылку в браузере:
// https://yandex.ru -> albumId: '12345', trackId: '67890'
const tracksDatabase = [
    // НАШЕ КИНО И СЕРИАЛЫ
    { category: 'ru', title: 'Бригада (Главная тема)', albumId: '2465378', trackId: '21515931' },
    { category: 'ru', title: 'Брат 2 (Полковнику никто не пишет — Би-2)', albumId: '3602607', trackId: '29864301' },
    { category: 'ru', title: 'Бумер (Мобильник — Сергей Шнуров)', albumId: '2436522', trackId: '21303152' },
    { category: 'ru', title: 'Джентльмены удачи (Главная тема)', albumId: '3551298', trackId: '29457595' },
    { category: 'ru', title: 'Иван Васильевич меняет профессию (Звенит январская вьюга)', albumId: '3551298', trackId: '29457584' },
    { category: 'ru', title: 'Слово пацана (Пыяла — АИГЕЛ)', albumId: '27789983', trackId: '118244171' },
    { category: 'ru', title: 'Кухня (I Need Some Sleep / Ain’t No Mountain)', albumId: '205456', trackId: '2043862' },
    { category: 'ru', title: 'Солдаты (Юность в сапогах — Конец Фильма)', albumId: '188732', trackId: '1878512' },

    // ЗАРУБЕЖНОЕ КИНО И СЕРИАЛЫ
    { category: 'world', title: 'Пираты Карибского моря (He’s a Pirate)', albumId: '12169049', trackId: '71385099' },
    { category: 'world', title: 'Интерстеллар (Cornfield Chase — Hans Zimmer)', albumId: '2399622', trackId: '21030255' },
    { category: 'world', title: 'Гарри Поттер (Hedwig’s Theme)', albumId: '3578532', trackId: '29671235' },
    { category: 'world', title: 'Звёздные войны (The Imperial March)', albumId: '3578532', trackId: '29671242' },
    { category: 'world', title: 'Начало / Inception (Time — Hans Zimmer)', albumId: '165830', trackId: '1658845' },
    { category: 'world', title: 'Терминатор 2 (Main Title)', albumId: '4352848', trackId: '35151377' },
    { category: 'world', title: 'Бойцовский клуб (Where Is My Mind? — Pixies)', albumId: '49576', trackId: '490226' },
    { category: 'world', title: 'Шрек (All Star — Smash Mouth)', albumId: '11035', trackId: '112349' }
];

let currentCategory = 'ru';
let shuffledQueue = [];
let lastPlayedId = null;
let currentTrack = null;
let elapsedSeconds = 0;
let timerInterval = null;
let isTimerRunning = false;

const timerBtn = document.getElementById('timerBtn');
const answerBtn = document.getElementById('answerBtn');
const curtain = document.getElementById('curtain');
const answerTitle = document.getElementById('answerTitle');
const statusText = document.getElementById('statusText');
const timerText = document.getElementById('timerText');
const progressFill = document.getElementById('progressFill');

function shuffleArray(array) {
    let arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function selectCategory(cat, btnElement) {
    currentCategory = cat;
    document.querySelectorAll('.cat-btn').forEach(btn => btn.classList.remove('active'));
    btnElement.classList.add('active');
    
    shuffledQueue = [];
    stopAll();
    resetUI();
    statusText.innerText = 'Категория выбрана! Жми «Дальше»';
}

function resetUI() {
    curtain.classList.remove('open');
    answerTitle.style.display = 'none';
    timerBtn.disabled = true;
    answerBtn.disabled = true;
    timerBtn.innerText = '⏸ Стоп таймер';
    timerText.innerText = '00:00 / 00:30';
    progressFill.style.width = '0%';
    elapsedSeconds = 0;
    isTimerRunning = false;
}

function stopAll() {
    stopTimer();
    document.getElementById('ym-container').innerHTML = '';
}

function nextTrack() {
    stopAll();
    resetUI();

    if (shuffledQueue.length === 0) {
        let categoryTracks = tracksDatabase.filter(t => t.category === currentCategory);
        if (categoryTracks.length === 0) {
            statusText.innerText = 'В этой категории пока нет треков!';
            return;
        }
        shuffledQueue = shuffleArray(categoryTracks);
        if (shuffledQueue.length > 1 && shuffledQueue[0].trackId === lastPlayedId) {
            const first = shuffledQueue.shift();
            shuffledQueue.push(first);
        }
    }

    currentTrack = shuffledQueue.shift();
    lastPlayedId = currentTrack.trackId;

    // Вставляем официальный виджет Яндекс Музыки (левая кнопка Play торчит из-под шторки)
    const container = document.getElementById('ym-container');
    container.innerHTML = `<iframe frameborder="0" allow="clipboard-write; autoplay" 
        src="https://yandex.ru{currentTrack.trackId}/${currentTrack.albumId}?autoplay=1"></iframe>`;

    timerBtn.disabled = false;
    answerBtn.disabled = false;
    statusText.innerText = 'Если музыка не пошла сама — нажми ▶ слева в плеере';
    startTimer();
}

function toggleTimer() {
    if (isTimerRunning) {
        stopTimer();
        timerBtn.innerText = '▶ Продолжить';
        statusText.innerText = 'Таймер на паузе';
    } else {
        startTimer();
        timerBtn.innerText = '⏸ Стоп таймер';
        statusText.innerText = 'Слушаем и угадываем...';
    }
}

function startTimer() {
    stopTimer();
    isTimerRunning = true;
    timerInterval = setInterval(() => {
        elapsedSeconds += 0.2;
        const current = Math.min(elapsedSeconds, 30);
        const seconds = Math.floor(current);

        timerText.innerText = `00:${seconds < 10 ? '0' : ''}${seconds} / 00:30`;
        progressFill.style.width = `${(current / 30) * 100}%`;

        if (current >= 30) {
            stopTimer();
            document.getElementById('ym-container').innerHTML = ''; // Останавливаем звук ровно через 30 сек
            timerBtn.disabled = true;
            statusText.innerText = 'Время вышло! Жми «Ответ» или «Дальше»';
        }
    }, 200);
}

function stopTimer() {
    isTimerRunning = false;
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function showAnswer() {
    if (!currentTrack) return;
    curtain.classList.add('open'); // Открываем шторку — видно и обложку, и название в виджете Яндекса
    answerTitle.innerText = currentTrack.title;
    answerTitle.style.display = 'block';
    statusText.innerText = 'Правильный ответ!';
    answerBtn.disabled = true;
}
