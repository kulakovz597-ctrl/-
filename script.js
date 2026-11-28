const tracksDatabase = [
    // НАШЕ КИНО (category: 'ru')
    { category: 'ru', title: 'Бригада', file: 'https://music.hitmo.net/track/7156454.mp3', start: 0 },
    { category: 'ru', title: 'Брат 2', file: 'music/brat2.mp3', start: 0 },
    { category: 'ru', title: 'Кухня', file: 'music/kuhnya.mp3', start: 0 },

    // ЗАРУБЕЖНОЕ КИНО (category: 'world')
    { category: 'world', title: 'Интерстеллар (Main Theme)', file: 'https://archive.org', start: 40 },
    { category: 'world', title: 'Звёздные войны (Имперский марш)', file: 'https://archive.org', start: 0 },
    { category: 'world', title: 'Терминатор 2', file: 'music/terminator2.mp3', start: 0 },
    { category: 'world', title: 'Звёздные войны', file: 'music/starwars.aac', start: 0 },
    { category: 'world', title: 'Бойцовский клуб', file: 'music/fightclub.mp3', start: 10 },
    { category: 'world', title: 'Миссия невыполнима', file: 'music/mission.mp3', start: 0 },
    { category: 'world', title: 'Джеймс Бонд (007)', file: 'music/bond.aac', start: 0 },
    { category: 'world', title: 'Малыш на драйве', file: 'music/babydriver.mp3', start: 0 }
];

let currentCategory = 'ru';
let shuffledQueue = [];
let lastPlayedFile = null;
let currentTrack = null;
let audio = new Audio();
let isFinished = false;

const playPauseBtn = document.getElementById('playPauseBtn');
const answerBtn = document.getElementById('answerBtn');
const mysteryIcon = document.getElementById('mysteryIcon');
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
    audio.pause();
    resetUI();
    statusText.innerText = 'Категория выбрана! Жми «Дальше»';
}

function resetUI() {
    mysteryIcon.innerText = '❓';
    answerTitle.style.display = 'none';
    playPauseBtn.disabled = true;
    answerBtn.disabled = true;
    playPauseBtn.innerText = '▶ Плей';
    timerText.innerText = '00:00 / 00:30';
    progressFill.style.width = '0%';
    isFinished = false;
}

function nextTrack() {
    audio.pause();
    resetUI();

    if (shuffledQueue.length === 0) {
        let categoryTracks = tracksDatabase.filter(t => t.category === currentCategory);
        if (categoryTracks.length === 0) {
            statusText.innerText = 'В этой категории пока нет треков!';
            return;
        }
        shuffledQueue = shuffleArray(categoryTracks);
        if (shuffledQueue.length > 1 && shuffledQueue.file === lastPlayedFile) {
            const first = shuffledQueue.shift();
            shuffledQueue.push(first);
        }
    }

    currentTrack = shuffledQueue.shift();
    lastPlayedFile = currentTrack.file;

    audio.src = currentTrack.file;
    audio.currentTime = currentTrack.start || 0;
    
    audio.play().then(() => {
        playPauseBtn.disabled = false;
        answerBtn.disabled = false;
        playPauseBtn.innerText = '⏸ Пауза';
        statusText.innerText = 'Слушаем и угадываем...';
    }).catch(() => {
        statusText.innerText = 'Не найден файл: ' + currentTrack.file;
    });
}

function togglePlay() {
    if (!currentTrack) return;

    if (isFinished) {
        audio.currentTime = currentTrack.start || 0;
        isFinished = false;
        audio.play();
        playPauseBtn.innerText = '⏸ Пауза';
        statusText.innerText = 'Повторное прослушивание...';
        return;
    }

    if (audio.paused) {
        audio.play();
        playPauseBtn.innerText = '⏸ Пауза';
        statusText.innerText = 'Слушаем и угадываем...';
    } else {
        audio.pause();
        playPauseBtn.innerText = '▶ Плей';
        statusText.innerText = 'На паузе';
    }
}

audio.addEventListener('timeupdate', () => {
    const startSec = currentTrack ? (currentTrack.start || 0) : 0;
    const elapsed = Math.max(0, audio.currentTime - startSec);
    const current = Math.min(elapsed, 30);
    const seconds = Math.floor(current);

    timerText.innerText = `00:${seconds < 10 ? '0' : ''}${seconds} / 00:30`;
    progressFill.style.width = `${(current / 30) * 100}%`;

    if (current >= 30 || audio.ended) {
        audio.pause();
        audio.currentTime = startSec;
        isFinished = true;
        playPauseBtn.innerText = '🔄 Заново';
        statusText.innerText = 'Время вышло! Нажми «Заново» или «Ответ»';
    }
});

function showAnswer() {
    if (!currentTrack) return;
    mysteryIcon.innerText = '🎬';
    answerTitle.innerText = currentTrack.title;
    answerTitle.style.display = 'block';
    statusText.innerText = 'Правильный ответ!';
    answerBtn.disabled = true;
}
