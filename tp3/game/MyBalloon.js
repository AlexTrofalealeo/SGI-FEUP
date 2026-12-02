/**
 * @file MyBalloon.js
 * @class MyBalloon
 * @desc Representation of a Balloon object.
 */

import * as THREE from 'three';

/**
 * @class
 * @classdesc Creates a Balloon object.
 */

class MyBalloon extends THREE.Object3D {

     /**
     * Constructs the Balloon object.
     * @constructor
     * @param {MyApp} app - The main application object.
     */ 
    constructor(app, object, route) {
        super()
        this.app = app
        this.object = object
        this.route = route

        this.name = this.object.name
        this.add(this.object)

        this.target = new THREE.Object3D()
        this.target.position.set(this.object.position.x, this.object.position.y+5.1, this.object.position.z+10)
        this.add(this.target)

        this.third_person = new THREE.Object3D()
        this.third_person.position.set(this.object.position.x, this.object.position.y+25, this.object.position.z-15)
        this.add(this.third_person)

        this.boundingBox = new THREE.Box3().setFromObject(this);
        this.boxHelper = new THREE.BoxHelper(this, 0x00ff00);
        //this.add(this.boxHelper);
    }
} 
export { MyBalloon };