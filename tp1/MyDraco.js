/**
 * @file MyDraco.js
 * @class MyDraco
 * @desc Representation of a 3D Draco object with various parts and materials.
 */

import * as THREE from 'three';
import { MyNurbsBuilder } from './MyNurbsBuilder.js';

/**
 * @class
 * @classdesc Creates a 3D Draco object with a head, body, limbs, horns, and shirt.
 */

class MyDraco  {

     /**
     * Constructs the Draco object.
     * @constructor
     * @param {MyApp} app - The main application object.
     * @param {THREE.Vector3} position - The Draco's position in the scene.
     * @param {Boolean} isDraco - Type verifier to set Draco properties.
     */ 
    constructor(app, position, isDraco=true) {
        this.app = app
        this.position = position
        this.isDraco = isDraco

        this.builder = new MyNurbsBuilder()

        this.samplesU = 24
        this.samplesV = 24

        this.init()
    }

     /**
     * Initializes Draco materials based on its type.
     * @method
     */
    initMaterials() {
        if (this.isDraco) {
            this.dracoMaterial = new THREE.MeshPhongMaterial({ color: "#123499", 
                specular: "#000000", emissive: "#000000", shininess: 10 });
        }
        else {
            this.dracoMaterial = new THREE.MeshPhongMaterial({ color: "#aa6caa", 
                specular: "#000000", emissive: "#000000", shininess: 10 });
        }

        this.dracoWhiteMaterial = new THREE.MeshPhongMaterial({ color: "#ffffff", 
            specular: "#000000", emissive: "#000000", shininess: 90 });

        this.dracoBlackMaterial = new THREE.MeshPhongMaterial({ color: "#000000", 
            specular: "#000000", emissive: "#000000", shininess: 90 });

        this.dracoEyeMaterial = new THREE.MeshPhongMaterial({ color: "#1b7593", 
            specular: "#000000", emissive: "#000000", shininess: 500, transparent: true, opacity: 0.5 });

        this.dracoMouthMaterial = new THREE.MeshPhongMaterial({ color: "#000000", 
            specular: "#000000", emissive: "#000000", shininess: 0, side: THREE.BackSide });

        this.dracoShortsMaterial = new THREE.MeshPhongMaterial({ color: "#00072d", 
                specular: "#000000", emissive: "#000000", shininess: 10 });
    
        this.shirtFrontTexture = new THREE.TextureLoader().load( 'textures/shirtFront.png' );
        this.shirtFrontTexture.wrapS = this.shirtFrontTexture.wrapT = THREE.RepeatWrapping;
        this.shirtFrontTexture.offset = new THREE.Vector2(0,0);
        this.shirtFrontMaterial = new THREE.MeshPhongMaterial({ color: "#aaaadd", 
            specular: "#000000", emissive: "#000000", shininess: 0, side: THREE.DoubleSide, map: this.shirtFrontTexture });

        this.shirtBackTexture = new THREE.TextureLoader().load( 'textures/shirtBack.png' );
        this.shirtBackTexture.wrapS = this.shirtBackTexture.wrapT = THREE.RepeatWrapping;
        this.shirtBackTexture.offset = new THREE.Vector2(0,0);
        this.shirtBackMaterial = new THREE.MeshPhongMaterial({ color: "#aaaadd", 
            specular: "#000000", emissive: "#000000", shininess: 0, side: THREE.DoubleSide, map: this.shirtBackTexture });
    }

    /**
     * Initializes and builds the Draco object.
     * @method
     */
    init() {
        this.initMaterials()

        this.build()
    }

    /**
     * Builds the main parts of the Draco.
     * @method
     */
    build() {
        this.buildHead()

        this.buildBody()
    }

