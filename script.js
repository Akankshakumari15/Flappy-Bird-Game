let config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 800,
    height: 600,
    scale: {
        mode: Phaser.Scale.FIT,   // responsive scaling
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 300 },
            debug: false
        }
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    }
};

let game = new Phaser.Game(config);

// Load images
function preload() {
    this.load.image('background', 'assets/background.png');
    this.load.image('road', 'assets/road.png');
    this.load.image('column', 'assets/column.png');
    this.load.spritesheet('bird', 'assets/bird.png', { frameWidth: 64, frameHeight: 96 });
}

let bird;
let hasLanded = false;
let cursors;
let enterKey;
let hasBumped = false;
let isGameStarted = false;
let messageToPlayer;

function create() {
    const background = this.add.image(0, 0, 'background').setOrigin(0, 0);
    const roads = this.physics.add.staticGroup();
    const topColumns = this.physics.add.staticGroup({
        key: 'column',
        repeat: 1,
        setXY: { x: 200, y: 0, stepX: 300 }
    });

    const bottomColumns = this.physics.add.staticGroup({
        key: 'column',
        repeat: 1,
        setXY: { x: 350, y: 400, stepX: 300 },
    });

    const road = roads.create(400, 568, 'road').setScale(2).refreshBody();

    bird = this.physics.add.sprite(0, 50, 'bird').setScale(2);
    bird.setBounce(0.2);
    bird.setCollideWorldBounds(true);

    this.physics.add.overlap(bird, road, () => hasLanded = true, null, this);
    this.physics.add.collider(bird, road);
    this.physics.add.overlap(bird, topColumns, () => hasBumped = true, null, this);
    this.physics.add.overlap(bird, bottomColumns, () => hasBumped = true, null, this);
    this.physics.add.collider(bird, topColumns);
    this.physics.add.collider(bird, bottomColumns);

    cursors = this.input.keyboard.createCursorKeys();
    enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER); // Register ENTER key

    // Instruction text with smaller font
    messageToPlayer = this.add.text(0, 0, 
        'Instructions: Press SPACE to start\nPress UP to move bird\nPress ENTER to restart after crash/win', 
        {
            fontFamily: '"Comic Sans MS", Times, serif',
            fontSize: "16px",       // decreased font size
            color: "black",
            backgroundColor: "white"
        });

    Phaser.Display.Align.In.BottomCenter(messageToPlayer, background, 0, 50);
}

function update() {
    // Start game
    if (cursors.space.isDown && !isGameStarted) {
        isGameStarted = true;
        messageToPlayer.text = 'Instructions: Press UP to stay upright\nAvoid columns and ground\nPress ENTER to restart after crash/win';
    }

    // Restart game
    if (enterKey.isDown && (hasLanded || hasBumped || bird.x > 750)) {
        restartGame();
    }

    // Pre-start bird movement
    if (!isGameStarted) {
        bird.setVelocityY(-160);
    }

    // Bird upward movement
    if (cursors.up.isDown && !hasLanded && !hasBumped) {
        bird.setVelocityY(-160);
    }

    // Horizontal movement
    if (isGameStarted && (!hasLanded || !hasBumped)) {
        bird.body.velocity.x = 50;
    } else {
        bird.body.velocity.x = 0;
    }

    // Crash or win messages
    if (hasLanded || hasBumped) {
        messageToPlayer.text = 'Oh no! You crashed!\nPress ENTER to restart';
    }

    if (bird.x > 750) {
        bird.setVelocityY(40);
        messageToPlayer.text = 'Congrats! You won!\nPress ENTER to restart';
    }
}

// Restart function
function restartGame() {
    bird.setPosition(0, 50);
    bird.setVelocity(0, 0);
    hasLanded = false;
    hasBumped = false;
    isGameStarted = false;
    messageToPlayer.text = 'Instructions: Press SPACE to start\nPress UP to move bird\nPress ENTER to restart after crash/win';
}
