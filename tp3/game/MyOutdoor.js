/**
 * @file MyOutdoor.js
 * @class MyOutdoor
 * @desc Representation of a PowerUp object.
 */

import * as THREE from 'three';
import { MyShader } from '../MyShader.js';

/**
 * @class
 * @classdesc Creates a PowerUp object.
 */

class MyOutdoor extends THREE.Object3D {

     /**
     * Constructs the PowerUp object.
     * @constructor
     * @param {MyApp} app - The main application object.
     */ 
    constructor(app) {
        super()
        this.app = app

        this.shaders = [];
        this.initShaders();
    }

    initShaders() {
        // Create the shader
        const shader = new MyShader(
            this.app,
            `OutdoorDisplayShader`,
            'Outdoor Display Shader',
            './shaders/outdoor.vert',
            './shaders/outdoor.frag',
            {
                uTime: { value: 0.0 },
                uPulsationAmplitude: { value: 0.1 }, // Adjust bas-relief factor
                uTexture: { value: null }, // RGB texture
                uDepthTexture: { value: null }, // Depth texture
            }
        );

        this.shaders.push(shader);

        // Wait until the shader is ready
        const checkShaderReady = setInterval(() => {
            if (shader.ready) {
                this.buildPlane(shader)
                shader.updateUniformsValue('uTexture', this.rgbRenderTarget.texture);
                shader.updateUniformsValue('uDepthTexture', this.depthRenderTarget.depthTexture);
                clearInterval(checkShaderReady);
            }
        }, 50);
    }

    buildPlane(shader) {
        // Create the plane to represent the TV
        this.tvPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(64, 32),
            shader.material
        );

        // Position the TV in the scene
        this.tvPlane.position.set(0, 60, -5);

        const cylinder = new THREE.Mesh(
            new THREE.CylinderGeometry(2,2,44),
            new THREE.MeshPhongMaterial({color: "#000000"})
        );
        cylinder.position.set(0, 22, -5);

        this.add(this.tvPlane, cylinder);

        // Create render targets
        this.rgbRenderTarget = new THREE.WebGLRenderTarget(1024, 512);
        this.depthRenderTarget = new THREE.WebGLRenderTarget(1024, 512, {
            depthTexture: new THREE.DepthTexture(),
        });
    }

    update(deltaTime) {
        // Update time for pulsation
        this.shaders.forEach((shader) => {
            if (shader.ready) {
                shader.updateUniformsValue('uTime', shader.uniformValues.uTime.value + deltaTime);
            }
        });

        if (this.rgbRenderTarget && this.depthRenderTarget) {
            // Save the current render target and clear state
            const currentRenderTarget = this.app.renderer.getRenderTarget();

            // Render the RGB view from the active camera
            this.app.renderer.setRenderTarget(this.rgbRenderTarget);
            this.app.renderer.clear(); // Clear the RGB render target
            this.app.renderer.render(this.app.scene, this.app.activeCamera);

            // Render the depth buffer to the depthRenderTarget
            this.app.renderer.setRenderTarget(this.depthRenderTarget);
            this.app.renderer.clear(); // Clear the depth render target
            this.app.renderer.render(this.app.scene, this.app.activeCamera);

            // Restore the previous render target (null resets to the default frame buffer)
            this.app.renderer.setRenderTarget(currentRenderTarget);
        }
    }
}
export { MyOutdoor };