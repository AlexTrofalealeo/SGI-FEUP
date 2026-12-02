import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
import { MyApp } from './MyApp.js';
import { MyContents } from './MyContents.js';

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
        this.app.setGui(this)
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
        let scene = this.contents.sceneRender

        if (scene) {
            let cameraNames = []
            for (let cam in this.app.cameras) {
                cameraNames.push(cam)
            }
            // adds a folder to the gui interface for the camera
            const cameraFolder = this.datgui.addFolder('Camera')
            cameraFolder.add(this.app, 'activeCameraName', cameraNames ).name("active camera");
            // note that we are using a property from the app 
            cameraFolder.add(this.app.activeCamera.position, 'x', 0, 10).name("x coord")
            cameraFolder.open()

            // adds a folder to the gui interface for the materials
            const materialFolder = this.datgui.addFolder('Materials')
            materialFolder.add(scene, 'wireframeMode').name("wireframe")
            .onChange((value) => {
                for (let mat in scene.materials) {
                    scene.materials[mat].wireframe = value
                }
            })
            materialFolder.open()

            // add a folder to the gui interface for the light
            const lightFolder = this.datgui.addFolder( 'Light' );
            lightFolder.add(scene, 'lightEnable').name("All Lights")
            for (let i = 0; i < scene.lights.length; i++) {
                lightFolder.add(scene.lightEnablers, i).name(scene.lights[i].name);
            }
            lightFolder.open()

            const videoFolder = this.datgui.addFolder( 'Video' );
            for (let i = 0; i < scene.videos.length; i++) {
                videoFolder.add(scene.videos[i], 'muted').name(`Sound ${scene.videos[i].id}`)
            }
            videoFolder.open()

            const mipmapTextureFolder = this.datgui.addFolder('MipMap Textures')
            for (let i = 0; i < scene.mipmap_textures.length; i++) {
                mipmapTextureFolder.add(scene.mipmap_textures[i], 'minFilter', scene.options.minFilters).name(`minFilter (far) [${scene.mipmap_textures[i].name}]`)
                .onChange((value) => {
                    scene.mipmap_textures[i].minFilter = value
                    scene.mipmap_textures[i].needsUpdate = true
                })
                mipmapTextureFolder.add(scene.mipmap_textures[i], 'magFilter', scene.options.magFilters).name(`magFilter (close) [${scene.mipmap_textures[i].name}]`)
                .onChange((value) => {
                    scene.mipmap_textures[i].magFilter = value
                    scene.mipmap_textures[i].needsUpdate = true
                })
            }
            mipmapTextureFolder.open()
        }
    }
        
}

export { MyGuiInterface };