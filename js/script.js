// --- ПЛЕЙЛИСТ ---
const playlist = [
    { name: "AT DOOM'S GATE", url: "audio/At_Dooms_Gate.mp3" },
    { name: "BFG DIVISION", url: "audio/Bfg_Division.mp3" },
    { name: "DARK HALLS", url: "audio/Dark_Halls.mp3" },
    { name: "DOOM THEME", url: "audio/Doom_theme.mp3" },
    { name: "HELL WALKER", url: "audio/Hellwalker.mp3" },
    { name: "KITCHEN ACE", url: "audio/Kitchen_Ace.mp3" },
    { name: "METAL HELL", url: "audio/Metal_Hell.mp3" },
    { name: "RIP & TEAR", url: "audio/Rip_and_Tear.mp3" },
    { name: "SUPER GORE NEST", url: "audio/Super_Gore_Nest.mp3" },
    { name: "SUSPENSE", url: "audio/Suspense.mp3" },
    { name: "THE DOOM HUNTER", url: "audio/The_DOOM_Hunter.mp3" },
    { name: "THE ONLY THING THEY FEAR IS YOU", url: "audio/The_Only_Thing_They_Fear_is_You.mp3" },
];

let currentTrackIndex = 0;
let isPlaying = false;
const audio = new Audio();
audio.loop = false;

// Получаем элементы интерфейса
const seekSlider = document.getElementById('seekSlider');
const currentTimeEl = document.getElementById('currentTime');
const totalTimeEl = document.getElementById('totalTime');
const volumeSlider = document.getElementById('volumeSlider');
const musicIcon = document.getElementById('musicIcon');

// --- ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ СТРАНИЦЫ ---
document.addEventListener('DOMContentLoaded', () => {
    const menu = document.getElementById('playlistMenu');
    
    // Создаем список треков в меню
    if (menu) {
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
    }

    updateTrackName();
    
    // Устанавливаем начальную громкость
    if (volumeSlider) {
        audio.volume = volumeSlider.value;
    }
});

// --- ФУНКЦИИ ПЛЕЕРА ---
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
    if(totalTimeEl) totalTimeEl.innerText = "00:00";
    
    updateTrackName();
    
    // Включаем трек
    audio.play().then(() => {
        isPlaying = true;
        if(musicIcon) musicIcon.innerText = "❚❚";
    }).catch(e => {
        console.log("Браузер заблокировал. Ждем клика.");
        isPlaying = false;
        if(musicIcon) musicIcon.innerText = "▶";
    });
    
    const menu = document.getElementById('playlistMenu');
    if (menu) menu.classList.remove('active');
}

// Автопереход к следующему треку
audio.addEventListener('ended', () => {
    let nextIndex = (currentTrackIndex + 1) % playlist.length;
    playTrack(nextIndex);
});