     /**
     * Builds the Draco's head, including horns, eyes, and mouth.
     * @method
     */
    buildHead() {
        const radius = 0.5;

        let draco = new THREE.SphereGeometry(radius,32,32, 7*Math.PI/10,23*Math.PI/12);
        let dracoMesh = new THREE.Mesh(draco, this.dracoMaterial);
        dracoMesh.position.set(this.position.x, this.position.y, this.position.z);
        dracoMesh.rotation.z = -Math.PI/2;
        dracoMesh.receiveShadow = true;
        dracoMesh.castShadow = true;
        this.app.scene.add(dracoMesh);

        let neck = new THREE.CylinderGeometry(0.14,0.14, 0.4, 32, 32, true);
        let neckMesh = new THREE.Mesh(neck, this.dracoMaterial);
        neckMesh.position.set(this.position.x, this.position.y-radius-0.17, this.position.z);
        neckMesh.scale.set(1,1,1.1)
        neckMesh.receiveShadow = true;
        neckMesh.castShadow = true;
        this.app.scene.add(neckMesh);

        this.buildHorns();

        this.buildEyes();

        this.buildMouth(radius);
    }

    /**
     * Builds the Draco's body, including shirt, arms, shorts, legs, and shoes.
     * @method
     */
    buildBody() {
        this.buildShirt()

        this.buildArms()

        this.buildShorts()

        this.buildLegs()

        this.buildShoes()
    }

    /**
     * Builds the Draco's mouth with different layers and tongue.
     * @method
     * @param {number} radius - Radius for the mouth geometry.
     */
    buildMouth(radius) {
        let mouth = new THREE.SphereGeometry(radius-0.01);
        let mouthMesh = new THREE.Mesh(mouth, this.dracoMouthMaterial);
        mouthMesh.position.set(this.position.x, this.position.y, this.position.z);
        this.app.scene.add(mouthMesh);

        let mouth2 = new THREE.CircleGeometry(radius-0.01);
        let mouth2Mesh = new THREE.Mesh(mouth2, this.dracoBlackMaterial);
        mouth2Mesh.position.set(this.position.x, this.position.y, this.position.z);
        this.app.scene.add(mouth2Mesh);

        let tongue = new THREE.CircleGeometry(0.1);
        let tongueMesh = new THREE.Mesh(tongue, new THREE.MeshPhongMaterial({ color: "#ff0000"}));
        tongueMesh.position.set(this.position.x, this.position.y-0.3, this.position.z+0.15);
        tongueMesh.rotation.x = -Math.PI/2;
        tongueMesh.scale.set(1,2);
        this.app.scene.add(tongueMesh);

        this.buildTeeth();
    }

