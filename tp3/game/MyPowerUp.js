/**
 * @file MyPowerUp.js
 * @class MyPowerUp
 * @desc Representation of a PowerUp object.
 */

import * as THREE from 'three';
import { MyShader } from '../MyShader.js';

/**
 * @class
 * @classdesc Creates a PowerUp object.
 */

class MyPowerUp extends THREE.Object3D {

     /**
     * Constructs the PowerUp object.
     * @constructor
     * @param {MyApp} app - The main application object.
     */ 
    constructor(app, subtype, object, copyId) {
        super()
        this.app = app
        this.type = subtype
        this.object = object
        this.active = false

        this.name = this.object.name
        if (copyId) this.name+=`_copy${copyId}`

        this.add(this.object)

        this.boundingBox = new THREE.Box3().setFromObject(this);
        this.boxHelper = new THREE.BoxHelper(this, 0x00ff00);
        //this.add(this.boxHelper);

        this.shaders = [];
        this.initShaders();
    }

    initShaders() {
        const shader = new MyShader(
            this.app,
            `PowerUpShader_${this.name}`,
            'Pulsating PowerUp Shader',
            './shaders/pulsating.vert',
            './shaders/pulsating.frag',
            {
                uTime: { value: 0.0 },
                uPulsationAmplitude: { value: 0.2 },
                uColor: { value: new THREE.Color("#ff0000") },
                uTexture: { value: null },
                uHasTexture: { value: false }
            }
        );

        this.shaders.push(shader);

        // Assign material once the shader is ready
        const checkShaderReady = setInterval(() => {
            if (shader.ready) {
                this.object.traverse((child) => {
                    if (child.isMesh) {
                        if(child.material.map) {
                            shader.updateUniformsValue('uColor', new THREE.Color("#ff0000"));
                            shader.updateUniformsValue('uTexture', child.material.map);
                            shader.updateUniformsValue('uHasTexture', true);
                        } else {
                            shader.updateUniformsValue('uColor', child.material.color);
                            shader.updateUniformsValue('uTexture', null);
                            shader.updateUniformsValue('uHasTexture', false);
                        }
                        child.material = shader.material;
                        return
                    }
                });
                clearInterval(checkShaderReady);
            }
        }, 50);
    }

    update(deltaTime) {
        // Update the uniform time for each shader
        this.shaders.forEach((shader) => {
            if (shader.ready) {
                shader.updateUniformsValue('uTime', shader.uniformValues.uTime.value + deltaTime);
            }
        });
    }
} 
export { MyPowerUp };