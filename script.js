// ==========================================
// 1. GAME VARIABLES & STATE
// ==========================================
let default_move_speed = 5; 
let move_speed = default_move_speed;
let grativy = 0.5;
let current_level = 1;
let bird_dy = 0; 

let bird = document.querySelector('.bird');
let img = document.getElementById('bird-1');

let sound_point = new Audio('sounds effect/point.mp3');
let sound_die = new Audio('sounds effect/die.mp3');
let bgMusic = document.getElementById("bgMusic");

let bird_props = bird.getBoundingClientRect();
let background = document.querySelector('.background').getBoundingClientRect();

let score_val = document.querySelector('.score_val');
let message = document.querySelector('.message');
let score_title = document.querySelector('.score_title');

let game_state = 'Menu'; 
img.style.display = 'none';

// ==========================================
// 2. MENU ENGINE CONTROLS
// ==========================================
const startScreen = document.getElementById('start-screen');
const levelScreen = document.getElementById('level-screen');
const gameScreen = document.getElementById('game-screen');
const winScreen = document.getElementById('win-screen');

document.getElementById('start-btn').addEventListener('click', (e) => {
    e.stopPropagation(); // Prevents clicks bubbling down into game taps
    startScreen.classList.add('hidden');
    levelScreen.classList.remove('hidden');
});

document.getElementById('back-to-menu-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    levelScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
});

document.getElementById('quit-to-levels-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    resetToLevelSelect();
});

document.getElementById('win-quit-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    winScreen.classList.add('hidden');
    levelScreen.classList.remove('hidden');
});

document.getElementById('next-level-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    winScreen.classList.add('hidden');
    if (current_level < 5) {
        loadLevel(current_level + 1);
    } else {
        loadLevel(1); 
    }
});

const levelButtons = document.querySelectorAll('.level-btn');
levelButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        e.stopPropagation();
        let level = parseInt(e.target.getAttribute('data-level'));
        loadLevel(level);
    });
});

function loadLevel(levelNumber) {
    current_level = levelNumber;
    move_speed = default_move_speed + (current_level - 1); 
    
    levelScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    
    document.querySelectorAll('.pipe_sprite').forEach((el) => el.remove());
    
    game_state = 'Start';
    message.innerHTML = `<span style="color: rgb(218, 26, 26);">Level </span> ${current_level}<br>Enter or Tap To Start Game <p><span style="color: rgb(218, 26, 26);">&uarr;</span> ArrowUp or Tap to Jump</p>`;
    message.classList.add('messageStyle');
    score_title.innerHTML = '';
    score_val.innerHTML = '';
    img.style.display = 'none';
    
    bird.style.top = '40vh';
    bird_dy = 0;
    
    background = document.querySelector('.background').getBoundingClientRect();
}

function resetToLevelSelect() {
    game_state = 'Menu';
    bgMusic.pause();
    document.querySelectorAll('.pipe_sprite').forEach((e) => e.remove());
    img.style.display = 'none';
    gameScreen.classList.add('hidden');
    levelScreen.classList.remove('hidden');
}

// ==========================================
// 5-STAR HOVER / TOUCH RATING ENGINE
// ==========================================
const stars = document.querySelectorAll('.star');
stars.forEach(star => {
    star.addEventListener('mouseover', (e) => {
        let current_hover_value = parseInt(e.target.getAttribute('data-value'));
        stars.forEach(s => {
            if (parseInt(s.getAttribute('data-value')) <= current_hover_value) {
                s.classList.add('hovered');
            } else {
                s.classList.remove('hovered');
            }
        });
    });
    
    star.addEventListener('mouseout', () => {
        stars.forEach(s => s.classList.remove('hovered'));
    });
    
    star.addEventListener('click', (e) => {
        e.stopPropagation();
        let rating = e.target.getAttribute('data-value');
        alert(`Thank you for rating this level ${rating} Stars!`);
    });
});

// ==========================================
// 3. UNIVERSAL INTERACTION INITIALIZER
// ==========================================
function triggerGameStart() {
    if (game_state != 'Play' && game_state != 'Menu' && game_state != 'Win') {
        document.querySelectorAll('.pipe_sprite').forEach((element) => {
            element.remove();
        });

        bird.style.top = '40vh';
        bird_dy = 0; 
        img.style.display = 'block';
        bird_props = bird.getBoundingClientRect(); 

        bgMusic.currentTime = 0;
        bgMusic.volume = 0.4;
        bgMusic.play();

        game_state = 'Play';
        message.innerHTML = '';
        score_title.innerHTML = 'Score: ';
        score_val.innerHTML = '0';
        message.classList.remove('messageStyle');
        
        play();
    }
}