    /**
     * Builds Draco's horns around the head.
     * @method
     */
    buildHorns() {
        // Middle right horn
        let horn1 = new THREE.ConeGeometry(0.15, 0.4);
        let horn1Mesh = new THREE.Mesh(horn1, this.dracoMaterial);
        horn1Mesh.position.set(this.position.x+0.1, this.position.y+0.5, -0.3+this.position.z);
        horn1Mesh.rotation.x = -Math.PI/6;
        horn1Mesh.rotation.z = -Math.PI/10;
        horn1Mesh.receiveShadow = true;
        horn1Mesh.castShadow = true;
        this.app.scene.add(horn1Mesh);
        
        // Middle left horn
        let horn2 = new THREE.ConeGeometry(0.15, 0.4);
        let horn2Mesh = new THREE.Mesh(horn2, this.dracoMaterial);
        horn2Mesh.position.set(this.position.x-0.1, this.position.y+0.5, -0.3+this.position.z);
        horn2Mesh.rotation.x = -Math.PI/6;
        horn2Mesh.rotation.z = Math.PI/12;
        horn2Mesh.receiveShadow = true;
        horn2Mesh.castShadow = true;
        this.app.scene.add(horn2Mesh);

        // Left horn
        let horn3 = new THREE.ConeGeometry(0.2, 0.6);
        let horn3Mesh = new THREE.Mesh(horn3, this.dracoMaterial);
        horn3Mesh.position.set(this.position.x-0.4, this.position.y+0.5, -0.3+this.position.z);
        horn3Mesh.rotation.x = -Math.PI/6;
        horn3Mesh.rotation.z = Math.PI/6;
        horn3Mesh.receiveShadow = true;
        horn3Mesh.castShadow = true;
        this.app.scene.add(horn3Mesh);

        // Right horn
        let horn4 = new THREE.ConeGeometry(0.2, 0.6);
        let horn4Mesh = new THREE.Mesh(horn4, this.dracoMaterial);
        horn4Mesh.position.set(this.position.x+0.4, this.position.y+0.5, -0.3+this.position.z);
        horn4Mesh.rotation.x = -Math.PI/6;
        horn4Mesh.rotation.z = -Math.PI/6;
        horn4Mesh.receiveShadow = true;
        horn4Mesh.castShadow = true;
        this.app.scene.add(horn4Mesh);

        // Bottom right horn
        let horn5 = new THREE.ConeGeometry(0.15, 0.4);
        let horn5Mesh = new THREE.Mesh(horn5, this.dracoMaterial);
        horn5Mesh.position.set(this.position.x+0.4, this.position.y+0.1, -0.4+this.position.z);
        horn5Mesh.rotation.x = -Math.PI/3;
        horn5Mesh.rotation.z = -Math.PI/4;
        horn5Mesh.receiveShadow = true;
        horn5Mesh.castShadow = true;
        this.app.scene.add(horn5Mesh);
        
        // Bottom left horn
        let horn6 = new THREE.ConeGeometry(0.15, 0.4);
        let horn6Mesh = new THREE.Mesh(horn6, this.dracoMaterial);
        horn6Mesh.position.set(this.position.x-0.4, this.position.y+0.1, -0.4+this.position.z);
        horn6Mesh.rotation.x = -Math.PI/3;
        horn6Mesh.rotation.z = Math.PI/4;
        horn6Mesh.receiveShadow = true;
        horn6Mesh.castShadow = true;
        this.app.scene.add(horn6Mesh);
        
        let horn7 = new THREE.ConeGeometry(0.05, 0.1);
        let horn7Mesh = new THREE.Mesh(horn7, this.dracoWhiteMaterial);
        horn7Mesh.position.set(this.position.x+0, this.position.y+0.5, 0+this.position.z);
        horn7Mesh.rotation.x = -Math.PI/6;
        this.app.scene.add(horn7Mesh);

        let horn8 = new THREE.ConeGeometry(0.05, 0.1);
        let horn8Mesh = new THREE.Mesh(horn8, this.dracoWhiteMaterial);
        horn8Mesh.position.set(this.position.x+0, this.position.y+0.49, 0.1+this.position.z);
        horn8Mesh.rotation.x = -Math.PI/10;
        this.app.scene.add(horn8Mesh);

        let horn9 = new THREE.ConeGeometry(0.05, 0.1);
        let horn9Mesh = new THREE.Mesh(horn9, this.dracoWhiteMaterial);
        horn9Mesh.position.set(this.position.x+0, this.position.y+0.45, 0.2+this.position.z);
        horn9Mesh.rotation.x = -Math.PI/12;
        this.app.scene.add(horn9Mesh);
    }

