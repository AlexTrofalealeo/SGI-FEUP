import * as THREE from 'three';
import { MySprite } from '../MySprite.js';

class MyMenu {
    constructor(app, game) {
        this.app = app; // Reference to the main application
        this.game = game; // Reference to the MyGame instance
        this.menuObjects = []; // Store 3D objects for menus
        this.availableBalloons = []
        this.lastCameraName = this.app.activeCameraName
        this.menuOffset = -10

        const startPointPosition = new THREE.Vector3();
        this.game.track.startPoint.getWorldPosition(startPointPosition);
        this.positions=[new THREE.Vector3(startPointPosition.x-4, startPointPosition.y, startPointPosition.z), new THREE.Vector3(startPointPosition.x+4, startPointPosition.y, startPointPosition.z)]

        this.raycaster = new THREE.Raycaster()
        this.raycaster.near = 0
        this.raycaster.far = 30

        this.pointer = new THREE.Vector2()
        this.intersectedObj = null

        // structure of layers: each layer will contain its objects
        // this can be used to select objects that are pickeable    
        this.availableLayers = [0, 1]
        this.raycaster.layers.set(1)

        this.sprite = new MySprite()

        this.activeMenu = null; // Current active menu ('start', 'pause', 'none')
        this.initMouseListeners();
    }

    // Initialize mouse listeners for interacting with menus
    initMouseListeners() {
        document.addEventListener(
            // "pointermove",
            // "mousemove",
            "pointerdown",
            // list of events: https://developer.mozilla.org/en-US/docs/Web/API/Element
            this.onPointerMove.bind(this)
        );
    }

    initKeyboardListener() {      
        this.handleKeyboardInput = this.handleKeyboardInput.bind(this)  
        // Event listener for keydown events (capturing all characters)
        document.addEventListener('keydown', this.handleKeyboardInput);
    }

    initArrowsListener() {
        this.selectedIndex = 0
        this.app.cameras["stand"].position.z = this.availableBalloons[this.selectedIndex].position.z; 
        this.app.cameras["stand"].target.z = this.availableBalloons[this.selectedIndex].position.z; 
        this.help.position.z = this.availableBalloons[this.selectedIndex].position.z; 
        this.handleStandCameraMovement = this.handleStandCameraMovement.bind(this)

        document.addEventListener('keydown', this.handleStandCameraMovement);
    }

    initPositionListener() {
        this.startIndex = 0
        this.handleStartPosition = this.handleStartPosition.bind(this)

        document.addEventListener('keydown', this.handleStartPosition);
    }

    removeListeners() {
        document.removeEventListener('keydown', this.handleKeyboardInput);
        document.removeEventListener('keydown', this.handleStandCameraMovement);
        document.removeEventListener('keydown', this.handleStartPosition);
    }

    onPointerMove(event) {

        // calculate pointer position in normalized device coordinates
        // (-1 to +1) for both components

        //of the screen is the origin
        this.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

        //set the picking ray from the camera position and mouse coordinates
        this.raycaster.setFromCamera(this.pointer, this.app.activeCamera);

        //compute intersections
        var intersects = this.raycaster.intersectObjects(this.app.scene.children);

        this.transverseRaycastProperties(intersects)

        this.picking(intersects)
    }

    handleKeyboardInput(event) {
        let username = this.game.username || ''
        // Capture the typed characters
        if (event.key === 'Backspace') {
            // Remove the last character if Backspace is pressed
            username = username.slice(0, -1);
        } else if (event.key.length === 1) {
            // Add the character to the username
            username += event.key;
        }
        
        // Update the text object with the username
        this.updateUsernameText(username);
    }

    handleStandCameraMovement(event) {
        if (event.key === 'ArrowLeft') {
            if(this.selectedIndex>0) {
                this.selectedIndex-=1
                // Move the camera to the left
                this.app.cameras["stand"].position.z = this.availableBalloons[this.selectedIndex].position.z; 
                this.app.cameras["stand"].target.z = this.availableBalloons[this.selectedIndex].position.z; 
                this.help.position.z = this.availableBalloons[this.selectedIndex].position.z; 
            }
        } else if (event.key === 'ArrowRight') {
            if(this.selectedIndex<this.availableBalloons.length-1) {
                this.selectedIndex+=1
                // Move the camera to the right
                this.app.cameras["stand"].position.z = this.availableBalloons[this.selectedIndex].position.z; 
                this.app.cameras["stand"].target.z = this.availableBalloons[this.selectedIndex].position.z;
                this.help.position.z = this.availableBalloons[this.selectedIndex].position.z; 
            }
        }
    }

