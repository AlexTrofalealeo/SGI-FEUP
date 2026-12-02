/**
 * @file MyRoute.js
 * @class MyRoute
 * @desc Representation of a Route object.
 */

import * as THREE from 'three';

/**
 * @class
 * @classdesc Creates a Route object.
 */

class MyRoute extends THREE.Object3D {

     /**
     * Constructs the Route object.
     * @constructor
     * @param {MyApp} app - The main application object.
     * @param {MySceneData.Object} node - The Route's node.
     */ 
    constructor(app, node) {
        super()
        this.name = node.id
        this.app = app
        this.controlpoints = node.controlpoints

        this.init()
    }

    init() {
        this.route = this.buildCurve(this.controlpoints)
        this.route.position.set(0, 1.5, 0)
        this.add(this.route)

        this.keyPoints = this.controlpoints.map((point) => {
            const controlPoint = new THREE.Object3D();
            controlPoint.position.set(point[0], point[1], point[2]);
            this.add(controlPoint); // Add control points as children of MyRoute
            return controlPoint;
        });
    }

    buildCurve(controlPoints) {
        // Create the centerline curve
        const centerCurve = new THREE.CatmullRomCurve3(
            controlPoints.map((p) => new THREE.Vector3(...p)),
            true // Closed curve
        );

        // Display centerline (JUST A HELPER TO REMOVED IN THE FUTURE)
        let route = new THREE.Line( 
            new THREE.BufferGeometry().setFromPoints( centerCurve.getPoints( controlPoints.length ) ), 
            new THREE.LineBasicMaterial( { color: 0x005588, transparent: true, opacity: 0.4 } ) 
        )

        return route
    }
} 
export { MyRoute };