     /**
     * Builds the Draco's eyes, including pupils and irises.
     * @method
     */
    buildEyes() {
        let eye1 = new THREE.SphereGeometry(0.2);
        let eye1Mesh = new THREE.Mesh(eye1, this.dracoWhiteMaterial);
        eye1Mesh.position.set(this.position.x+0.25, this.position.y+0.1, 0.43+this.position.z);
        eye1Mesh.scale.set(1,0.5, 0.1);
        eye1Mesh.rotation.z = Math.PI/10;
        eye1Mesh.rotation.y = Math.PI/6;
        this.app.scene.add(eye1Mesh);

        let eye2 = new THREE.SphereGeometry(0.2);
        let eye2Mesh = new THREE.Mesh(eye2, this.dracoWhiteMaterial);
        eye2Mesh.position.set(this.position.x-0.25, this.position.y+0.1, 0.43+this.position.z);
        eye2Mesh.scale.set(1,0.5, 0.1);
        eye2Mesh.rotation.z = -Math.PI/10;
        eye2Mesh.rotation.y = -Math.PI/6;
        this.app.scene.add(eye2Mesh);

        let eyeBall1 = new THREE.SphereGeometry(0.2);
        let eyeBall1Mesh = new THREE.Mesh(eyeBall1, this.dracoBlackMaterial);
        eyeBall1Mesh.position.set(this.position.x+0.25, this.position.y+0.1, 0.44+this.position.z);
        eyeBall1Mesh.scale.set(0.3,0.3, 0.1);
        eyeBall1Mesh.rotation.y = Math.PI/6;
        this.app.scene.add(eyeBall1Mesh);

        let eyeBall2 = new THREE.SphereGeometry(0.2);
        let eyeBall2Mesh = new THREE.Mesh(eyeBall2, this.dracoBlackMaterial);
        eyeBall2Mesh.position.set(this.position.x+-0.25, this.position.y+0.1, 0.44+this.position.z);
        eyeBall2Mesh.scale.set(0.3,0.3, 0.1);
        eyeBall2Mesh.rotation.y = -Math.PI/6;
        this.app.scene.add(eyeBall2Mesh);

        let iris1 = new THREE.SphereGeometry(0.2);
        let iris1Mesh = new THREE.Mesh(iris1, this.dracoEyeMaterial);
        iris1Mesh.position.set(this.position.x+0.25, this.position.y+0.1, 0.45+this.position.z);
        iris1Mesh.scale.set(0.5,0.5, 0.1);
        iris1Mesh.rotation.y = Math.PI/6;
        this.app.scene.add(iris1Mesh);

        let iris2 = new THREE.SphereGeometry(0.2);
        let iris2Mesh = new THREE.Mesh(iris2, this.dracoEyeMaterial);
        iris2Mesh.position.set(this.position.x+-0.25, this.position.y+0.1, 0.45+this.position.z);
        iris2Mesh.scale.set(0.5,0.5, 0.1);
        iris2Mesh.rotation.y = -Math.PI/6;
        this.app.scene.add(iris2Mesh);

        let nostril1 = new THREE.SphereGeometry(0.1);
        let nostril1Mesh = new THREE.Mesh(nostril1, this.dracoBlackMaterial);
        nostril1Mesh.position.set(this.position.x+0.05, this.position.y-0.05, 0.49+this.position.z);
        nostril1Mesh.scale.set(0.4,0.1, 0.1);
        nostril1Mesh.rotation.z = Math.PI/10;
        this.app.scene.add(nostril1Mesh);

        let nostril2 = new THREE.SphereGeometry(0.1);
        let nostril2Mesh = new THREE.Mesh(nostril2, this.dracoBlackMaterial);
        nostril2Mesh.position.set(this.position.x-0.05, this.position.y-0.05, 0.49+this.position.z);
        nostril2Mesh.scale.set(0.4,0.1, 0.1);
        nostril2Mesh.rotation.z = -Math.PI/10;
        this.app.scene.add(nostril2Mesh);

    }

     /**
     * Builds Draco's teeth, positioning them in the mouth.
     * @method
     */
    buildTeeth() {
        let tooth1 = new THREE.CylinderGeometry(0.03,0.05, 0.1);
        let tooth1Mesh = new THREE.Mesh(tooth1, this.dracoWhiteMaterial);
        tooth1Mesh.position.set(this.position.x-0.25, this.position.y-0.23, 0.24+this.position.z);
        this.app.scene.add(tooth1Mesh);

        let tooth2 = new THREE.CylinderGeometry(0.03,0.05, 0.1);
        let tooth2Mesh = new THREE.Mesh(tooth2, this.dracoWhiteMaterial);
        tooth2Mesh.position.set(this.position.x+0.25, this.position.y-0.23, 0.24+this.position.z);
        this.app.scene.add(tooth2Mesh);

        let tooth3 = new THREE.CylinderGeometry(0.03, 0.04, 0.1);
        let tooth3Mesh = new THREE.Mesh(tooth3, this.dracoWhiteMaterial);
        tooth3Mesh.position.set(this.position.x-0.35, this.position.y-0.14, 0.2+this.position.z);
        tooth3Mesh.rotation.z = Math.PI;
        this.app.scene.add(tooth3Mesh);

        let tooth4 = new THREE.CylinderGeometry(0.03, 0.04, 0.1);
        let tooth4Mesh = new THREE.Mesh(tooth4, this.dracoWhiteMaterial);
        tooth4Mesh.position.set(this.position.x+0.35, this.position.y-0.14, 0.2+this.position.z);
        tooth4Mesh.rotation.z = Math.PI;
        this.app.scene.add(tooth4Mesh);
    }