    handleStartPosition(event) {
        if (event.key === 'ArrowLeft') {
            if(this.startIndex>0) {
                this.startIndex-=1
                // Move the balloon to the left starting point
                this.game.activeBalloon.position.copy(this.positions[this.startIndex])
            }
        } else if (event.key === 'ArrowRight') {
            if(this.startIndex<this.positions.length-1) {
                this.startIndex+=1
                // Move the balloon to the right starting point
                this.game.activeBalloon.position.copy(this.positions[this.startIndex])
            }
        }
    }

    /*
    *  Object picking
    *
    */
    picking(intersects) {
        if (intersects.length > 0) {
            this.removeListeners()
            const obj = intersects[0].object
            if(obj.name == "start") {
                if(this.game.activeBalloon!=null & this.game.botBalloon!=null & this.game.username!=null & this.game.username!="[enter username...]") {
                    this.clearMenuObjects()
                    this.game.setCameras()
                    this.selectStartPosition()
                }
            }
            else if(obj.name == "select_player") {
                this.clearMenuObjects()
                this.selectPlayerBalloon()
            }
            else if(obj.name == "select_bot") {
                this.clearMenuObjects()
                this.selectBotBalloon()
            }
            else if(obj.name == "resume") {
                this.clearMenuObjects();
                this.game.resumeGame()
            }
            else if(obj.name == "quit") {
                this.clearMenuObjects()
                this.game.quitGame()
                this.showStartMenu(true)
            }
            else if(obj.name == "restart") {
                this.clearMenuObjects()
                this.game.resetGame()
                if(this.game.activeBalloon!=null & this.game.botBalloon!=null & this.game.username!=null & this.game.username!="[enter username...]") {
                    this.game.setCameras()
                    this.selectStartPosition()
                }
            }
            else if(obj.name == "input") {
                this.clearInputBoxText(obj)
                this.initKeyboardListener()
            }
            else if (obj.name == "player_selected") {
                this.game.activeBalloon = this.game.balloons[obj.balloon]
                if (this.game.activeBalloon == this.game.botBalloon) this.game.botBalloon = null
                this.app.scene.remove(this.game.scenario)
                this.showStartMenu(true)
            }
            else if (obj.name == "bot_selected") {
                this.game.botBalloon = this.game.balloons[obj.balloon]
                this.app.scene.remove(this.game.scenario)
                this.showStartMenu(true)
            }
            else if(obj.name == "start_game") {
                this.clearMenuObjects()
                if(this.game.activeBalloon.position.equals(this.positions[0])) {
                    this.game.botBalloon.position.copy(this.positions[1])
                } else if(this.game.activeBalloon.position.equals(this.positions[1])) {
                    this.game.botBalloon.position.copy(this.positions[0])
                }
                this.game.mark.position.copy(this.game.activeBalloon)
                this.game.mark.position.y = 0.1
                this.app.activeCameraName = this.lastCameraName
                this.game.initGame()
            }
            
            const startButton = this.menuObjects.find(obj => obj.name === "start");
            if (startButton) {
                if(this.game.activeBalloon!=null & this.game.botBalloon!=null & this.game.username!=null & this.game.username!='' & this.game.username!="[enter username...]") {
                    startButton.children[0].material.color.set(0x55aaff)
                } else {
                    startButton.children[0].material.color.set(0xdddddd)
                }
            }
        }
    }


    /**
     * Print to console information about the intersected objects
     */
    transverseRaycastProperties(intersects) {
        for (var i = 0; i < intersects.length; i++) {

            console.debug(intersects[i]);

            /*
            An intersection has the following properties :
                - object : intersected object (THREE.Mesh)
                - distance : distance from camera to intersection (number)
                - face : intersected face (THREE.Face3)
                - faceIndex : intersected face index (number)
                - point : intersection point (THREE.Vector3)
                - uv : intersection point in the object's UV coordinates (THREE.Vector2)
            */
        }
    }

