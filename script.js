// script.js - Modular JavaScript for Sundo Web App

// Data management
let data = {
    bannerText: "Welcome to Sundo - Your Task Management Solution",
    slides: [
        { title: "Slide 1", content: "This is the first slide content.", image: "https://via.placeholder.com/800x400?text=Slide+1" },
        { title: "Slide 2", content: "This is the second slide content.", image: "https://via.placeholder.com/800x400?text=Slide+2" },
        { title: "Slide 3", content: "This is the third slide content.", image: "https://via.placeholder.com/800x400?text=Slide+3" }
    ],
    categories: ["Task", "Status", "Priority"],
    tasks: [
        { Task: "Sample Task 1", Status: "Pending", Priority: "High" },
        { Task: "Sample Task 2", Status: "Completed", Priority: "Low" }
    ],
    isLoggedIn: false
};

// Load data from localStorage
function loadData() {
    const stored = localStorage.getItem('sundoData');
    if (stored) {
        data = { ...data, ...JSON.parse(stored) };
    }
    saveData(); // Ensure defaults are saved
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('sundoData', JSON.stringify(data));
}

// Banner module
function initBanner() {
    document.getElementById('banner-text').textContent = data.bannerText;
}

function updateBanner(text) {
    data.bannerText = text;
    saveData();
    initBanner();
}

// Carousel module
let currentSlide = 0;
let carouselInterval;

function initCarousel() {
    const carousel = document.getElementById('carousel');
    carousel.innerHTML = '';
    data.slides.forEach((slide, index) => {
        const slideDiv = document.createElement('div');
        slideDiv.className = `slide absolute inset-0 flex items-center justify-center bg-primary text-white p-8 ${index === 0 ? 'block' : 'hidden'}`;
        slideDiv.innerHTML = `
            <div class="text-center">
                <img src="${slide.image}" alt="${slide.title}" class="w-full h-64 object-cover mb-4 rounded">
                <h2 class="text-2xl mb-4">${slide.title}</h2>
                <p>${slide.content}</p>
            </div>
        `;
        carousel.appendChild(slideDiv);
    });
    startCarousel();
}

function startCarousel() {
    clearInterval(carouselInterval);
    carouselInterval = setInterval(() => {
        nextSlide();
    }, 5000);
}

function nextSlide() {
    const slides = document.querySelectorAll('.slide');
    slides[currentSlide].classList.add('hidden');
    currentSlide = (currentSlide + 1) % slides.length;
    slides[currentSlide].classList.remove('hidden');
}

function addSlide(title, content, image) {
    data.slides.push({ title, content, image });
    saveData();
    initCarousel();
}

function removeSlide(index) {
    data.slides.splice(index, 1);
    saveData();
    initCarousel();
}