    /**
     * Builds Draco's arms with nails on each hand.
     * @method
     */
    buildArms() {
        let leftArm = new THREE.SphereGeometry(0.2);
        let leftArmMesh = new THREE.Mesh(leftArm, this.dracoMaterial);
        leftArmMesh.position.set(this.position.x-0.8, this.position.y-1.3, this.position.z+0.4);
        leftArmMesh.scale.set(1,3,1);
        leftArmMesh.rotation.x = -Math.PI/3;
        leftArmMesh.receiveShadow = true;
        leftArmMesh.castShadow = true;
        this.app.scene.add(leftArmMesh);

        let rightArm = new THREE.SphereGeometry(0.2);
        let rightArmMesh = new THREE.Mesh(rightArm, this.dracoMaterial);
        rightArmMesh.position.set(this.position.x+0.8, this.position.y-1.3, this.position.z+0.4);
        rightArmMesh.scale.set(1,3,1);
        rightArmMesh.rotation.x = -Math.PI/3;
        rightArmMesh.receiveShadow = true;
        rightArmMesh.castShadow = true;
        this.app.scene.add(rightArmMesh);

        let leftNail1 = new THREE.SphereGeometry(0.05);
        let leftNail1Mesh = new THREE.Mesh(leftNail1, this.dracoWhiteMaterial);
        leftNail1Mesh.position.set(this.position.x-0.8, this.position.y-1.5, this.position.z+0.9);
        leftNail1Mesh.scale.set(1,1.5,1);
        leftNail1Mesh.rotation.x = -Math.PI/3;
        this.app.scene.add(leftNail1Mesh);

        let leftNail2 = new THREE.SphereGeometry(0.05);
        let leftNail2Mesh = new THREE.Mesh(leftNail2, this.dracoWhiteMaterial);
        leftNail2Mesh.position.set(this.position.x-0.9, this.position.y-1.55, this.position.z+0.85);
        leftNail2Mesh.scale.set(1,1.5,1);
        leftNail2Mesh.rotation.x = -Math.PI/3;
        this.app.scene.add(leftNail2Mesh);

        let leftNail3 = new THREE.SphereGeometry(0.05);
        let leftNail3Mesh = new THREE.Mesh(leftNail3, this.dracoWhiteMaterial);
        leftNail3Mesh.position.set(this.position.x-0.8, this.position.y-1.65, this.position.z+0.8);
        leftNail3Mesh.scale.set(1,1.5,1);
        leftNail3Mesh.rotation.x = -Math.PI/3;
        this.app.scene.add(leftNail3Mesh);

        let rightNail1 = new THREE.SphereGeometry(0.05);
        let rightNail1Mesh = new THREE.Mesh(rightNail1, this.dracoWhiteMaterial);
        rightNail1Mesh.position.set(this.position.x+0.8, this.position.y-1.5, this.position.z+0.9);
        rightNail1Mesh.scale.set(1,1.5,1);
        rightNail1Mesh.rotation.x = -Math.PI/3;
        this.app.scene.add(rightNail1Mesh);

        let rightNail2 = new THREE.SphereGeometry(0.05);
        let rightNail2Mesh = new THREE.Mesh(rightNail2, this.dracoWhiteMaterial);
        rightNail2Mesh.position.set(this.position.x+0.9, this.position.y-1.55, this.position.z+0.85);
        rightNail2Mesh.scale.set(1,1.5,1);
        rightNail2Mesh.rotation.x = -Math.PI/3;
        this.app.scene.add(rightNail2Mesh);

        let rightNail3 = new THREE.SphereGeometry(0.05);
        let rightNail3Mesh = new THREE.Mesh(rightNail3, this.dracoWhiteMaterial);
        rightNail3Mesh.position.set(this.position.x+0.8, this.position.y-1.65, this.position.z+0.8);
        rightNail3Mesh.scale.set(1,1.5,1);
        rightNail3Mesh.rotation.x = -Math.PI/3;
        this.app.scene.add(rightNail3Mesh);
    }


