import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
import { MyApp } from './MyApp.js';
import { MyContents } from './MyContents.js';
import * as THREE from 'three';

/**
    This class customizes the gui interface for the app
*/
class MyGuiInterface  {

    /**
     * 
     * @param {MyApp} app The application object 
     */
    constructor(app) {
        this.app = app
        this.datgui =  new GUI();
        this.contents = null
    }

    /**
     * Set the contents object
     * @param {MyContents} contents the contents objects 
     */
    setContents(contents) {
        this.contents = contents
    }

    /**
     * Initialize the gui interface
     */
    init() {
        // add a folder to the gui interface for the box
        const boxFolder = this.datgui.addFolder( 'Box' );
        // note that we are using a property from the contents object 
        boxFolder.add(this.contents, 'boxMeshSize', 0, 10).name("size").onChange( () => { this.contents.rebuildBox() } );
        boxFolder.add(this.contents, 'boxEnabled', true).name("enabled");
        boxFolder.add(this.contents.boxDisplacement, 'x', -5, 5)
        boxFolder.add(this.contents.boxDisplacement, 'y', -5, 5)
        boxFolder.add(this.contents.boxDisplacement, 'z', -5, 5)
        boxFolder.close()
        
        const data = {  
            'diffuse color': this.contents.diffusePlaneColor,
            'specular color': this.contents.specularPlaneColor,
        };

        // adds a folder to the gui interface for the plane
        const planeFolder = this.datgui.addFolder( 'Plane' );
        planeFolder.addColor( data, 'diffuse color' ).onChange( (value) => { this.contents.updateDiffusePlaneColor(value) } );
        planeFolder.addColor( data, 'specular color' ).onChange( (value) => { this.contents.updateSpecularPlaneColor(value) } );
        planeFolder.add(this.contents, 'planeShininess', 0, 1000).name("shininess").onChange( (value) => { this.contents.updatePlaneShininess(value) } );
        planeFolder.close();

        // adds a folder to the gui interface for the camera
        const cameraFolder = this.datgui.addFolder('Camera')
        cameraFolder.add(this.app, 'activeCameraName', [ 'Perspective', 'Perspective2', 'Left', 'Top', 'Front', 'Right', 'Back' ] ).name("active camera");
        // note that we are using a property from the app 
        cameraFolder.add(this.app.activeCamera.position, 'x', 0, 10).name("x coord")
        cameraFolder.open()

        // add a folder to the gui interface for the light
        const lightFolder = this.datgui.addFolder( 'Light' );
        lightFolder.add(this.contents, 'lightEnable').name("All Lights")
        lightFolder.add(this.contents, 'ambientLightEnable').name("Ambient Light")
        lightFolder.add(this.contents, 'windowLightEnable').name("Window Light")
        lightFolder.add(this.contents, 'spotLightEnable').name("Spot Light")
        lightFolder.add(this.contents, 'lightTVEnable').name("TV Light")
        lightFolder.add(this.contents, 'flameLightEnable').name("Flame Light")
        lightFolder.open()

        const spotLightFolder = this.datgui.addFolder( 'SpotLight' );
        spotLightFolder.addColor(this.contents.spotLight, 'color' );
        spotLightFolder.add(this.contents.spotLight, 'intensity', 0, 100).name("Intensity");
        spotLightFolder.add(this.contents.spotLight, 'distance', 0, 40).name("Distance");
        spotLightFolder.add(this.contents, 'spotLightAngle', 0, 90).name("Angle").onChange( (value) => { this.contents.updateSpotLightAngle(value) } );
        spotLightFolder.add(this.contents.spotLight, 'penumbra', 0, 1).name("Penumbra");
        spotLightFolder.add(this.contents.spotLight, 'decay', 0, 2).name("Decay");
        spotLightFolder.add(this.contents.spotLight.position, 'x', -10, 10).name("X");
        spotLightFolder.add(this.contents.spotLight.position, 'y', -10, 10).name("Y");
        spotLightFolder.add(this.contents.spotLight.target.position, 'x', -10, 10).name("Target X");
        spotLightFolder.add(this.contents.spotLight.target.position, 'y', -10, 10).name("Target Y");
        spotLightFolder.close()

        // add a folder to the gui interface for the plane texture
        const textureFolder = this.datgui.addFolder( 'Plane Texture' );
        textureFolder.add(this.contents.planeTexture, 'wrapS', {
            'Repeat Wrapping': THREE.RepeatWrapping,
            'Clamp To Edge Wrapping': THREE.ClampToEdgeWrapping,
            'Mirrored Repeat Wrapping': THREE.MirroredRepeatWrapping
        }).name("Wrapping U").onChange(value => {
            this.contents.planeTexture.wrapS = value;
            this.contents.planeTexture.needsUpdate = true; // Force update the texture
        });
        textureFolder.add(this.contents.planeTexture, 'wrapT', {
            'Repeat Wrapping': THREE.RepeatWrapping,
            'Clamp To Edge Wrapping': THREE.ClampToEdgeWrapping,
            'Mirrored Repeat Wrapping': THREE.MirroredRepeatWrapping
        }).name("Wrapping V").onChange(value => {
            this.contents.planeTexture.wrapT = value;
            this.contents.planeTexture.needsUpdate = true; // Force update the texture
        });
        textureFolder.add(this.contents.planeTexture.repeat, 'x', 1, 10).name("Repeat U");
        textureFolder.add(this.contents.planeTexture.repeat, 'y', 1, 10).name("Repeat V");
        textureFolder.add(this.contents.planeTexture.offset, 'x', 0, 5).name("Offset U");
        textureFolder.add(this.contents.planeTexture.offset, 'y', 0, 5).name("Offset V");
        textureFolder.add(this.contents.planeTexture, 'rotation', 0, 2*Math.PI).name("Rotation");
        textureFolder.close()
    }
}

export { MyGuiInterface };