/**
 * @file MyReader.js
 * @class MyReader
 * @desc Representation of a Reader object.
 */

import * as THREE from 'three';
import { MyPowerUp } from './MyPowerUp.js';

/**
 * @class
 * @classdesc Interprets the game information and instantiate objects from the game classes.
 */

class MyReader {

     /**
     * Constructs the Reader object.
     * @constructor
     * @param {MyApp} app - The main application object.
     */ 
    constructor(app, track, balloons, routes, obstacles, powerUps) {
        this.app = app
        this.track = track
        this.balloons = balloons
        this.routes = routes
        this.obstacles = obstacles
        this.powerUps = powerUps
        this.first = true

        this.init()
    }

    init() {
        this.validate()

        this.setPositions()
    }

    validate() {
        if (this.track == undefined || this.track == null || this.track.type != "Object3D") {
            throw new Error(`Track value is incorrect: ${this.track}.`)
        }
        if (this.balloons == undefined || this.balloons == []) {
            throw new Error(`Balloons value is incorrect: ${this.balloons}.`)
        }
        if (this.routes == undefined || this.routes == []) {
            throw new Error(`Route value is incorrect: ${this.routes}.`)
        }
        if (this.obstacles == undefined || this.obstacles == []) {
            throw new Error(`Obstacles value is incorrect: ${this.obstacles}.`)
        }
        if (this.powerUps == undefined || this.powerUps == []) {
            throw new Error(`Power-Ups value is incorrect: ${this.powerUps}.`)
        }
    }

    setPositions() {
        // Balloon position
        let standPosition = 0
        for(let balloon in this.balloons) {
            this.balloons[balloon].position.set(100, 0, standPosition)
            this.balloons[balloon].rotation.y= -Math.PI/2
            this.balloons[balloon].rotation.x= 0
            this.balloons[balloon].rotation.z= 0
            standPosition+=8
            this.balloons.length+=1

            // Make sure its not in the scene
            this.app.scene.remove(this.balloons[balloon])
        }

        let tempPowerUps = []
        for(let powerUp in this.powerUps) {
            const height = this.powerUps[powerUp].boundingBox.max.y - this.powerUps[powerUp].boundingBox.min.y
            let randomPosition = this.getRandomPosition();
            randomPosition.y = height + Math.random() * (8 - height);
            this.powerUps[powerUp].position.copy(randomPosition);

            // Make sure its not in the scene
            this.app.scene.remove(this.powerUps[powerUp])

            if (this.first) {
                // Generate a random number of copies (0 to 4)
                const numberOfCopies = Math.floor(Math.random() * 5);
                
                // Create copies and store them in the temporary array
                for (let i = 0; i < numberOfCopies; i++) {
                    const powerUpCopy = new MyPowerUp(this.app, this.powerUps[powerUp].type, this.powerUps[powerUp].object.clone(), i+1)
                    
                    // Generate a random position for the copy
                    randomPosition = this.getRandomPosition();
                    randomPosition.y = height + Math.random() * (8 - height);
                    powerUpCopy.position.copy(randomPosition);

                    // Add the copy to the temporary array
                    tempPowerUps.push(powerUpCopy);

                    // Make sure its not in the scene
                    this.app.scene.remove(powerUpCopy)
                }
            }
            
        }
        this.powerUps.push(...tempPowerUps)

        for(let obstacle in this.obstacles) {
            const height = this.obstacles[obstacle].boundingBox.max.y - this.obstacles[obstacle].boundingBox.min.y
            let randomPosition = this.getRandomPosition();
            randomPosition.y = this.obstacles[obstacle].position.y
            this.obstacles[obstacle].position.copy(randomPosition);

            // Make sure its not in the scene
            this.app.scene.remove(this.obstacles[obstacle])
        }

        // Make sure its not in the scene
        this.app.scene.remove(this.track)

        for(let route in this.routes) {
            // Make sure its not in the scene
            this.app.scene.remove(this.routes[route])
        }
        
        this.first = false
    }

    getRandomPosition() {
        const points = this.track.flightpath.geometry.attributes.position.array; // Get the array of points in the flightpath
        const max = (points.length / 3 - 1) - 50
        const min = 50
        const randomIndex = Math.floor(Math.random() * (max - min + 1)) + min; // Random index within the points array (exclude beginning and end)
    
        // Get a random segment of the flightpath
        const p1 = new THREE.Vector3(points[randomIndex * 3], points[randomIndex * 3 + 1], points[randomIndex * 3 + 2]);
        const p2 = new THREE.Vector3(points[(randomIndex + 1) * 3], points[(randomIndex + 1) * 3 + 1], points[(randomIndex + 1) * 3 + 2]);
    
        // Interpolate along the segment
        const t = Math.random(); // Random interpolation factor between 0 and 1
        const centerPoint = new THREE.Vector3().lerpVectors(p1, p2, t);
    
        // Add random offset within track width
        const segmentDirection = new THREE.Vector3().subVectors(p2, p1).normalize();
        const normal = new THREE.Vector3(-segmentDirection.z, 0, segmentDirection.x).normalize();
        const offset = (Math.random() - 0.5) * this.track.width; // Random value between -width/2 and +width/2
        const randomPosition = centerPoint.clone().add(normal.multiplyScalar(offset));
    
        return randomPosition;
    }
} 
export { MyReader };