function togglePlay() {
    const icon = document.getElementById('musicIcon');
    
    // Если трек не выбран, выбираем первый по умолчанию
    if (!audio.src) {
        audio.src = playlist[currentTrackIndex].url;
    }

    if (audio.paused) {
        const playPromise = audio.play();
        
        if (playPromise !== undefined) {
            playPromise.then(() => {
                isPlaying = true;
                if(icon) icon.innerText = "❚❚";
            }).catch(error => {
                console.log("Нажмите еще раз для включения звука.");
                // Принудительно меняем иконку, чтобы кнопка казалась рабочей
                isPlaying = true;
                if(icon) icon.innerText = "❚❚";
            });
        }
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

// Закрытие меню при клике вне его области
document.addEventListener('click', (e) => {
    const menu = document.getElementById('playlistMenu');
    const wrapper = document.querySelector('.playlist-wrapper');
    if (menu && wrapper && !wrapper.contains(e.target)) {
        menu.classList.remove('active');
    }
});

// --- ЛОГИКА ГРОМКОСТИ ---
if (volumeSlider) {
    volumeSlider.addEventListener('input', function() {
        audio.volume = this.value;
    });
}

// --- ЛОГИКА ПЕРЕМОТКИ И ТАЙМЕРА ---
function formatTime(seconds) {
    if (isNaN(seconds)) return "00:00";
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

// Загружаем длительность трека, как только браузер считает данные
audio.addEventListener('loadedmetadata', function() {
    if (totalTimeEl) totalTimeEl.innerText = formatTime(audio.duration);
});

if (seekSlider) {
    // Обновляем ползунок и текущее время во время игры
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

    // Перемотка мышкой
    seekSlider.addEventListener('mousedown', function() { seekSlider.dragging = true; });
    seekSlider.addEventListener('mouseup', function() {
        seekSlider.dragging = false;
        if (audio.duration) audio.currentTime = (seekSlider.value / 100) * audio.duration;
    });
    
    // Перемотка на телефонах (тач)
    seekSlider.addEventListener('touchstart', function() { seekSlider.dragging = true; });
    seekSlider.addEventListener('touchend', function() {
        seekSlider.dragging = false;
        if (audio.duration) audio.currentTime = (seekSlider.value / 100) * audio.duration;
    });
}

// --- ЗВУК ДОСЬЕ (ЯРОСТЬ) ---
let isSpeaking = false;
const introSound = new Audio('audio/doom.mp3'); 

function toggleSpeak() {
    const btn = document.getElementById('speakBtn');
    if (!btn) return;
    
    if (isSpeaking) {
        introSound.pause();
        introSound.currentTime = 0;
        isSpeaking = false;
        btn.innerHTML = "🔊 Ярость";
        btn.style.background = "#1a1a1a";
        btn.style.color = "var(--accent-red)";
    } else {
        introSound.play().catch(e => console.log("Ошибка воспроизведения звука досье"));
        isSpeaking = true;
        btn.innerHTML = "⏹ Остановить звук";
        btn.style.background = "var(--accent-red)";
        btn.style.color = "#fff";
    }
}

// --- МОДАЛЬНОЕ ОКНО ДЕМОНОВ ---
function openModal(imgSrc, title, desc) {
    const modal = document.getElementById('demonModal');
    if (!modal) return;
    document.getElementById('modalImg').src = imgSrc;
    document.getElementById('modalTitle').innerText = title;
    document.getElementById('modalDesc').innerText = desc;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('demonModal');
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// --- БУРГЕР-МЕНЮ ---
function toggleMenu() {
    const nav = document.getElementById('navMenu');
    if (nav) nav.classList.toggle('active');
}

document.querySelectorAll('#navMenu a').forEach(link => {
    link.addEventListener('click', () => {
        const nav = document.getElementById('navMenu');
        if (nav) nav.classList.remove('active');
    });
});

// --- ФОРМА (FORMSPREE) ---
const form = document.getElementById('contactForm');
if (form) {
    form.addEventListener('submit', function(e) {
        e.preventDefault(); 
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();
        const status = document.getElementById('formStatus');
        
        document.querySelectorAll('.error-msg').forEach(el => el.innerText = '');
        if (status) {
            status.className = '';
            status.innerText = '';
        }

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
        if (status) status.innerText = 'Отправка...';
        
        fetch(form.action, {
            method: 'POST',
            body: new FormData(form),
            headers: { 'Accept': 'application/json' }
        }).then(response => {
            if (response.ok) {
                if (status) {
                    status.innerText = 'Сообщение успешно отправлено!';
                    status.className = 'success';
                }
                form.reset();
            } else {
                if (status) {
                    status.innerText = 'Ошибка при отправке. Попробуйте позже.';
                    status.className = 'error';
                }
            }
        }).catch(() => {
            if (status) {
                status.innerText = 'Ошибка сети. Проверьте подключение.';
                status.className = 'error';
            }
        });
    });
}

// --- МОДАЛЬНОЕ ОКНО ОРУЖИЯ ---
function openWeaponModal(title, imgSrc, statsHTML) {
    const modal = document.getElementById('weaponModal');
    if (!modal) return;
    
    const modalTitle = document.getElementById('weaponTitle');
    const modalImg = document.getElementById('weaponImg');
    const modalStats = document.getElementById('weaponStats');

    modalTitle.innerText = title;
    
    if (imgSrc && imgSrc !== '') {
        modalImg.src = imgSrc;
        modalImg.style.display = 'block';
    } else {
        modalImg.style.display = 'none';
    }
    
    modalStats.innerHTML = statsHTML;
    modal.classList.add('active');
}

function closeWeaponModal() {
    const modal = document.getElementById('weaponModal');
    if (modal) modal.classList.remove('active');
}

// Глобальные слушатели кликов вне модальных окон
window.addEventListener('click', function(event) {
    const demonModal = document.getElementById('demonModal');
    const weaponModal = document.getElementById('weaponModal');
    
    if (event.target === demonModal) {
        closeModal();
    }
    if (event.target === weaponModal) {
        closeWeaponModal();
    }
});
// --- ХАК ДЛЯ ОБХОДА БЛОКИРОВКИ ЗВУКА ---
// Этот код включается при первом клике пользователя в любом месте страницы
document.body.addEventListener('click', function() {
    // Если музыка на паузе и мы еще не пытались ее включить
    if (audio.paused && !isPlaying) {
        audio.play().then(() => {
            isPlaying = true;
            const icon = document.getElementById('musicIcon');
            if (icon) icon.innerText = "❚❚";
            console.log("Музыка автоматически включилась после клика по странице!");
        }).catch(e => {
            console.log("Не удалось включить музыку после клика: ", e);
        });
    }
}, { once: true }); // { once: true } означает, что это сработает только 1 раз