// Task List module
function initTaskList() {
    const taskList = document.getElementById('task-list');
    taskList.innerHTML = `
        <h2 class="text-title text-xl mb-4">Task List</h2>
        <div class="overflow-x-auto">
            <table class="w-full table-auto">
                <thead>
                    <tr>
                        ${data.categories.map(cat => `<th class="border px-4 py-2">${cat}</th>`).join('')}
                    </tr>
                </thead>
                <tbody id="task-rows">
                    ${data.tasks.map((task, index) => `
                        <tr>
                            ${data.categories.map(cat => `<td class="border px-4 py-2">${task[cat] || ''}</td>`).join('')}
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function addTask() {
    const newTask = {};
    data.categories.forEach(cat => newTask[cat] = '');
    data.tasks.push(newTask);
    saveData();
    initTaskList();
}

function deleteTask(index) {
    data.tasks.splice(index, 1);
    saveData();
    initTaskList();
}

function addCategory(name) {
    data.categories.push(name);
    // Add empty field to existing tasks
    data.tasks.forEach(task => task[name] = '');
    saveData();
    initTaskList();
}

function removeCategory(index) {
    const cat = data.categories.splice(index, 1)[0];
    // Remove from tasks
    data.tasks.forEach(task => delete task[cat]);
    saveData();
    initTaskList();
}

// Authentication module
function initAuth() {
    const btn = document.getElementById('admin-btn');
    if (data.isLoggedIn) {
        btn.textContent = 'Control Panel';
    } else {
        btn.textContent = 'Login';
    }
}

function login(password) {
    if (password === 'SUNDO') {
        data.isLoggedIn = true;
        saveData();
        document.getElementById('login-modal').classList.add('hidden');
        initAuth();
    } else {
        alert('Incorrect password');
    }
}

function logout() {
    data.isLoggedIn = false;
    saveData();
    document.getElementById('admin-panel').classList.add('hidden');
    initAuth();
}

// Admin Panel module
function initAdminPanel() {
    // Banner
    document.getElementById('banner-input').value = data.bannerText;

    // Carousel slides
    const slidesDiv = document.getElementById('carousel-slides');
    slidesDiv.innerHTML = '';
    data.slides.forEach((slide, index) => {
        const div = document.createElement('div');
        div.className = 'mb-4 p-4 border rounded';
        div.innerHTML = `
            <input type="text" value="${slide.title}" class="w-full mb-2 p-2 border rounded" data-index="${index}" data-field="title">
            <input type="text" value="${slide.image}" class="w-full mb-2 p-2 border rounded" data-index="${index}" data-field="image" placeholder="Image URL">
            <input type="file" accept="image/*" class="w-full mb-2 p-2 border rounded" data-index="${index}" data-field="file">
            <textarea class="w-full mb-2 p-2 border rounded" data-index="${index}" data-field="content">${slide.content}</textarea>
            <button onclick="removeSlide(${index})" class="bg-error text-white px-2 py-1 rounded">Remove</button>
        `;
        slidesDiv.appendChild(div);

        // Add file input listener
        const fileInput = div.querySelector('input[type="file"]');
        const urlInput = div.querySelector('input[data-field="image"]');
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    urlInput.value = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    });

    // Task categories
    const catsDiv = document.getElementById('task-categories');
    catsDiv.innerHTML = '';
    data.categories.forEach((cat, index) => {
        const div = document.createElement('div');
        div.className = 'mb-2 flex items-center';
        div.innerHTML = `
            <input type="text" value="${cat}" class="flex-1 p-2 border rounded" data-index="${index}">
            <button onclick="removeCategory(${index})" class="ml-2 bg-error text-white px-2 py-1 rounded">Remove</button>
        `;
        catsDiv.appendChild(div);
    });

    // Task management
    const tasksDiv = document.getElementById('task-management');
    tasksDiv.innerHTML = '';
    data.tasks.forEach((task, index) => {
        const div = document.createElement('div');
        div.className = 'mb-4 p-4 border rounded';
        div.innerHTML = `
            <div class="grid grid-cols-${data.categories.length} gap-2 mb-2">
                ${data.categories.map(cat => `<input type="text" value="${task[cat] || ''}" class="p-2 border rounded" data-task-index="${index}" data-field="${cat}" placeholder="${cat}">`).join('')}
            </div>
            <button onclick="deleteTask(${index})" class="bg-error text-white px-2 py-1 rounded">Remove Task</button>
        `;
        tasksDiv.appendChild(div);
    });
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initBanner();
    initCarousel();
    initTaskList();
    initAuth();

    // Login
    document.getElementById('admin-btn').addEventListener('click', () => {
        if (data.isLoggedIn) {
            initAdminPanel();
            document.getElementById('admin-panel').classList.remove('hidden');
        } else {
            document.getElementById('login-modal').classList.remove('hidden');
        }
    });

    document.getElementById('login-btn').addEventListener('click', () => {
        const password = document.getElementById('password').value;
        login(password);
    });

    document.getElementById('cancel-login').addEventListener('click', () => {
        document.getElementById('login-modal').classList.add('hidden');
    });

    // Admin panel
    document.getElementById('update-banner').addEventListener('click', () => {
        const text = document.getElementById('banner-input').value;
        updateBanner(text);
    });

    document.getElementById('add-slide').addEventListener('click', () => {
        addSlide('New Slide', 'New content', 'https://via.placeholder.com/800x400?text=New+Slide');
        initAdminPanel();
    });

    document.getElementById('add-category').addEventListener('click', () => {
        addCategory('New Category');
        initAdminPanel();
    });

    document.getElementById('add-task-admin').addEventListener('click', () => {
        addTask();
        initAdminPanel();
    });

    document.getElementById('close-admin').addEventListener('click', () => {
        document.getElementById('admin-panel').classList.add('hidden');
        // Save changes from inputs
        document.querySelectorAll('#carousel-slides input, #carousel-slides textarea').forEach(el => {
            const index = el.dataset.index;
            const field = el.dataset.field;
            if (field === 'title') data.slides[index].title = el.value;
            else if (field === 'image') data.slides[index].image = el.value;
            else data.slides[index].content = el.value;
        });
        document.querySelectorAll('#task-categories input').forEach(el => {
            const index = el.dataset.index;
            data.categories[index] = el.value;
        });
        document.querySelectorAll('#task-management input').forEach(el => {
            const taskIndex = el.dataset.taskIndex;
            const field = el.dataset.field;
            data.tasks[taskIndex][field] = el.value;
        });
        saveData();
        initCarousel();
        initTaskList();
    });
});