    buildMenuWindow() {
        const plane = new THREE.PlaneGeometry(50, 25)
        const menuWindow = new THREE.Mesh(plane, new THREE.MeshPhongMaterial({color: "#000000", side: THREE.DoubleSide }));
        menuWindow.layers.enable(0)
        menuWindow.position.z+=this.menuOffset
        return menuWindow
    }
    /**
     * builds the box mesh with material assigned
     */
    buildBox(name, color, layer, xpos, ypos, zpos, text, balloon_name=null) {

        const boxMeshSize = 1.0;
        let boxMaterial = new THREE.MeshPhongMaterial({
            color: color,
            specular: "#000000",
            emissive: "#000000",
            shininess: 90,
            transparent: true,
            opacity: 0.8
        });

        // Create a Cube Mesh with basic material
        let box = new THREE.BoxGeometry(
            boxMeshSize,
            boxMeshSize,
            0.2
        );
        const boxMesh = new THREE.Mesh(box, boxMaterial);
        boxMesh.scale.set(text.length*0.5+1, 1, 1)
        boxMesh.layers.enable(layer)
        boxMesh.name = name
        boxMesh.balloon = balloon_name
        
        const buttonText = this.sprite.createText(text, { x: 0, y: 0, z: -0.11 });
        
        const group = new THREE.Group()
        group.position.x = xpos;
        group.position.y = ypos;
        group.position.z = zpos;
        group.position.z+=this.menuOffset
        group.name = name
        group.add(boxMesh, buttonText)

        return group
    }

    buildFooter() {
        const madeByTag = this.sprite.createText("Made By:", { x: 0, y: -6, z: -0.01+this.menuOffset });
        const authors = this.sprite.createText("Alexandre Santos | Pedro Plácido", { x: 0, y: -7, z: -0.01+this.menuOffset }, { x: 0.8, y: 0.8, z: 0.8 });
        const feup = this.sprite.createText("FEUP | M.EIC 2024/2025 - Interactive Graphics Systems", { x: 0, y: -8, z: -0.01+this.menuOffset }, { x: 0.8, y: 0.8, z: 0.8 });

        const footer = new THREE.Group()
        footer.add(authors, feup)
        return footer
    }

    // Show the start menu
    showStartMenu(fromSelection=false) {
        this.clearMenuObjects();
        this.activeMenu = "start";

        if (!fromSelection) this.lastCameraName = this.app.activeCameraName
        this.app.activeCameraName = "menu"

        const menuWindow = this.buildMenuWindow()

        const startText = this.sprite.createText("PORTO AIR RACE - BALLOON EDITION", { x: 0, y: 6, z: -0.01+this.menuOffset }, { x: 1.5, y: 1.5, z: 1.5 });

        let usernameBox
        if(this.game.username === null) {
            usernameBox = this.buildBox("input", "#666666", 1, 0, 3, -0.11, "[enter username...]");
        } else {
            usernameBox = this.buildBox("input", "#666666", 1, 0, 3, -0.11, this.game.username);
        }

        let playerBalloon
        if(this.game.activeBalloon === null) {
            playerBalloon = this.sprite.createText("No Balloon Selected", { x: 7, y: 0, z: -0.01+this.menuOffset });
        } else {
            playerBalloon = this.sprite.createText(this.game.activeBalloon.name, { x: 7, y: 0, z: -0.01+this.menuOffset });
        }
        const selectBalloonButton = this.buildBox("select_player", "#55aaff", 1, 7, -1, -0.11, "SELECT YOUR BALLOON")


        let botBalloon
        if(this.game.botBalloon === null) {
            botBalloon = this.sprite.createText("No Opponent Selected", { x: -7, y: 0, z: -0.01+this.menuOffset });
        } else {
            botBalloon = this.sprite.createText(this.game.botBalloon.name, { x: -7, y: 0, z: -0.01+this.menuOffset });
        }
        const selectOpponentButton = this.buildBox("select_bot", "#55aaff", 1, -7, -1, -0.11, "SELECT YOUR OPPONENT")
        
        let startButton
        if(this.game.activeBalloon!=null & this.game.botBalloon!=null & this.game.username!=null & this.game.username!="[enter username...]") {
            startButton = this.buildBox("start", "#55aaff", 1, 0, -4, -0.11, "START")
        } 
        else {
            startButton = this.buildBox("start", "#dddddd", 1, 0, -4, -0.11, "START")
        }
        
        const footer = this.buildFooter()
        
        this.menuObjects.push(menuWindow, startText, usernameBox, playerBalloon, selectBalloonButton, botBalloon, selectOpponentButton, footer, startButton);
        this.addMenuObjectsToScene();   
    }

