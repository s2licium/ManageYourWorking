// 1. Импортируем функции Firebase (Берем их прямо из интернета)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// 2. ТВОЙ КОНФИГУРАЦИЯ (Вставь сюда свои данные из консоли Firebase)
const firebaseConfig = {
    apiKey: "AIzaSyAyNZZZ-RtjQlgrDkBpLTWD6ZlW8n4KAa0",
    authDomain: "manageurwork.firebaseapp.com",
    projectId: "manageurwork",
    storageBucket: "manageurwork.firebasestorage.app",
    messagingSenderId: "697698953429",
    appId: "1:697698953429:web:af31a5f7b69c2b14799a5c",
    measurementId: "G-BLWRKE4YXX"
};

// 3. Запускаем Firebase в нашем приложении
const app = initializeApp(firebaseConfig);
const auth = getAuth(app); // Модуль авторизации
const db = getFirestore(app); // Модуль базы данныхSS

console.log("Firebase успешно подключен!"); // Проверка

const themeToggle = document.getElementById('theme-checkbox');
const logoImg = document.getElementById('logo-img');
const langBtn = document.getElementById('lang-btn');
const navLinks = document.querySelectorAll('.nav-links a');
const modules = document.querySelectorAll('.module');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const workBtn = document.getElementById('work-btn');

// Названия файлов картинок
const CAT_IMG = 'img/cat.png';
const DOG_IMG = 'img/dog.png';



navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetSection = link.getAttribute('href').replace('#', '');
        // Найди в коде, где создается showSection, и измени начало:
window.showSection = function(sectionId) { 
    // ... твой старый код переключения вкладок ...
    console.log("Переключаем на:", sectionId);
    
    modules.forEach(module => {
        module.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
};
    });
});

// Функция-помощник: превращает "ММ:СС" в секунды
function parseTimeToSeconds(timeStr) {
    const parts = timeStr.split(':');
    if (parts.length === 2) {
        // Если ввели "минуты:секунды"
        return (parseInt(parts[0]) * 60) + parseInt(parts[1]);
    } else {
        // Если ввели просто число (считаем как минуты)
        return parseInt(parts[0]) * 60;
    }
}

// Функция-помощник: превращает секунды в "ММ:СС" (для красоты в инпутах)
function formatSecondsToTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
}


// Словарь для перевода
const translations = {
  en: { 
    'nav-tasks': 'Tasks', 
    'nav-pomodoro': 'Pomodoro', 
    'nav-notes': 'Notes',
    'tasks-title': 'My Tasks',
    'input-placeholder': 'What needs to be done?',
    'work-btn': 'Start Work',
    'break-btn': 'Start Break',
    'start-btn': 'Start',
    'reset-btn': 'Reset',
    'notes-title': 'Quick Notes'
  },
  ru: { 
    'nav-tasks': 'Задачи', 
    'nav-pomodoro': 'Помодоро', 
    'nav-notes': 'Заметки',
    'tasks-title': 'Мои задачи',
    'work-btn': 'К работе',
    'break-btn': 'На перерыв',
    'input-placeholder': 'Что нужно сделать?',
    'start-btn': 'Старт',
    'reset-btn': 'Сброс',
    'notes-title': 'Заметки'
  }
};

// --- ЛОГИКА АВТОРИЗАЦИИ FIREBASE ---

const authBtn = document.getElementById('auth-btn');
const authOverlay = document.getElementById('auth-overlay');
const authSwitch = document.getElementById('auth-switch');
const authTitle = document.getElementById('auth-title'); // Убедись, что этот ID есть в HTML

let isRegistering = false;

// 1. Переключение между Входом и Регистрацией
authSwitch.addEventListener('click', () => {
    isRegistering = !isRegistering;
    if (isRegistering) {
        authTitle.textContent = 'Register';
        authBtn.textContent = 'Create Account';
        authSwitch.textContent = 'Have an account? Login';
    } else {
        authTitle.textContent = 'Login';
        authBtn.textContent = 'Enter';
        authSwitch.textContent = "Don't have an account? Register";
    }
});

// 2. Обработка кнопки Вход/Регистрация
authBtn.addEventListener('click', async () => {
    const email = document.getElementById('username').value; // Firebase нужен Email!
    const pass = document.getElementById('password').value;

    if (!email || !pass) {
        alert("Please enter email and password");
        return;
    }

    try {
        if (isRegistering) {
            // --- РЕГИСТРАЦИЯ В FIREBASE ---
            const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
            const user = userCredential.user;
            
            // Создаем пустую ячейку для данных пользователя в базе
            await setDoc(doc(db, "users", user.uid), {
                email: user.email,
                tasks: [],
                notes: [] // Сразу готовим место под заметки
            });

            alert("Account created! You are logged in.");
            authOverlay.style.display = 'none'; // Убираем окно
            
        } else {
            // --- ВХОД В FIREBASE ---
            await signInWithEmailAndPassword(auth, email, pass);
            alert("Welcome back!");
            authOverlay.style.display = 'none'; // Убираем окно
        }
    } catch (error) {
        console.error("Ошибка:", error);
        // Выводим понятную ошибку (например, "Email уже занят" или "Слабый пароль")
        alert(error.message);
    }
});

