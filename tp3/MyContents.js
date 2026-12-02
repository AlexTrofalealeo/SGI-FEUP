import * as THREE from 'three';
import { MyAxis } from './MyAxis.js';
import { MyFileReader } from './parser/MyFileReader.js';
import { MySceneRender } from './MySceneRender.js';
import { MyGame } from './game/MyGame.js';

/**
 *  This class contains the contents of out application
 */
class MyContents  {

    /**
       constructs the object
       @param {MyApp} app The application object
    */ 
    constructor(app) {
        this.app = app
        this.axis = null
        this.data = null
		
        this.readScene()
    }

    readScene() {
        this.reader = new MyFileReader(this.onSceneLoaded.bind(this));
        this.reader.open("scenes/t07g02-main/scene.json");
    }

    /**
     * initializes the contents
     */
    init() {
        // create once 
        if (this.axis === null) {
            // create and attach the axis to the scene
            this.axis = new MyAxis(this)
            this.app.scene.add(this.axis)
        }
    }

    /**
     * Called when the scene json file load is complete
     * @param {MySceneData} data the entire scene data object
     */
    onSceneLoaded(data) {
        console.info("scene data loaded. visit MySceneData javascript class to check contents for each data item.", data)
        this.onAfterSceneLoadedAndBeforeRender(data);
    }

    onAfterSceneLoadedAndBeforeRender(data) {
        // Render SceneData objects
       this.sceneRender = new MySceneRender(this.app, data)
       
       // Initialize game object with rendered objects
       this.game = new MyGame(this.app, this.sceneRender.reader, this.sceneRender);

       // Update GUI contents
       this.app.gui.setContents(this)
       this.app.gui.init()
    }

    updateLightsIfRequired() {
        if (this.sceneRender) {
            for (let i=0; i<this.sceneRender.lights.length; i++) {
                if (this.sceneRender.lightEnablers[i] !== this.sceneRender.lastLightEnablers[i] || this.sceneRender.lightEnable !== this.sceneRender.lastLightEnable) {
                    this.sceneRender.lastLightEnablers[i] = this.sceneRender.lightEnablers[i];
                    if (this.sceneRender.lightEnablers[i] && this.sceneRender.lightEnable) {
                        this.app.scene.add(this.sceneRender.lights[i]);
                    } else {
                        this.app.scene.remove(this.sceneRender.lights[i]);
                    }
                }
            }
            if (this.sceneRender.lightEnable !== this.sceneRender.lastLightEnable) {
                this.sceneRender.lastLightEnable = this.sceneRender.lightEnable;
            }
        }
    }

    update() {
        this.updateLightsIfRequired();
    }
}

export { MyContents };

