// --- ПЛЕЙЛИСТ (ОСТАВЛЯЕМ БЕЗ ИЗМЕНЕНИЙ) ---
const playlist = [
    { name: "AT DOOM'S GATE", url: "audio/At Doom's Gate.mp3" },
    { name: "BFG DIVISION", url: "audio/Bfg Division.mp3" },
    { name: "DARK HALLS", url: "audio/Dark Halls.mp3" },
    { name: "DOOM THEME", url: "audio/Doom theme.mp3" },
    { name: "HELL WALKER", url: "audio/Hellwalker.mp3" },
    { name: "KITCHEN ACE", url: "audio/Kitchen Ace.mp3" },
    { name: "METAL HELL", url: "audio/Metal Hell.mp3" },
    { name: "RIP & TEAR", url: "audio/Rip & Tear.mp3" },
    { name: "SUPER GORE NEST", url: "audio/Super Gore Nest.mp3" },
    { name: "SUSPENSE", url: "audio/Suspense.mp3" },
    { name: "THE DOOM HUNTER", url: "audio/The DOOM Hunter.mp3" },
    { name: "THE ONLY THING THEY FEAR IS YOU", url: "audio/The Only Thing They Fear is You.mp3" },
];

let currentTrackIndex = 0;
let isPlaying = false;
const audio = new Audio(playlist[currentTrackIndex].url);
audio.loop = false;

document.addEventListener('DOMContentLoaded', () => {
    const menu = document.getElementById('playlistMenu');
    
    playlist.forEach((track, index) => {
        const item = document.createElement('div');
        item.className = 'playlist-item';
        if (index === currentTrackIndex) item.classList.add('active-track');
        
        item.innerHTML = `<span>${track.name}</span>`;
        item.onclick = (e) => {
            e.stopPropagation();
            playTrack(index);
        };
        menu.appendChild(item);
    });

    updateTrackName();
});

function updateTrackName() {
    const trackNameEl = document.getElementById('trackName');
    if (trackNameEl) trackNameEl.innerText = playlist[currentTrackIndex].name;
    
    const items = document.querySelectorAll('.playlist-item');
    items.forEach((item, index) => {
        if (index === currentTrackIndex) {
            item.classList.add('active-track');
        } else {
            item.classList.remove('active-track');
        }
    });
}

function playTrack(index) {
    currentTrackIndex = index;
    audio.src = playlist[currentTrackIndex].url;
    
    // Сброс таймера при смене трека
    if(currentTimeEl) currentTimeEl.innerText = "00:00";
    if(seekSlider) seekSlider.value = 0;
    
    updateTrackName();
    
    if (!isPlaying) {
        togglePlay(); 
    } else {
        audio.play().catch(e => console.log("Ошибка воспроизведения"));
    }
    
    const menu = document.getElementById('playlistMenu');
    if (menu) menu.classList.remove('active');
}

audio.addEventListener('ended', () => {
    let nextIndex = (currentTrackIndex + 1) % playlist.length;
    playTrack(nextIndex);
});

function togglePlay() {
    const icon = document.getElementById('musicIcon');
    if (!isPlaying) {
        audio.play().catch(e => alert("Нажмите еще раз для включения."));
        isPlaying = true;
        if(icon) icon.innerText = "❚❚";
    } else {
        audio.pause();
        isPlaying = false;
        if(icon) icon.innerText = "▶";
    }
}

function toggleMusicMenu(event) {
    event.stopPropagation();
    const menu = document.getElementById('playlistMenu');
    if (menu) menu.classList.toggle('active');
}

document.addEventListener('click', (e) => {
    const menu = document.getElementById('playlistMenu');
    const wrapper = document.querySelector('.playlist-wrapper');
    if (menu && wrapper && !wrapper.contains(e.target)) {
        menu.classList.remove('active');
    }
});

// --- ЗВУК ДОСЬЕ ---
let isSpeaking = false;
const introSound = new Audio('audio/doom.mp3'); 

function toggleSpeak() {
    const btn = document.getElementById('speakBtn');
    
    if (isSpeaking) {
        introSound.pause();
        introSound.currentTime = 0;
        isSpeaking = false;
        btn.innerHTML = "🔊 Ярость";
        btn.style.background = "#1a1a1a";
        btn.style.color = "var(--accent-red)";
    } else {
        introSound.play().catch(e => console.log("Ошибка воспроизведения звука"));
        isSpeaking = true;
        btn.innerHTML = "⏹ Остановить звук";
        btn.style.background = "var(--accent-red)";
        btn.style.color = "#fff";
    }
}

// --- ЛОГИКА ГРОМКОСТИ ---
const volumeSlider = document.getElementById('volumeSlider');
if (volumeSlider) {
    audio.volume = volumeSlider.value;
    volumeSlider.addEventListener('input', function() {
        audio.volume = this.value;
    });
}

// --- ЛОГИКА ПЕРЕМОТКИ ВРЕМЕНИ И ОТОБРАЖЕНИЯ ТАЙМЕРА ---
const seekSlider = document.getElementById('seekSlider');
const currentTimeEl = document.getElementById('currentTime');
const totalTimeEl = document.getElementById('totalTime');