    /**
     * Builds Draco's shorts.
     * @method
     */
    buildShorts() {
        let shorts1 = new THREE.CylinderGeometry(0.35, 0.35, 1.5);
        let shorts1Mesh = new THREE.Mesh(shorts1, this.dracoShortsMaterial);
        shorts1Mesh.position.set(this.position.x-0.3, this.position.y-2.7, this.position.z+0.45);
        shorts1Mesh.rotation.x = -Math.PI/2;
        shorts1Mesh.rotation.z = -Math.PI/15;
        shorts1Mesh.receiveShadow = true;
        shorts1Mesh.castShadow = true;
        this.app.scene.add(shorts1Mesh);

        let shorts2 = new THREE.CylinderGeometry(0.35, 0.35, 1.5);
        let shorts2Mesh = new THREE.Mesh(shorts2, this.dracoShortsMaterial);
        shorts2Mesh.position.set(this.position.x+0.3, this.position.y-2.7, this.position.z+0.45);
        shorts2Mesh.rotation.x = -Math.PI/2;
        shorts2Mesh.rotation.z = Math.PI/15;
        shorts2Mesh.receiveShadow = true;
        shorts2Mesh.castShadow = true;
        this.app.scene.add(shorts2Mesh);
    }

     /**
     * Builds Draco's legs.
     * @method
     */
    buildLegs() {
        let leftLeg = new THREE.SphereGeometry(0.25);
        let leftLegMesh = new THREE.Mesh(leftLeg, this.dracoMaterial);
        leftLegMesh.position.set(this.position.x-0.5, this.position.y-3.7, this.position.z+1.2);
        leftLegMesh.scale.set(1,4.5,1);
        leftLegMesh.receiveShadow = true;
        leftLegMesh.castShadow = true;
        this.app.scene.add(leftLegMesh);
        
        let rightLeg = new THREE.SphereGeometry(0.25);
        let rightLegMesh = new THREE.Mesh(rightLeg, this.dracoMaterial);
        rightLegMesh.position.set(this.position.x+0.5, this.position.y-3.7, this.position.z+1.2);
        rightLegMesh.scale.set(1,4.5,1);
        rightLegMesh.receiveShadow = true;
        rightLegMesh.castShadow = true;
        this.app.scene.add(rightLegMesh);
    }

     /**
     * Builds Draco's shoes.
     * @method
     */
    buildShoes() {
        let leftShoe = new THREE.SphereGeometry(0.5,32,32,Math.PI/2,Math.PI);
        let leftShoeMesh = new THREE.Mesh(leftShoe, this.dracoWhiteMaterial);
        leftShoeMesh.position.set(this.position.x-0.5, 0, this.position.z+1.4);
        leftShoeMesh.scale.set(1,0.5,1);
        leftShoeMesh.rotation.z = Math.PI/2;
        leftShoeMesh.receiveShadow = true;
        leftShoeMesh.castShadow = true;
        this.app.scene.add(leftShoeMesh);
        
        let rightShoe = new THREE.SphereGeometry(0.5,32,32,Math.PI/2,Math.PI);
        let rightShoeMesh = new THREE.Mesh(rightShoe, this.dracoWhiteMaterial);
        rightShoeMesh.position.set(this.position.x+0.5, 0, this.position.z+1.4);
        rightShoeMesh.scale.set(1,0.5,1);
        rightShoeMesh.rotation.z = Math.PI/2;
        rightShoeMesh.receiveShadow = true;
        rightShoeMesh.castShadow = true;
        this.app.scene.add(rightShoeMesh);
    }