    // Show the pause menu
    showPauseMenu() {
        this.clearMenuObjects();
        this.activeMenu = "pause";

        this.lastCameraName = this.app.activeCameraName
        this.app.activeCameraName = "menu"

        const menuWindow = this.buildMenuWindow()

        const menuTitle = this.sprite.createText("PAUSE", { x: 0, y: 6, z: -0.01+this.menuOffset }, { x: 1.5, y: 1.5, z: 1.5 });

        const resumeButton = this.buildBox("resume", "#55aaff", 1, 4, 0, 0, "RESUME")

        const quitButton = this.buildBox("quit", "#55aaff", 1, -4, 0, 0, "QUIT")

        this.menuObjects.push(menuWindow, menuTitle, resumeButton, quitButton);
        this.addMenuObjectsToScene();
    }

    // Show the results menu
    showResultsMenu() {
        this.clearMenuObjects();
        this.activeMenu = "results";

        this.lastCameraName = this.app.activeCameraName
        this.app.activeCameraName = "menu"

        const menuWindow = this.buildMenuWindow()

        const menuTitle = this.sprite.createText("RESULTS", { x: 0, y: 6, z: -0.01+this.menuOffset }, { x: 1.5, y: 1.5, z: 1.5 });

        let winner, winnerTime, loser, loserTime
        if(this.game.elapsedTime > this.game.botTime) {
            winner = this.sprite.createText(`WINNER: bot (${this.game.botBalloon.name})`, { x: 4, y: 3, z: -0.01+this.menuOffset });
            winnerTime = this.sprite.createText(`${this.game.botTime}`, { x: -6, y: 3, z: -0.01+this.menuOffset });
            loser = this.sprite.createText(`LOSER: ${this.game.username} (${this.game.activeBalloon.name})`, { x: 4, y: 0, z: -0.01+this.menuOffset });
            loserTime = this.sprite.createText(`${this.game.elapsedTime}`, { x: -6, y: 0, z: -0.01+this.menuOffset });
        }
        else if(this.game.elapsedTime <= this.game.botTime) {
            winner = this.sprite.createText(`WINNER: ${this.game.username} (${this.game.activeBalloon.name})`, { x: 4, y: 3, z: -0.01+this.menuOffset });
            winnerTime = this.sprite.createText(`${this.game.elapsedTime}`, { x: -6, y: 3, z: -0.01+this.menuOffset });
            loser = this.sprite.createText(`LOSER: bot (${this.game.botBalloon.name})`, { x: 4, y: 0, z: -0.01+this.menuOffset });
            loserTime = this.sprite.createText(`${this.game.botTime}`, { x: -6, y: 0, z: -0.01+this.menuOffset });
        }

        const restartButton = this.buildBox("restart", "#55aaff", 1, 4, -4, 0, "RESTART")

        const quitButton = this.buildBox("quit", "#55aaff", 1, -4, -4, 0, "GO TO START")

        const footer = this.buildFooter()

        this.menuObjects.push(menuWindow, menuTitle, restartButton, quitButton, winner, winnerTime, loser, loserTime, footer);
        this.addMenuObjectsToScene();
    }

    // Add menu objects to the scene
    addMenuObjectsToScene() {
        this.menuObjects.forEach((obj) => {
            this.app.scene.add(obj);
        });
    }