// Keyboard handling logic
document.addEventListener('keydown', (e) => {
    if (e.key == 'Enter') {
        triggerGameStart();
    }
});

// 📱 Phone Touch Handling logic to initialize level execution
document.addEventListener('pointerdown', (e) => {
    // Prevent system responses if clicking menu action overlays
    if(e.target.closest('.menu-box') || e.target.closest('.sub-btn')) return;
    
    if (game_state == 'Start' || game_state == 'End') {
        triggerGameStart();
    }
});

// ==========================================
// 4. MAIN INTERACTIVE CORE PLAY LOOP
// ==========================================
function play(){
    function move(){
        if(game_state != 'Play') return;

        let pipe_sprite = document.querySelectorAll('.pipe_sprite');

        pipe_sprite.forEach((element) => {
            let pipe_sprite_props = element.getBoundingClientRect();
            bird_props = bird.getBoundingClientRect();

            if(pipe_sprite_props.right <= 0){
                element.remove();
            }else{
                if(
                    bird_props.left < pipe_sprite_props.left + pipe_sprite_props.width &&
                    bird_props.left + bird_props.width > pipe_sprite_props.left &&
                    bird_props.top < pipe_sprite_props.top + pipe_sprite_props.height &&
                    bird_props.top + bird_props.height > pipe_sprite_props.top
                ){
                    game_state = 'End';
                    bgMusic.pause();
                    message.innerHTML = '<span style="color:red">Game Over</span><br>Enter or Tap Screen To Restart';
                    message.classList.add('messageStyle');
                    img.style.display = 'none';
                    sound_die.play();
                    return;
                }else{
                    if(
                        pipe_sprite_props.right < bird_props.left &&
                        pipe_sprite_props.right + move_speed >= bird_props.left &&
                        element.increase_score == '1'
                    ){
                        let current_score = +score_val.innerHTML + 1;
                        score_val.innerHTML = current_score;
                        sound_point.play();

                        if (current_score >= 20) {
                            game_state = 'Win';
                            bgMusic.pause();
                            document.querySelectorAll('.pipe_sprite').forEach((p) => p.remove());
                            img.style.display = 'none';
                            gameScreen.classList.add('hidden');
                            winScreen.classList.remove('hidden');
                            return;
                        }
                    }
                    element.style.left = pipe_sprite_props.left - move_speed + 'px';
                }
            }
        });

        requestAnimationFrame(move);
    }
    requestAnimationFrame(move);

    function apply_gravity(){
        if(game_state != 'Play') return;

        bird_dy = bird_dy + grativy;

        if(bird_props.top <= 0 || bird_props.bottom >= background.bottom){
            game_state = 'End';
            bgMusic.pause();
            sound_die.play();
            message.innerHTML = '<span style="color:red">Game Over</span><br>Enter or Tap Screen To Restart';
            message.classList.add('messageStyle');
            img.style.display = 'none';
            return;
        }

        bird.style.top = bird_props.top + bird_dy + 'px';
        bird_props = bird.getBoundingClientRect();

        requestAnimationFrame(apply_gravity);
    }
    requestAnimationFrame(apply_gravity);

    let pipe_seperation = 0;
    let pipe_gap = 35 - (current_level * 1.5); 

    function create_pipe(){
        if(game_state != 'Play') return;

        if(pipe_seperation > 115){
            pipe_seperation = 0;

            let pipe_posi = Math.floor(Math.random() * 43) + 8;

            let pipe_sprite_inv = document.createElement('div');
            pipe_sprite_inv.className = 'pipe_sprite';
            pipe_sprite_inv.style.top = pipe_posi - 70 + 'vh';
            pipe_sprite_inv.style.left = '100vw';

            document.body.appendChild(pipe_sprite_inv);

            let pipe_sprite = document.createElement('div');
            pipe_sprite.className = 'pipe_sprite';
            pipe_sprite.style.top = pipe_posi + pipe_gap + 'vh';
            pipe_sprite.style.left = '100vw';
            pipe_sprite.increase_score = '1';

            document.body.appendChild(pipe_sprite);
        }

        pipe_seperation++;
        requestAnimationFrame(create_pipe);
    }
    requestAnimationFrame(create_pipe);
}

// Universal Jump Input Handler (Listens for ArrowUp/Space on PC, or Tapping the background on Phone)
function jumpAction() {
    if (game_state == 'Play') {
        img.src = 'Bird-2.png';
        bird_dy = -7.6;
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key == 'ArrowUp' || e.key == ' ') {
        jumpAction();
    }
});

document.addEventListener('pointerdown', (e) => {
    // Avoid triggering a jump action when pressing navigation control items
    if(e.target.closest('.menu-box') || e.target.closest('.sub-btn')) return;
    
    jumpAction();
});