     /**
     * Builds Draco's shirt using NURBS surfaces for front and back.
     * @method
     */
    buildShirt() {
        let orderU = 3; 
        let orderV = 4;
        
        let controlPoints1 = [
            // U = 0
            [ // V = ​​0..3
                [-0.7, 0, 0, 1.0],
                [-0.7, 3, 0, 1.0],
                [-0.5, 0, 0, 1.0],
                [-2.5, 1.8, 0, 1.0],
                [-0.2, 2, 0, 1.0]
            ],
            // U = 1
            [ // V = ​​0..3
                [-0.2, 0, 0.5, 1.0],
                [-0.2, 1, 0.5, 1.0],
                [-0.2, 1.5, 0.5, 1.0],
                [-0.5, 1.5, 0.5, 1.0],
                [-0.1, 1.8, 0.2, 1.0]
            ],
            // U = 2
            [ // V = ​​0..3
                [0.2, 0, 0.5, 1.0],
                [0.2, 1, 0.5, 1.0],
                [0.2, 1.5, 0.5, 1.0],
                [0.5, 1.5, 0.5, 1.0],
                [0.1, 1.8, 0.2, 1.0]
            ],
            // U = 3
            [ // V = ​​0..3
                [0.7, 0, 0, 1.0],
                [0.7, 3, 0, 1.0],
                [0.5, 0, 0, 1.0],
                [2.5, 1.8, 0, 1.0],
                [0.2, 2, 0, 1.0]
            ]
        ];

        let controlPoints2 = [
            // U = 0
            [ // V = ​​0..3
                [0.7, 0, 0, 1.0],
                [0.7, 3, 0, 1.0],
                [0.5, 0, 0, 1.0],
                [2.5, 1.8, 0, 1.0],
                [0.2, 2, 0, 1.0]
            ],
            // U = 1
            [ // V = ​​0..3
                [0.2, 0, -0.5, 1.0],
                [0.2, 1, -0.5, 1.0],
                [0.2, 1.5, -0.5, 1.0],
                [0.5, 1.5, -0.5, 1.0],
                [0.1, 1.8, -0.2, 1.0]
            ],
            // U = 2
            [ // V = ​​0..3
                [-0.2, 0, -0.5, 1.0],
                [-0.2, 1, -0.5, 1.0],
                [-0.2, 1.5, -0.5, 1.0],
                [-0.5, 1.5, -0.5, 1.0],
                [-0.1, 1.8, -0.2, 1.0]
            ],
            // U = 3
            [ // V = ​​0..3
                [-0.7, 0, 0, 1.0],
                [-0.7, 3, 0, 1.0],
                [-0.5, 0, 0, 1.0],
                [-2.5, 1.8, 0, 1.0],
                [-0.2, 2, 0, 1.0]
            ]
        ];

        let shirtFront = this.builder.build(controlPoints1, orderU, orderV, this.samplesU, this.samplesV, this.shirtFrontMaterial);
        shirtFront.position.set(this.position.x, this.position.y-2.47, this.position.z);
        shirtFront.scale.set(0.7,1,1.5);
        shirtFront.receiveShadow = true;
        shirtFront.castShadow = true;
        this.app.scene.add(shirtFront);
        let shirtBack = this.builder.build(controlPoints2, orderU, orderV, this.samplesU, this.samplesV, this.shirtBackMaterial);
        shirtBack.position.set(this.position.x, this.position.y-2.47, this.position.z);
        shirtBack.scale.set(0.7,1,1);
        shirtBack.receiveShadow = true;
        shirtBack.castShadow = true;
        this.app.scene.add(shirtBack);
    }
}

export { MyDraco };