// 3. Проверка: Если пользователь уже вошел (при обновлении страницы)
// Firebase сам помнит пользователя, нам не нужен localStorage
onAuthStateChanged(auth, (user) => {
    if (user) {
        authOverlay.style.display = 'none';
        console.log("Вход выполнен:", user.email);
        loadNotes(); // ЗАГРУЖАЕМ заметки пользователя сразу после входа
    } else {
        authOverlay.style.display = 'flex';
    }
});
// 4. Логика выхода (Logout)
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        signOut(auth).then(() => {
            alert("You have logged out");
            window.location.reload();
        });
    });
}

// Проверка входа при загрузке
if (localStorage.getItem('currentUser')) {
    authOverlay.style.display = 'none';
}
let currentLang = 'en';

// 1. Переключение ТЕМЫ и ЛОГО
themeToggle.addEventListener('change', () => {
  if (themeToggle.checked) {
    document.documentElement.setAttribute('data-theme', 'light');
    logoImg.src = DOG_IMG;
  } else {
    document.documentElement.removeAttribute('data-theme');
    logoImg.src = CAT_IMG;
  }
});

// 2. Переключение ЯЗЫКА
langBtn.addEventListener('click', () => {
  currentLang = currentLang === 'en' ? 'ru' : 'en';
  langBtn.textContent = currentLang.toUpperCase();
  
  // Ищем все элементы, у которых есть атрибут data-key
  document.querySelectorAll('[data-key]').forEach(element => {
    const key = element.getAttribute('data-key');
    const translation = translations[currentLang][key];

    if (translation) {
      // Если это поле ввода, меняем placeholder
      if (element.tagName === 'INPUT') {
        element.placeholder = translation;
      } else {
        // Для остальных элементов меняем текстовый контент
        element.textContent = translation;
      }
    }
  });
});

// Находим ссылки по их href


navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault(); // Чтобы страница не прыгала
        
        // Скрываем вообще все модули
        modules.forEach(m => m.style.display = 'none');
        
        // Получаем id из ссылки (например, "#pomodoro") и убираем решетку
        const targetId = link.getAttribute('href').replace('#', ''); 
        
        // Ищем секцию, у которой id это "имя-section" (например, "pomodoro-section")
        const targetModule = document.getElementById(`${targetId}-section`);
        
        if (targetModule) {
            targetModule.style.display = 'block';
        }
    });
});

const todoInput = document.getElementById('todo-input');
const addTaskBtn = document.getElementById('add-task-btn');
const todoList = document.getElementById('todo-list');

// 1. Функция создания HTML-элемента задачи
function createTaskElement(text, isDone = false) {
    const li = document.createElement('li');
    li.className = `todo-item ${isDone ? 'done' : ''}`;
    
    li.innerHTML = `
        <span class="task-text">${text}</span>
        <button class="delete-btn">&times;</button>
    `;

    // Клик по тексту — отметить как выполненное
    li.querySelector('.task-text').addEventListener('click', () => {
        li.classList.toggle('done');
        saveTasks();
    });

    // Клик по крестику — удалить
    li.querySelector('.delete-btn').addEventListener('click', () => {
        li.remove();
        saveTasks();
    });

    return li;
}

// 2. Функция добавления задачи
function addTask() {
    const text = todoInput.value.trim();
    if (text !== "") {
        const taskElement = createTaskElement(text);
        todoList.appendChild(taskElement);
        todoInput.value = ""; // Очистить поле
        saveTasks();
    }
}

// 3. Слушатели событий
addTaskBtn.addEventListener('click', addTask);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

// 4. СОХРАНЕНИЕ (LocalStorage)
function saveTasks() {
    const tasks = [];
    document.querySelectorAll('.todo-item').forEach(li => {
        tasks.push({
            text: li.querySelector('.task-text').textContent,
            done: li.classList.contains('done')
        });
    });
    localStorage.setItem('my-tasks', JSON.stringify(tasks));
}

// 5. ЗАГРУЗКА при старте
function loadTasks() {
    const saved = JSON.parse(localStorage.getItem('my-tasks') || '[]');
    saved.forEach(task => {
        const el = createTaskElement(task.text, task.done);
        todoList.appendChild(el);
    });
}

loadTasks();

let timer;
let isBreakMode = false;
let workDuration = 25;
let breakDuration = 5;
let timeLeft = workDuration * 60;


const breakBtn = document.getElementById('break-btn');
const timerModeEl = document.getElementById('timer-mode');
const workInput = document.getElementById('work-input');
const breakInput = document.getElementById('break-input');

// Обновление цифр на экране
function updateDisplay() {
    let m = Math.floor(timeLeft / 60);
    let s = timeLeft % 60;
    minutesEl.textContent = m < 10 ? '0' + m : m;
    secondsEl.textContent = s < 10 ? '0' + s : s;
}

