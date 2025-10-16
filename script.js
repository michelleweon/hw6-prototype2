// Schoova - School Productivity Game
class SchoovaGame {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('schoova_tasks')) || [];
        this.points = parseInt(localStorage.getItem('schoova_points')) || 0;
        this.streak = parseInt(localStorage.getItem('schoova_streak')) || 0;
        this.level = parseInt(localStorage.getItem('schoova_level')) || 1;
        this.lastCompletedDate = localStorage.getItem('schoova_last_completed');
        this.achievements = JSON.parse(localStorage.getItem('schoova_achievements')) || {};
        
        this.initializeElements();
        this.setupEventListeners();
        this.updateDisplay();
        this.checkStreak();
        this.loadAchievements();
    }

    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.taskList = document.getElementById('taskList');
        this.pointsDisplay = document.getElementById('points');
        this.streakDisplay = document.getElementById('streak');
        this.levelDisplay = document.getElementById('level');
        this.achievementsContainer = document.getElementById('achievements');
        this.particlesContainer = document.getElementById('particles');
    }

    setupEventListeners() {
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
    }

    addTask() {
        const taskText = this.taskInput.value.trim();
        if (!taskText) return;

        const task = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString(),
            points: 10
        };

        this.tasks.push(task);
        this.saveData();
        this.updateDisplay();
        this.taskInput.value = '';
        this.createParticles();
        this.playSound('add');
    }

    completeTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task || task.completed) return;

        task.completed = true;
        task.completedAt = new Date().toISOString();
        
        this.points += task.points;
        this.updateStreak();
        this.saveData();
        this.updateDisplay();
        this.createParticles();
        this.playSound('complete');
        this.checkAchievements();
    }

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveData();
        this.updateDisplay();
        this.playSound('delete');
    }

    updateStreak() {
        const today = new Date().toDateString();
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        
        if (this.lastCompletedDate === today) {
            // Already completed today, no change
            return;
        } else if (this.lastCompletedDate === yesterday) {
            // Consecutive day, increase streak
            this.streak++;
        } else {
            // New streak or broken streak
            this.streak = 1;
        }
        
        this.lastCompletedDate = today;
        this.updateLevel();
    }

    updateLevel() {
        const newLevel = Math.floor(this.points / 100) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
            this.showLevelUp();
        }
    }

    checkStreak() {
        const today = new Date().toDateString();
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        
        if (this.lastCompletedDate !== today && this.lastCompletedDate !== yesterday) {
            this.streak = 0;
            this.saveData();
        }
    }

    updateDisplay() {
        this.pointsDisplay.textContent = this.points;
        this.streakDisplay.textContent = this.streak;
        this.levelDisplay.textContent = this.level;
        
        this.renderTasks();
    }

    renderTasks() {
        this.taskList.innerHTML = '';
        
        if (this.tasks.length === 0) {
            this.taskList.innerHTML = '<div class="no-tasks">No tasks yet! Add your first task above.</div>';
            return;
        }

        this.tasks.forEach(task => {
            const taskElement = document.createElement('div');
            taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;
            taskElement.innerHTML = `
                <span class="task-text">${task.text}</span>
                <div class="task-actions">
                    ${!task.completed ? 
                        `<button class="task-btn complete-btn" onclick="game.completeTask(${task.id})">✓</button>` : 
                        ''
                    }
                    <button class="task-btn delete-btn" onclick="game.deleteTask(${task.id})">✗</button>
                </div>
            `;
            this.taskList.appendChild(taskElement);
        });
    }

    loadAchievements() {
        const achievementData = [
            { id: 'first_task', title: 'Getting Started', desc: 'Complete your first task', icon: '🎯', condition: () => this.tasks.some(t => t.completed) },
            { id: 'streak_3', title: 'On Fire!', desc: '3-day streak', icon: '🔥', condition: () => this.streak >= 3 },
            { id: 'streak_7', title: 'Week Warrior', desc: '7-day streak', icon: '⚡', condition: () => this.streak >= 7 },
            { id: 'streak_30', title: 'Legend', desc: '30-day streak', icon: '👑', condition: () => this.streak >= 30 },
            { id: 'points_100', title: 'Centurion', desc: 'Earn 100 points', icon: '💯', condition: () => this.points >= 100 },
            { id: 'points_500', title: 'High Roller', desc: 'Earn 500 points', icon: '🎰', condition: () => this.points >= 500 },
            { id: 'points_1000', title: 'Millionaire', desc: 'Earn 1000 points', icon: '💰', condition: () => this.points >= 1000 },
            { id: 'level_5', title: 'Rising Star', desc: 'Reach level 5', icon: '⭐', condition: () => this.level >= 5 },
            { id: 'level_10', title: 'Master', desc: 'Reach level 10', icon: '🏆', condition: () => this.level >= 10 },
            { id: 'task_master', title: 'Task Master', desc: 'Complete 50 tasks', icon: '🎖️', condition: () => this.tasks.filter(t => t.completed).length >= 50 }
        ];

        this.achievementsContainer.innerHTML = '';
        
        achievementData.forEach(achievement => {
            const isUnlocked = achievement.condition();
            const wasUnlocked = this.achievements[achievement.id];
            
            if (isUnlocked && !wasUnlocked) {
                this.achievements[achievement.id] = true;
                this.showAchievement(achievement);
            }
            
            const achievementElement = document.createElement('div');
            achievementElement.className = `achievement ${isUnlocked ? 'unlocked' : ''}`;
            achievementElement.innerHTML = `
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-title">${achievement.title}</div>
                <div class="achievement-desc">${achievement.desc}</div>
            `;
            this.achievementsContainer.appendChild(achievementElement);
        });
        
        this.saveData();
    }

    checkAchievements() {
        this.loadAchievements();
    }

    showAchievement(achievement) {
        // Create achievement notification
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(45deg, #ffff00, #ff00ff);
            color: #000;
            padding: 20px;
            border-radius: 10px;
            border: 3px solid #fff;
            font-family: 'Press Start 2P', monospace;
            font-size: 0.8rem;
            z-index: 1001;
            animation: slideIn 0.5s ease-out;
            max-width: 300px;
        `;
        
        notification.innerHTML = `
            <div style="font-size: 1.5rem; margin-bottom: 10px;">${achievement.icon}</div>
            <div style="font-weight: bold; margin-bottom: 5px;">ACHIEVEMENT UNLOCKED!</div>
            <div style="font-size: 0.7rem;">${achievement.title}</div>
            <div style="font-size: 0.6rem; margin-top: 5px;">${achievement.desc}</div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.5s ease-in forwards';
            setTimeout(() => notification.remove(), 500);
        }, 3000);
    }

    showLevelUp() {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(45deg, #00ff00, #00ffff);
            color: #000;
            padding: 30px;
            border-radius: 15px;
            border: 5px solid #fff;
            font-family: 'Press Start 2P', monospace;
            font-size: 1.2rem;
            z-index: 1001;
            text-align: center;
            animation: levelUpPulse 1s ease-in-out;
        `;
        
        notification.innerHTML = `
            <div style="font-size: 3rem; margin-bottom: 20px;">🎉</div>
            <div style="font-weight: bold; margin-bottom: 10px;">LEVEL UP!</div>
            <div style="font-size: 1.5rem;">Level ${this.level}</div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.5s ease-out forwards';
            setTimeout(() => notification.remove(), 500);
        }, 2000);
    }

    createParticles() {
        for (let i = 0; i < 10; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * window.innerWidth + 'px';
            particle.style.top = window.innerHeight + 'px';
            particle.style.background = ['#00ff00', '#ff00ff', '#ffff00', '#00ffff'][Math.floor(Math.random() * 4)];
            
            this.particlesContainer.appendChild(particle);
            
            setTimeout(() => particle.remove(), 3000);
        }
    }

    playSound(type) {
        // Create simple sound effects using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        let frequency, duration;
        switch(type) {
            case 'add':
                frequency = 440;
                duration = 0.1;
                break;
            case 'complete':
                frequency = 660;
                duration = 0.2;
                break;
            case 'delete':
                frequency = 220;
                duration = 0.1;
                break;
            default:
                frequency = 330;
                duration = 0.1;
        }
        
        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    }

    saveData() {
        localStorage.setItem('schoova_tasks', JSON.stringify(this.tasks));
        localStorage.setItem('schoova_points', this.points.toString());
        localStorage.setItem('schoova_streak', this.streak.toString());
        localStorage.setItem('schoova_level', this.level.toString());
        localStorage.setItem('schoova_last_completed', this.lastCompletedDate);
        localStorage.setItem('schoova_achievements', JSON.stringify(this.achievements));
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    @keyframes levelUpPulse {
        0%, 100% { transform: translate(-50%, -50%) scale(1); }
        50% { transform: translate(-50%, -50%) scale(1.1); }
    }
    
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    
    .no-tasks {
        text-align: center;
        color: #666;
        font-style: italic;
        padding: 20px;
    }
`;
document.head.appendChild(style);

// Initialize the game
const game = new SchoovaGame();
