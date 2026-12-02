import * as THREE from 'three';
import { MyMenu } from './MyMenu.js';
import { MySprite } from '../MySprite.js';
import { MyFirework } from '../MyFirework.js';
import { MyOutdoor } from './MyOutdoor.js';

class MyGame {
    constructor(app, reader, sceneRender) {
        this.app = app;
        this.reader = reader
        this.track = reader.track;
        this.balloons = reader.balloons;
        this.routes = reader.routes;
        this.obstacles = reader.obstacles;
        this.powerUps = reader.powerUps;
        this.scenario = sceneRender.sceneGroup;
        this.skybox = sceneRender.skybox;
        this.fireworks = []

        this.isRunning = false;
        this.state = "start"
        this.activeBalloon = null
        this.botBalloon = null
        this.username = null
        this.balloonCanMove = false
        this.clock = new THREE.Clock()
        this.pauseTime = 0
        this.botTime = null
        this.mark = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 0.1), new THREE.MeshPhongMaterial({color: "#0000ff", transparent: true, opacity: 0.6, side: THREE.DoubleSide}))

        // Wind speeds and directions for each layer
        this.wind = {
            4: new THREE.Vector3(-1, 0, 0), // W
            3: new THREE.Vector3(1, 0, 0),  // E
            2: new THREE.Vector3(0, 0, 1), // S
            1: new THREE.Vector3(0, 0, -1),  // N
            0: new THREE.Vector3(0, 0, 0),  // No wind
        };

        this.windSpeed = 0.2; // Wind speed multiplier
        this.offTrackDelay = 3 // Delay after balloon gets off track
        this.collisionDelay = 2 // Delay after balloon colides with object
        this.speedTime = 3 // Time duration of the speed powerUp
        this.delayTime = 5 // Time duration of the delay powerUp
        this.untouchableTime = 10 // Time duration of the freeze powerUp
        this.freezeTime = 5 // Time duration of the freeze powerUp
        this.balloonSpeed = 0 // Player balloon speed
        this.speedIncrement = 0.3 // Player balloon speed increment after powerUp collision
        this.isUntouchable = false // Defines if the balloon can colide with other objects
        this.isFrozen = false // Defines if the bot balloon is frozen
        
        this.lap = 0 
        this.botLap = 0 
        this.numOfLaps = 3

        this.layer = 0
        this.heightIncrement = 2; // Height increment per key press
        this.layerHeight = 2; // Height of each wind layer
        this.minHeight = 0; // Minimum height (ground)
        this.maxHeight = 4 * this.layerHeight; // Maximum height based on the number of layers

        // Initialize camera index
        this.cameraNames = Object.keys(this.app.cameras).slice(0, 3); // Get the first three camera names
        this.cameraNames.includes(this.app.activeCameraName)? this.cameraIndex = 0 : this.cameraIndex = -1 // Set the initial active camera

        this.menu = new MyMenu(this.app, this)
        this.sprite = new MySprite()
        this.handleKeyDown = this.handleKeyDown.bind(this)

        this.app.scene.remove(this.scenario)
        this.app.scene.remove(this.skybox)

        this.init();
    }

    init() {
        console.log("Initializing game...");
        this.isRunning = true;
        this.menu.showStartMenu(); // Show the start menu initially
    }

    initGame() {
        console.log(`${this.username} started to play`)
        this.state = "play"

        this.app.scene.add(this.scenario)
        this.app.scene.add(this.skybox)
        
        this.setPositions()
        //this.setCameras() 
        this.startCountdown(3)
    }

    startCountdown(count) {
        const countdownText = this.sprite.createText("", { x: 50, y: 15, z: -30 }, { x: 30, y: 30, z: 30 });
        this.app.scene.add(countdownText);
    
        const updateCountdown = (currentCount) => {
            if (currentCount > 0) {
                this.sprite.addText(countdownText, `${currentCount}`);
                setTimeout(() => updateCountdown(currentCount - 1), 1000);
            } else {
                // Remove the countdown text
                this.app.scene.remove(countdownText);
                this.startGame()
            }
        };
    
        updateCountdown(count);
    }

    startGame() {
        console.log("Starting game...");
        this.balloonCanMove = true

        // Add event listeners for player controls
        window.addEventListener("keydown", this.handleKeyDown);

        this.gameStartTime = Date.now();

        this.outdoor = new MyOutdoor(this.app)
        this.app.scene.add(this.outdoor)

        this.app.scene.add(this.mark)

        this.initOutdoorDisplay()

        this.botAnimation()
    }

    pauseGame() {
        console.log("Pausing game...");
        this.mixer.timeScale = 0;
        this.state = "pause";
        this.balloonCanMove = false
        this.pauseStartTime = Date.now();
        this.menu.showPauseMenu();
    }

    resumeGame() {
        console.log("Resuming game...");
        this.menu.clearMenuObjects();
        this.app.activeCameraName = this.menu.lastCameraName
        this.state = "play";
        this.balloonCanMove = true
        const pauseEndTime = Date.now();
        this.pauseTime += pauseEndTime - this.pauseStartTime;
    }

    quitGame() {
        console.log("Quitting game...");

        // Reset
        this.resetGame()

        this.state = "start";
    }

    resetGame() {
        document.removeEventListener('keydown', this.handleKeyDown);
        this.mixer.removeEventListener('loop', this.handleBotLap);
        this.app.scene.remove(this.outdoor)
        this.outdoor = null
        this.removeOutdoorDisplay()
        this.reader.setPositions()
        this.balloonCanMove = false
        this.balloonSpeed = 0
        this.offTrackDelay = 3 // Delay after balloon gets off track
        this.collisionDelay = 2 // Delay after balloon colides with object
        this.balloonSpeed = 0 // Player balloon speed
        this.isUntouchable = false // Defines if the balloon can colide with other objects
        this.isFrozen = false // Defines if the bot balloon is frozen
        this.mixer = null
        this.pauseTime = 0
        this.botTime = null
        this.lap = 0 
        this.botLap = 0 
        this.app.scene.remove(this.mark)
        this.app.scene.remove(this.scenario)
        this.app.scene.remove(this.skybox)
    }

    endGame() {
        console.log("Ending game...");
        this.state = "end";
        this.app.scene.remove(this.scenario)
        this.app.scene.remove(this.skybox)
        
        if (this.elapsedTime <= this.botTime) { // Player won -> Wait for the firework display
            setTimeout(() => {
                this.state = "results"
                this.menu.showResultsMenu()
            }, 10* 1000);
        }
        else {
            this.state = "results"
            this.menu.showResultsMenu()
        }
    }

    initOutdoorDisplay() {
        this.initTimerDisplay()
        this.initLapDisplay()
        this.initLayerDisplay()
        this.initPowerUpsDisplay()
    }

    removeOutdoorDisplay() {
        if (this.timerElement) {
            this.timerElement.remove();
            this.timerElement = null;
        }
    
        if (this.lapElement) {
            this.lapElement.remove();
            this.lapElement = null;
        }

        if (this.layerElement) {
            this.layerElement.remove();
            this.layerElement = null;
        }
    
        if (this.powerUpElement) {
            this.powerUpElement.remove();
            this.powerUpElement = null;
        }
    }

    initTimerDisplay() {
        // Create a timer element
        this.timerElement = document.createElement("div");
        this.timerElement.id = "time"; // Set the ID for styling
        this.timerElement.textContent = "Time: 0.00"; // Initial text content

        // Apply styles
        this.timerElement.style.position = "absolute";
        this.timerElement.style.left = "0px";
        this.timerElement.style.top = "50px";
        this.timerElement.style.width = "200px";
        this.timerElement.style.height = "100px";
        this.timerElement.style.color = "lightgreen";
        this.timerElement.style.fontFamily = "'Courier New', Courier, monospace";
        this.timerElement.style.fontSize = "20px";
        this.timerElement.style.zIndex = "1000";

        // Append to the document body
        document.body.appendChild(this.timerElement);
    }

    updateTimerDisplay() {
        const currentTime = Date.now();
        this.elapsedTime = (currentTime - this.gameStartTime - this.pauseTime) / 1000; // Time in seconds
        this.timerElement.textContent = `Time: ${this.elapsedTime.toFixed(2)}`;
    }

    initLapDisplay() {
        // Create a timer element
        this.lapElement = document.createElement("div");
        this.lapElement.id = "lap"; // Set the ID for styling
        this.lapElement.textContent = `Lap: ${this.lap}/${this.numOfLaps}`; // Initial text content

        // Apply styles
        this.lapElement.style.position = "absolute";
        this.lapElement.style.right = "170px";
        this.lapElement.style.top = "20px";
        this.lapElement.style.width = "200px";
        this.lapElement.style.height = "100px";
        this.lapElement.style.color = "lightgreen";
        this.lapElement.style.fontFamily = "'Courier New', Courier, monospace";
        this.lapElement.style.fontSize = "20px";
        this.lapElement.style.zIndex = "1000";

        // Append to the document body
        document.body.appendChild(this.lapElement);
    }

    updateLapDisplay() {
        this.lapElement.textContent = `Lap: ${this.lap}/${this.numOfLaps}`;
    }

    initLayerDisplay() {
        // Create a timer element
        this.layerElement = document.createElement("div");
        this.layerElement.id = "lap"; // Set the ID for styling
        this.layerElement.textContent = `Layer: ${this.layer}/4`; // Initial text content

        // Apply styles
        this.layerElement.style.position = "absolute";
        this.layerElement.style.right = "370px";
        this.layerElement.style.top = "20px";
        this.layerElement.style.width = "200px";
        this.layerElement.style.height = "100px";
        this.layerElement.style.color = "lightgreen";
        this.layerElement.style.fontFamily = "'Courier New', Courier, monospace";
        this.layerElement.style.fontSize = "20px";
        this.layerElement.style.zIndex = "1000";

        // Append to the document body
        document.body.appendChild(this.layerElement);
    }

    updateLayerDisplay() {
        this.layerElement.textContent = `Layer: ${this.layer}/4`;
    }

    initPowerUpsDisplay() {
        // Create the power-up element
        this.powerUpElement = document.createElement("div");
        this.powerUpElement.id = "powerUps";
        this.powerUpElement.textContent = "Active Power-Ups:"; // Initial header text
    
        // Apply styles
        this.powerUpElement.style.position = "absolute";
        this.powerUpElement.style.left = "0px";
        this.powerUpElement.style.top = "100px"; // Below the timer display
        this.powerUpElement.style.width = "200px";
        this.powerUpElement.style.color = "lightgreen";
        this.powerUpElement.style.fontFamily = "'Courier New', Courier, monospace";
        this.powerUpElement.style.fontSize = "16px";
        this.powerUpElement.style.zIndex = "1000";
    
        // Add an unordered list for power-ups
        this.powerUpList = document.createElement("ul");
        this.powerUpList.style.listStyleType = "none";
        this.powerUpList.style.padding = "0";
    
        // Append the list to the power-up container
        this.powerUpElement.appendChild(this.powerUpList);
    
        // Append the power-up container to the document body
        document.body.appendChild(this.powerUpElement);
    }

    addPowerUpToDisplay(powerUp) {
        // Create the list item
        const listItem = document.createElement("li");
        listItem.id = powerUp.name;
        listItem.textContent = `${powerUp.type}`;

        // Add it to the list
        this.powerUpList.appendChild(listItem);
    }
    
    removePowerUpFromDisplay(powerUp) {
        const listItem = document.getElementById(powerUp.name);
    
        // Remove the item if it exists
        if (listItem) {
            this.powerUpList.removeChild(listItem);
        }
    }

    setPositions() {
        this.app.scene.add(this.track)
        for(let balloon in this.balloons) {
            this.app.scene.add(this.balloons[balloon])
        }
        this.obstacles.forEach((obstacle) => {
            this.app.scene.add(obstacle)
        })
        this.powerUps.forEach((powerUp) => {
            this.app.scene.add(powerUp)
        })
    }

    setCameras() {
        // Remove previously added cameras
        for(let balloonId in this.balloons) {
            // Filter out cameras from the children array
            this.balloons[balloonId].children.forEach((child) => {
                if (child.isCamera) {
                    this.balloons[balloonId].remove(child); // Remove the camera from the balloon
                }
            });
        }

        this.activeBalloon.add(this.app.cameras["first_person"])
        this.app.cameras["first_person"].position.y=4.5
        const targetPosition = new THREE.Vector3();
        this.activeBalloon.target.getWorldPosition(targetPosition);
        this.app.cameras["first_person"].lookAt(targetPosition);
        this.app.cameras["first_person"].target =(targetPosition);

        this.activeBalloon.add(this.app.cameras["third_person"])
        this.app.cameras["third_person"].position.y=25
        this.app.cameras["third_person"].position.z=-15
        this.app.cameras["third_person"].lookAt(this.activeBalloon.position);
        this.app.cameras["third_person"].target=(this.activeBalloon.position);
    }

    handleKeyDown(event) {
        if ( this.state == "play" ) {
            if (event.key === "w" || event.key === "W") { // UP
                if (this.activeBalloon.position.y < this.maxHeight) { // height is smaller or equal than last layer top
                    this.activeBalloon.position.y += this.heightIncrement;
                }
            } else if (event.key === "s" || event.key === "S") { // DOWN
                if (this.activeBalloon.position.y > this.minHeight) { // height is higher or equal than ground
                    this.activeBalloon.position.y -= this.heightIncrement;
                }
            } else if (event.key === "c" || event.key === "C") { // Change camera
                this.cameraIndex = (this.cameraIndex + 1) % this.cameraNames.length; // Cycle through the cameras
                this.app.activeCameraName = this.cameraNames[this.cameraIndex]; // Set the new active camera
            } else if (event.key === "p" || event.key === "P") { // Pause game
                this.pauseGame();
            }
        }
        else if ( this.state == "pause") {
            if (event.key === "p" || event.key === "P") { // Pause game
                this.resumeGame();
            }
        }
    }

    handleBotLap(event) {
        if (event.action === this.positionAction) {
            this.botLap += 1;
            console.log(`Bot Lap: ${this.botLap}`);
        }
    }

    botAnimation() {
        const yAxis = new THREE.Vector3(0, 1, 0); // Y-axis for rotation
        const rotations = [];
        const timeArray = [0]; // Start time at 0
        let totalTime = 0; // Total animation time
        const framesPerSecond = 60; // main animation loop -> 60 FPS
        const speedPerSecond = this.windSpeed * framesPerSecond;

        let keyPoints = this.botBalloon.route.keyPoints.map(point => {
            const worldPos = new THREE.Vector3();
            point.getWorldPosition(worldPos);
            return worldPos.toArray(); // Convert Vector3 to an array [x, y, z]
        });

        keyPoints = [this.botBalloon.position.toArray(), ...keyPoints, this.botBalloon.position.toArray()];

        keyPoints = keyPoints.map((point, index, points) => {
            const currentPoint = new THREE.Vector3(...point);

            if ( index > 0) {
                // Calculate travel time for this segment
                const previousPoint = new THREE.Vector3(...points[index - 1]);
                const segmentDistance = previousPoint.distanceTo(currentPoint);
                const travelTime = segmentDistance / speedPerSecond; // Time = Distance / Speed
                totalTime += travelTime;
                timeArray.push(totalTime); // Accumulate time for this keyframe
            }
            
            if (index === 0 || index === points.length - 1) {
                rotations.push(new THREE.Quaternion().setFromAxisAngle(yAxis, this.botBalloon.rotation.y));
                return point; // Skip the first and last points (start and end positions have height 0 -> take off and landing)
            }
        
            // Calculate movement direction to the next point
            const nextPoint = new THREE.Vector3(...points[index + 1]);
            const direction = nextPoint.clone().sub(currentPoint).normalize(); // Direction towards the next point
        
            // Determine the layers based on the movement direction and wind direction
            const layers = [];
            for (const [key, windDirection] of Object.entries(this.wind)) {
                const similarity = direction.dot(windDirection.clone().normalize()); // Dot product for similarity
                if (similarity>0) { // if route direction and wind direction are not opposite
                    layers.push(parseInt(key));
                }
            }
        
            // Average direction height or 0
            const layer = layers.length > 0 ? layers.reduce((sum, l) => sum + l, 0) / layers.length : 0;
        
            // Set the y position based on the layer and layerHeight
            point[1] = layer * this.layerHeight;

            // Calculate the direction angle
            const angle = Math.atan2(direction.x, direction.z); // Calculate the angle in the YZ plane

            // Create the rotation quaternion based on the Y-axis
            const rotation = new THREE.Quaternion().setFromAxisAngle(yAxis, angle); // Rotate around the Y-axis
            rotations.push(rotation);
        
            return point;
        });
        
        const positionKF = new THREE.VectorKeyframeTrack('.position', timeArray,
            keyPoints.flat(),
            THREE.InterpolateSmooth
            //THREE.InterpolateLinear  
        )

        // Rotation animation
        const quaternionKF = new THREE.QuaternionKeyframeTrack(
            '.quaternion',
            timeArray,
            rotations.map(q => q.toArray()).flat(), // Flatten quaternions to array
            THREE.InterpolateDiscrete
        );

        this.handleBotLap = this.handleBotLap.bind(this)
        this.mixer = new THREE.AnimationMixer(this.botBalloon)
        const positionClip = new THREE.AnimationClip('positionAnimation', totalTime, [positionKF])
        const rotationClip = new THREE.AnimationClip('rotationAnimation', totalTime, [quaternionKF])
        this.positionAction = this.mixer.clipAction(positionClip)
        const rotationAction = this.mixer.clipAction(rotationClip)
        this.mixer.addEventListener('loop', this.handleBotLap);
        this.positionAction.play()
        rotationAction.play()
    }

    animateObjects(delta) {
        this.powerUps.forEach((powerUp) => {
            if (powerUp && powerUp.rotation) {
                powerUp.rotation.y += 0.01
            }
            powerUp.update(delta)
        });
        this.obstacles.forEach((obstacle) => {
            obstacle.update(delta)
        })
    }

    /**
     * @brief Calculates the layer based on the balloon's y position.
     */
    getPlayerLayer() {
        const layer = Math.floor(this.activeBalloon.position.y / this.layerHeight);
        this.layer = Math.max(0, Math.min(layer, 4)); // Make height between min and max height
    }

    /**
     * @brief Applies wind effect based on the current layer.
     */
    applyWindEffect() {
        let windEffect = this.wind[this.layer].clone().multiplyScalar(this.windSpeed+this.balloonSpeed);
        
        if (this.checkCrossLine()) { // Check if player crossed finish line 
            if (windEffect.z > 0) { // No crossing back the starting line
                    console.warn("NO CROSS BACK ALLOWED")

                    windEffect = new THREE.Vector3(0, -this.heightIncrement, 0)
            } else if (windEffect.z < 0) {
                if (!this.track.finishLine.active) {
                    this.lap+=1
                }
            }
            this.track.finishLine.active=true
        }
        else if (this.track.finishLine.active) {
            this.track.finishLine.active = false
        }

        this.activeBalloon.position.add(windEffect);
        
        this.mark.position.set(this.activeBalloon.position.x, 0.1, this.activeBalloon.position.z)
        if(this.activeBalloon.position.y == 0) {
            this.mark.visible = false
        } else {
            this.mark.visible = true
        }

        this.rotateBalloon()
    }

    checkCrossLine() {

        return this.activeBalloon.boundingBox.intersectsBox(this.track.boundingBox)

        /* return (this.activeBalloon.position.z+windEffect.z<startPointPosition.z+0.1 & this.activeBalloon.position.z+windEffect.z>startPointPosition.z-0.1) & 
            this.activeBalloon.position.x <=startPointPosition.x+this.track.width &
            this.activeBalloon.position.x >=startPointPosition.x-this.track.width; */
    }

    rotateBalloon() {
        switch (this.layer) {
            case 1:
                this.activeBalloon.rotation.y = Math.PI;
                break;
            case 2:
                this.activeBalloon.rotation.y = 0;
                break;
            case 3:
                this.activeBalloon.rotation.y = Math.PI/2;
                break;
            case 4:
                this.activeBalloon.rotation.y = 3*Math.PI/2;
                break;
            default:
                break;
        }
    }

    handleOffTrack() {
        const position = this.activeBalloon.position;
        const points = this.track.flightpath.geometry.attributes.position.array;
        const trackWidth = this.track.width;
    
        let minDistance = Infinity;
        let closestPoint = position;
    
        // Iterate through the flightpath line segments
        for (let i = 0; i < points.length - 3; i += 3) {
            // Get the two points defining the current segment of the flightpath
            const p1 = new THREE.Vector3(points[i], points[i + 1], points[i + 2]);
            const p2 = new THREE.Vector3(points[i + 3], points[i + 4], points[i + 5]);
    
            // Calculate the closest point on the segment to the balloon
            const closestSegmentPoint = this.closestPointOnSegment(p1, p2, position);
    
            // Calculate the distance from the balloon to the closest point
            const distance = position.distanceTo(closestSegmentPoint);
    
            // Track the minimum distance
            if (distance < minDistance) {
                minDistance = distance;
                closestPoint = closestSegmentPoint
            }
        }
    
        // Check if the balloon is outside the track's width -> move to center and delay if true
        if (minDistance > trackWidth / 2) {
            this.delayOffTrack(closestPoint)
        }
    }
    
    /**
     * @brief  Utility function to find the closest point on a line segment to a point.
     * @param {THREE.Vector3} p1 - Segment first point.
     * @param {THREE.Vector3} p2 - Segment second point.
     * @param {THREE.Vector3} point - Balloon position.
     */
    closestPointOnSegment(p1, p2, point) {
        const lineDir = new THREE.Vector3().subVectors(p2, p1); // Direction of the segment
        const lineLength = lineDir.length(); // Segment length
        lineDir.normalize();
    
        // Project the point onto the segment line
        const projection = new THREE.Vector3().subVectors(point, p1).dot(lineDir);
    
        // Keep the projection within the segment
        const clampedProjection = Math.max(0, Math.min(lineLength, projection));
    
        // Get the closest point on the line segment -> p1 + lineDir*clampedProjection
        const closestPoint = new THREE.Vector3().addScaledVector(lineDir, clampedProjection).add(p1);
        return closestPoint;
    }

    delayOffTrack(closestPoint) {    
        // Move the balloon to the center of the track
        this.activeBalloon.position.set(closestPoint.x, this.activeBalloon.position.y, closestPoint.z);

        // Disable movement temporarily
        this.balloonCanMove = false;

        // Delay for this.offTrackDelay seconds before re-enabling movement
        setTimeout(() => {
            this.balloonCanMove = true;
        }, this.offTrackDelay * 1000);
    }

    checkBalloonCollision() {
        if (!this.activeBalloon.boundingBox || !this.botBalloon.boundingBox) {
            throw new Error(`Invalid bounding box value: PLAYER:${this.activeBalloon.boundingBox}  |  BOT:${this.botBalloon.boundingBox}.`)
        }
        
        // Update the bounding boxes
        this.activeBalloon.boundingBox.setFromObject(this.activeBalloon);
        this.botBalloon.boundingBox.setFromObject(this.botBalloon);
    
        // Check for collision between the player and the bot
        if (this.activeBalloon.boundingBox.intersectsBox(this.botBalloon.boundingBox)) {
            console.log("COLLISION!!", this.activeBalloon.boundingBox, this.botBalloon.boundingBox)

            // Push Back balloon after collision
            this.collisionPushBack(this.botBalloon)

            // Disable movement temporarily
            this.balloonCanMove = false;

            // Delay for this.collisionDelay seconds before re-enabling movement
            setTimeout(() => {
                this.balloonCanMove = true;
            }, this.collisionDelay * 1000);
        }
    }

    checkObstacleCollisions() {
        if (!this.activeBalloon.boundingBox) {
            throw new Error(`Invalid player balloon bounding box value: ${this.activeBalloon.boundingBox}.`)
        }
    
        // Update the player's bounding box
        this.activeBalloon.boundingBox.setFromObject(this.activeBalloon);
    
        // Loop through obstacles and check for collisions
        this.obstacles.forEach((obstacle) => {
            if (!obstacle.boundingBox) {
                throw new Error(`Invalid obstacle bounding box value: ${obstacle.boundingBox}.`)
            }

            // Update the obstacle bounding box
            obstacle.boundingBox.setFromObject(obstacle);
    
            // Check for collision
            if (this.activeBalloon.boundingBox.intersectsBox(obstacle.boundingBox)) {
                console.log(`Collision with obstacle:`, obstacle.boundingBox);

                // Push Back balloon after collision
                this.collisionPushBack(obstacle)

                // Disable movement temporarily
                this.balloonCanMove = false;

                // Delay for this.collisionDelay seconds before re-enabling movement
                setTimeout(() => {
                    this.balloonCanMove = true;
                }, this.collisionDelay * 1000);
            }
        });
    }

    collisionPushBack(obstacle) {
        // Get pushback direction (from obstacle to player balloon)
        const pushDirection = new THREE.Vector3()
        .subVectors(this.activeBalloon.position, obstacle.position)
        .normalize();

        pushDirection.y=0

        // Get the pushback distance based on the obstacle's bounding box
        const obstacleWidth = obstacle.boundingBox.max.x - obstacle.boundingBox.min.x;
        const pushDistance = obstacleWidth/2; // pushDistance = half of obstacle's width -> to move the balloon around the obstacle

        // Get the new position for the balloon
        const newPosition = this.activeBalloon.position.clone().addScaledVector(pushDirection, pushDistance);

        // Push back the balloon -> smooth animation
        const duration = 0.5; // Duration of the movement in seconds
        const startPosition = this.activeBalloon.position.clone();
        const startTime = performance.now();

        const animate = () => {
            const elapsed = (performance.now() - startTime) / 1000;
            
            // Interpolate position
            const t = Math.min(elapsed / duration, 1); // Interpolation factor (0 to 1)
            this.activeBalloon.position.lerpVectors(startPosition, newPosition, t);

            // Recall animation while not finished
            if (t < 1) {
                requestAnimationFrame(animate);
            }
        };

        animate();
    }

    checkPowerUpCollisions() {
        if (!this.activeBalloon.boundingBox) {
            throw new Error(`Invalid player balloon bounding box value: ${this.activeBalloon.boundingBox}.`)
        }
    
        // Update the player's bounding box
        this.activeBalloon.boundingBox.setFromObject(this.activeBalloon);
    
        // Loop through power-ups and check for collisions
        this.powerUps.forEach((powerUp) => {
            if (!powerUp.boundingBox) {
                throw new Error(`${powerUp} - Invalid power-up bounding box value: ${powerUp.boundingBox}.`)
            }
            // Update the obstacle bounding box
            powerUp.boundingBox.setFromObject(powerUp);
            
            // Check for collision
            const isCollision = this.activeBalloon.boundingBox.intersectsBox(powerUp.boundingBox)
            if (powerUp.active) {
                if (!isCollision) {
                    powerUp.active = false // Deactivate powerUp -> not colliding anymore
                }
            }
            else {
                if (isCollision) {
                    console.log(`Collision with power-up:`, powerUp);

                    powerUp.active = true // Activate powerUp after first collision

                    this.addPowerUpToDisplay(powerUp);

                    if (powerUp.type == "delay") { // Reset delays to 0 for this.powerUpTime seconds                
                        this.offTrackDelay = 0;
                        this.collisionDelay = 0.5; // To give time for push_back
                
                        setTimeout(() => {
                            this.offTrackDelay = 3;
                            this.collisionDelay = 2;
                            this.removePowerUpFromDisplay(powerUp)
                        }, this.delayTime * 1000);
                    } 
                    else if (powerUp.type == "speed") { // Increment speed for this.powerUpTime seconds
                        this.balloonSpeed += this.speedIncrement;
                
                        setTimeout(() => {
                            this.balloonSpeed -= this.speedIncrement;
                            this.removePowerUpFromDisplay(powerUp)
                        }, this.speedTime * 1000);
                    } 
                    else if (powerUp.type == "untouchable") { // Make the balloon untouchable for this.powerUpTime seconds
                        this.isUntouchable = true;
                
                        setTimeout(() => {
                            this.isUntouchable = false;
                            this.removePowerUpFromDisplay(powerUp)
                        }, this.untouchableTime * 1000);
                    } 
                    else if (powerUp.type == "freeze") { // Freeze the animation mixer for this.powerUpTime seconds
                        this.mixer.timeScale = 0;
                        this.isFrozen = true;
                
                        setTimeout(() => {
                            this.mixer.timeScale = 1;
                            this.isFrozen = false;
                            this.removePowerUpFromDisplay(powerUp)
                        }, this.freezeTime*1000);
                    }
                }
            }
        });
    }  
    
    gameLoop() {
        if (!this.isRunning || !this.activeBalloon || !(this.state=="play")) return;

        const delta = this.clock.getDelta()
        if (this.outdoor) {
            this.outdoor.update(delta);
        }

        let lap = this.lap
        let layer = this.layer

        this.getPlayerLayer();
        if(this.lap<this.numOfLaps) {
            if (this.balloonCanMove) {
                // Update player layer
                this.applyWindEffect();
    
                this.handleOffTrack()
    
                if (!this.isUntouchable) {
                    this.checkBalloonCollision()
    
                    this.checkObstacleCollisions()
                }
    
                this.checkPowerUpCollisions()
            }
        }
        else {
            this.activeBalloon.position.y = 0
        }

        if (this.botLap != this.numOfLaps) {
            if(this.mixer) {
                // Handle Pauses
                if (!this.isFrozen) {
                    if(this.mixer.timeScale == 0) {
                        this.mixer.timeScale = 1
                    } else {
                        this.mixer.update(delta)
                    }
                }
            }
        }

        this.animateObjects(delta)

        if (this.botLap == this.numOfLaps) {
            if (this.botTime == null) {
                const currentTime = Date.now();
                this.botTime = (currentTime - this.gameStartTime - this.pauseTime) / 1000; // Time in second
            }
        }

        if (this.lap<this.numOfLaps & this.timerElement!=null & this.timerElement!=undefined) {
            this.updateTimerDisplay()
        }
        
        if (this.layer != layer & this.layerElement!=null & this.layerElement!=undefined) {
            this.updateLayerDisplay()
        }

        if (this.lap != lap & this.lapElement!=null & this.lapElement!=undefined) {
            this.updateLapDisplay()
        }

        if(this.lap == this.numOfLaps && this.botLap == this.numOfLaps) {
            this.state = "end"
            this.endGame()
        }
    }

    update() {
        this.gameLoop();
        if(this.state == "end") {
            if (this.elapsedTime <= this.botTime) {
                // add new fireworks every 5% of the calls
                if(Math.random()  < 0.05 ) {
                    this.fireworks.push(new MyFirework(this.app))
                    console.debug("firework added")
                }
            }
        }
        // for each fireworks 
        for( let i = 0; i < this.fireworks.length; i++ ) {
            // is firework finished?
            if (this.fireworks[i].done) {
                // remove firework 
                this.fireworks.splice(i,1) 
                console.debug("firework removed")
                continue 
            }
            // otherwise upsdate  firework
            this.fireworks[i].update()
        }
    }
}

export { MyGame };