// Функция для перевода секунд в формат MM:SS
function formatTime(seconds) {
    if (isNaN(seconds)) return "00:00";
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

if (seekSlider) {
    // Когда трек загружается, показываем его общую длительность
    audio.addEventListener('loadedmetadata', function() {
        if (totalTimeEl) totalTimeEl.innerText = formatTime(audio.duration);
    });

    // Когда музыка играет, обновляем текущее время и ползунок
    audio.addEventListener('timeupdate', function() {
        if (!seekSlider.dragging) {
            const percent = (audio.currentTime / audio.duration) * 100;
            if (!isNaN(percent)) {
                seekSlider.value = percent;
            }
        }
        if (currentTimeEl) {
            currentTimeEl.innerText = formatTime(audio.currentTime);
        }
    });

    seekSlider.addEventListener('mousedown', function() {
        seekSlider.dragging = true;
    });

    seekSlider.addEventListener('mouseup', function() {
        seekSlider.dragging = false;
        if (audio.duration) {
            const time = (seekSlider.value / 100) * audio.duration;
            audio.currentTime = time;
        }
    });

    seekSlider.addEventListener('touchstart', function() {
        seekSlider.dragging = true;
    });

    seekSlider.addEventListener('touchend', function() {
        seekSlider.dragging = false;
        if (audio.duration) {
            const time = (seekSlider.value / 100) * audio.duration;
            audio.currentTime = time;
        }
    });
}

// --- НОВОЕ: МОДАЛЬНОЕ ОКНО ДЕМОНОВ ---
function openModal(imgSrc, title, desc) {
    const modal = document.getElementById('demonModal');
    document.getElementById('modalImg').src = imgSrc;
    document.getElementById('modalTitle').innerText = title;
    document.getElementById('modalDesc').innerText = desc;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Блокируем скролл фона
}

function closeModal() {
    const modal = document.getElementById('demonModal');
    modal.classList.remove('active');
    document.body.style.overflow = ''; // Возвращаем скролл
}

// Закрытие по клику вне окна
window.onclick = function(event) {
    const modal = document.getElementById('demonModal');
    if (event.target === modal) {
        closeModal();
    }
}

// --- НОВОЕ: БУРГЕР-МЕНЮ ---
function toggleMenu() {
    const nav = document.getElementById('navMenu');
    nav.classList.toggle('active');
}

document.querySelectorAll('#navMenu a').forEach(link => {
    link.addEventListener('click', () => {
        document.getElementById('navMenu').classList.remove('active');
    });
});

// --- НОВОЕ: ОТПРАВКА ФОРМЫ ЧЕРЕЗ FORMSPREE ---
const form = document.getElementById('contactForm');
if (form) {
    form.addEventListener('submit', function(e) {
        e.preventDefault(); 

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();
        const status = document.getElementById('formStatus');
        
        document.querySelectorAll('.error-msg').forEach(el => el.innerText = '');
        status.className = '';
        status.innerText = '';

        let isValid = true;

        if (name === '') {
            document.getElementById('nameError').innerText = 'Введите имя';
            isValid = false;
        }
        if (email === '') {
            document.getElementById('emailError').innerText = 'Введите email';
            isValid = false;
        } else if (!/^\S+@\S+\.\S+$/.test(email)) {
            document.getElementById('emailError').innerText = 'Некорректный email';
            isValid = false;
        }
        if (message === '') {
            document.getElementById('messageError').innerText = 'Введите сообщение';
            isValid = false;
        }

        if (!isValid) return;

        status.innerText = 'Отправка...';
        
        fetch(form.action, {
            method: 'POST',
            body: new FormData(form),
            headers: { 'Accept': 'application/json' }
        }).then(response => {
            if (response.ok) {
                status.innerText = 'Сообщение успешно отправлено!';
                status.className = 'success';
                form.reset();
            } else {
                status.innerText = 'Ошибка при отправке. Попробуйте позже.';
                status.className = 'error';
            }
        }).catch(() => {
            status.innerText = 'Ошибка сети. Проверьте подключение.';
            status.className = 'error';
        });
    });
}

// --- МОДАЛЬНОЕ ОКНО ДЛЯ ОРУЖИЯ ---

function openWeaponModal(title, imgSrc, statsHTML) {
    const modal = document.getElementById('weaponModal');
    const modalTitle = document.getElementById('weaponTitle');
    const modalImg = document.getElementById('weaponImg');
    const modalStats = document.getElementById('weaponStats');

    // Заполняем данными
    modalTitle.innerText = title;
    
    // Если картинки нет, скрываем тег img
    if (imgSrc && imgSrc !== '') {
        modalImg.src = imgSrc;
        modalImg.style.display = 'block';
    } else {
        modalImg.style.display = 'none';
    }
    
    modalStats.innerHTML = statsHTML;

    // Показываем окно
    modal.classList.add('active');
}

function closeWeaponModal() {
    document.getElementById('weaponModal').classList.remove('active');
}

// Закрытие окна по клику вне его области
window.addEventListener('click', function(event) {
    const modal = document.getElementById('weaponModal');
    if (event.target === modal) {
        closeWeaponModal();
    }
});