function switchToBreak() {
    clearInterval(timer);
    timer = null;
    isBreakMode = true;
    
    // Используем парсер для значения из инпута
    timeLeft = parseTimeToSeconds(breakInput.value); 
    
    timerModeEl.textContent = currentLang === 'en' ? 'Break Time' : 'Break time';
    timerModeEl.style.color = '#4caf50';
    startBtn.textContent = currentLang === 'en' ? 'Start' : 'Старт';
    updateDisplay();
}

function switchToWork() {
    clearInterval(timer);
    timer = null;
    isBreakMode = false;
    
    // Используем парсер для значения из инпута
    timeLeft = parseTimeToSeconds(workInput.value); 
    
    timerModeEl.textContent = currentLang === 'en' ? 'Work Time' : 'Время работы';
    timerModeEl.style.color = 'var(--accent)';
    startBtn.textContent = currentLang === 'en' ? 'Start' : 'Старт';
    updateDisplay();
}

startBtn.addEventListener('click', () => {
    if (timer) {
        clearInterval(timer);
        timer = null;
        startBtn.textContent = currentLang === 'en' ? 'Start' : 'Старт';
    } else {
        startBtn.textContent = currentLang === 'en' ? 'Pause' : 'Пауза';
        timer = setInterval(() => {
            timeLeft--;
            updateDisplay();
            if (timeLeft <= 0) {
                if (!isBreakMode) {
                    alert("Work finished! Time for a break.");
                    switchToBreak();
                } else {
                    alert("Break over! Back to work.");
                    switchToWork();
                }
            }
        }, 1000);
    }
});

workBtn.addEventListener('click', () => {
    switchToWork(); // Вызываем уже готовую функцию
});

// Кнопка принудительного начала перерыва
breakBtn.addEventListener('click', switchToBreak);

resetBtn.addEventListener('click', () => {
    isBreakMode ? switchToBreak() : switchToWork();
});

workInput.addEventListener('change', () => {
    // Форматируем ввод пользователя в красивый вид 00:00
    const seconds = parseTimeToSeconds(workInput.value);
    workInput.value = formatSecondsToTime(seconds);
    
    if (!timer && !isBreakMode) {
        timeLeft = seconds;
        updateDisplay();
    }
});

breakInput.addEventListener('change', () => {
    const seconds = parseTimeToSeconds(breakInput.value);
    breakInput.value = formatSecondsToTime(seconds);
    
    if (!timer && isBreakMode) {
        timeLeft = seconds;
        updateDisplay();
    }
});

const notesList = document.getElementById('notes-list');
const addNoteBtn = document.getElementById('add-note-btn');

// 1. Создание элемента заметки
function createNoteElement(text = "") {
    const noteCard = document.createElement('div');
    noteCard.className = 'note-card';
    
    noteCard.innerHTML = `
        <button class="delete-note">&times;</button>
        <textarea placeholder="${currentLang === 'en' ? 'Write something...' : 'Напишите что-нибудь...'}">${text}</textarea>
    `;

    const textarea = noteCard.querySelector('textarea');
    const deleteBtn = noteCard.querySelector('.delete-note');

    // Автосохранение при каждом изменении текста
    textarea.addEventListener('input', saveNotes);

    // Удаление заметки
    deleteBtn.addEventListener('click', () => {
        noteCard.remove();
        saveNotes();
    });

    return noteCard;
}

// 2. Добавление новой пустой заметки
addNoteBtn.addEventListener('click', () => {
    const newNote = createNoteElement();
    notesList.prepend(newNote); // Добавляем в начало списка
    saveNotes();
});

// Импортируем нужные инструменты (убедись, что они есть вверху в import)
// import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

async function saveNotes() {
    const user = auth.currentUser;
    if (!user) return; // Если никто не вошел, не сохраняем

    const notes = [];
    document.querySelectorAll('.note-card textarea').forEach(textarea => {
        if (textarea.value.trim() !== "") {
            notes.push(textarea.value);
        }
    });

    try {
        // Сохраняем массив заметок в документ пользователя
        await setDoc(doc(db, "users", user.uid), {
            notes: notes
        }, { merge: true }); 
        console.log("Заметки сохранены в облако!");
    } catch (e) {
        console.error("Ошибка сохранения:", e);
    }
}

// import { getDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

async function loadNotes() {
    const user = auth.currentUser;
    if (!user) return;

    const docRef = doc(db, "users", user.uid);
    const docSnap = await getDoc(docRef);

    const notesList = document.getElementById('notes-list');
    notesList.innerHTML = ''; // Очищаем экран

    if (docSnap.exists() && docSnap.data().notes) {
        const savedNotes = docSnap.data().notes;
        savedNotes.forEach(text => {
            const note = createNoteElement(text);
            notesList.appendChild(note);
        });
        console.log("Заметки загружены из Firebase");
    }
}


// Проверяем, существует ли она, прежде чем вешать событие

if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        signOut(auth).then(() => {
            console.log("Выход выполнен");
            window.location.reload(); // Перезагружаем, чтобы показать окно входа
        }).catch((error) => {
            console.error("Ошибка выхода:", error);
        });
    });
}