    // Clear menu objects from the scene
    clearMenuObjects() {
        this.menuObjects.forEach((obj) => {
            this.app.scene.remove(obj);
        });
        this.menuObjects = [];
        this.activeMenu = null;
    }

    clearInputBoxText(obj) {       
        // Clear the existing text
        if (obj.parent.children[1].children) {
            obj.parent.children[1].children = []; // Clear text
        }
        else {
            throw new Error(`Input box text not found: ${obj}.`)
        }
    }

    updateUsernameText(username) {
        // Assuming you have a reference to the username text object (could be found like in `clearInputBoxText` method)
        const usernameText = this.menuObjects.find(obj => obj.name === "input");
        if (usernameText) {
            // Update the username text in the 3D space
            this.sprite.addText(usernameText.children[1], username)
            usernameText.children[0].scale.x = username.length*0.5+1
            this.game.username = username

            // Update start button
            const startButton = this.menuObjects.find(obj => obj.name === "start");
            if (startButton) {
                if(this.game.activeBalloon!=null & this.game.botBalloon!=null & this.game.username!=null & this.game.username!='' & this.game.username!="[enter username...]") {
                    startButton.children[0].material.color.set(0x55aaff)
                } else {
                    startButton.children[0].material.color.set(0xdddddd)
                }
            }
        }
    }

    selectPlayerBalloon() {
        this.app.activeCameraName = "stand"
        this.app.scene.add(this.game.scenario)
        this.help = this.sprite.createText("USE THE ARROWS TO MOVE", { x: 96, y: 2, z: 0  });
        this.help.rotation.y = Math.PI/2
        this.menuObjects.push(this.help);   
        this.availableBalloons = []
        for (let balloonId in this.game.balloons) {
            const balloon = this.game.balloons[balloonId]
            const selectButton = this.buildBox("player_selected", "#000000", 1, balloon.position.x-3, balloon.position.y+10, balloon.position.z-this.menuOffset, "SELECT", balloon.name);
            selectButton.rotation.y = Math.PI/2
            this.availableBalloons.push(balloon)
            this.menuObjects.push(balloon, selectButton);   
        }
        this.addMenuObjectsToScene();
        this.initArrowsListener()
    }

    selectBotBalloon() {
        this.app.activeCameraName = "stand"
        this.app.scene.add(this.game.scenario)
        this.help = this.sprite.createText("USE THE ARROWS TO MOVE", { x: 96, y: 2, z: 0  });
        this.help.rotation.y = Math.PI/2
        this.menuObjects.push(this.help);  
        this.availableBalloons = []
        for (let balloonId in this.game.balloons) {
            const balloon = this.game.balloons[balloonId]
            if (balloon === this.game.activeBalloon) continue // Skip balloon already selected
            const selectButton = this.buildBox("bot_selected", "#000000", 1, balloon.position.x-3, balloon.position.y+10, balloon.position.z-this.menuOffset, "SELECT", balloon.name);
            selectButton.rotation.y = Math.PI/2
            this.availableBalloons.push(balloon)
            this.menuObjects.push(balloon, selectButton);   
        }
        this.addMenuObjectsToScene();
        this.initArrowsListener()
    }
    selectStartPosition() {
        this.app.activeCameraName = "third_person"
        
        this.game.activeBalloon.rotation.y = Math.PI
        this.game.botBalloon.rotation.y= Math.PI

        this.game.activeBalloon.position.copy(this.positions[0])

        const menuTitle = this.sprite.createText("SELECT STARTING POSITION (USE THE ARROWS TO MOVE)", { x: this.positions[0].x, y: this.positions[0].y+20, z: 0  }, { x: -1.5, y: 1.5, z: 1.5 });

        const startGameButton = this.buildBox("start_game", "#55aaff", 1, this.positions[0].x+4, this.positions[0].y+18, this.positions[0].z-this.menuOffset, "START GAME");
        startGameButton.rotation.x = -Math.PI/3
        startGameButton.rotation.y = Math.PI
        startGameButton.scale.set(2.5,2.5,2.5)

        this.menuObjects.push(this.game.track, this.game.activeBalloon, startGameButton, menuTitle);   
        this.addMenuObjectsToScene();
        this.initPositionListener()
    }
}

export { MyMenu };
