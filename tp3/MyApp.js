
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { MyContents } from './MyContents.js';
import { MyGuiInterface } from './MyGuiInterface.js';
import Stats from 'three/addons/libs/stats.module.js'

/**
 * This class contains the application object
 */
class MyApp  {
    /**
     * the constructor
     */
    constructor() {
        this.scene = null
        this.stats = null

        // camera related attributes
        this.activeCamera = null
        this.activeCameraName = null
        this.lastCameraName = null
        this.cameras = []
        this.frustumSize = 20

        // other attributes
        this.renderer = null
        this.controls = null
        this.gui = null
        this.axis = null
        this.contents == null
    }
    /**
     * initializes the application
     */
    init() {
                
        // Create an empty scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color( 0x101010 );

        this.stats = new Stats()
        this.stats.showPanel(1) // 0: fps, 1: ms, 2: mb, 3+: custom
        document.body.appendChild(this.stats.dom)

        this.initCameras();
        this.setActiveCamera('Perspective')

        // Create a renderer with Antialiasing
        this.renderer = new THREE.WebGLRenderer({antialias:true});
        this.renderer.setPixelRatio( window.devicePixelRatio );
        this.renderer.setClearColor("#000000");
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; // search for other alternatives

        // Configure renderer size
        this.renderer.setSize( window.innerWidth, window.innerHeight );

        // Append Renderer to DOM
        document.getElementById("canvas").appendChild( this.renderer.domElement );

        // manage window resizes
        window.addEventListener('resize', this.onResize.bind(this), false );
    }

    /**
     * initializes all the cameras
     */
    initCameras() {
        const aspect = window.innerWidth / window.innerHeight;

        // Create a basic perspective camera
        const perspective1 = new THREE.PerspectiveCamera( 75, aspect, 0.1, 1000 )
        perspective1.position.set(10,10,3)
        this.cameras['Perspective'] = perspective1

        // defines the frustum size for the orthographic cameras
        const left = -this.frustumSize / 2 * aspect
        const right = this.frustumSize /2 * aspect 
        const top = this.frustumSize / 2 
        const bottom = -this.frustumSize / 2
        const near = -this.frustumSize /2
        const far =  this.frustumSize

        // create a left view orthographic camera
        const orthoLeft = new THREE.OrthographicCamera( left, right, top, bottom, near, far);
        orthoLeft.up = new THREE.Vector3(0,1,0);
        orthoLeft.position.set(-this.frustumSize /4,0,0) 
        orthoLeft.lookAt( new THREE.Vector3(0,0,0) );
        this.cameras['Left'] = orthoLeft

        // create a top view orthographic camera
        const orthoTop = new THREE.OrthographicCamera( left, right, top, bottom, near, far);
        orthoTop.up = new THREE.Vector3(0,0,1);
        orthoTop.position.set(0, this.frustumSize /4, 0) 
        orthoTop.lookAt( new THREE.Vector3(0,0,0) );
        this.cameras['Top'] = orthoTop

        // create a front view orthographic camera
        const orthoFront = new THREE.OrthographicCamera( left, right, top, bottom, near, far);
        orthoFront.up = new THREE.Vector3(0,1,0);
        orthoFront.position.set(0,0, this.frustumSize /4) 
        orthoFront.lookAt( new THREE.Vector3(0,0,0) );
        this.cameras['Front'] = orthoFront
    }

    /**
     * sets the active camera by name
     * @param {String} cameraName 
     */
    setActiveCamera(cameraName) {   
        this.activeCameraName = cameraName
        this.activeCamera = this.cameras[this.activeCameraName]
    }

    pointerLockHandler() {
        if (this.controls instanceof PointerLockControls && !this.controls.isLocked) {
            this.controls.lock(); // Lock the pointer when the mouse button is pressed
        }
    }
    
    pointerUnlockHandler() {
        if (this.controls instanceof PointerLockControls && this.controls.isLocked) {
            this.controls.unlock(); // Unlock the pointer when the mouse button is released
        }
    }

    /**
     * updates the active camera if required
     * this function is called in the render loop
     * when the active camera name changes
     * it updates the active camera and the controls
     */
    updateCameraIfRequired() {

        // camera changed?
        if (this.lastCameraName !== this.activeCameraName) {
            this.lastCameraName = this.activeCameraName;
            this.activeCamera = this.cameras[this.activeCameraName]
            document.getElementById("camera").innerHTML = this.activeCameraName
            this.controls=null
            this.renderer.domElement.removeEventListener('mousedown', this.pointerLockHandler);
            this.renderer.domElement.removeEventListener('mouseup', this.pointerUnlockHandler);
           
            // call on resize to update the camera aspect ratio
            // among other things
            this.onResize()

            // are the controls yet?
            if (this.activeCameraName === "first_person") {
                if (this.controls === null) {
                    this.controls = new PointerLockControls(this.activeCamera, this.renderer.domElement);
                
                    this.renderer.domElement.addEventListener('mousedown', this.pointerLockHandler.bind(this));
                    this.renderer.domElement.addEventListener('mouseup', this.pointerUnlockHandler.bind(this));
                } else {
                    this.controls.object = this.activeCamera; // Update to the active camera
                }
            }
            else {
                if (this.controls === null) {
                    // Orbit controls allow the camera to orbit around a target.
                    this.controls = new OrbitControls( this.activeCamera, this.renderer.domElement );
                    if ( this.activeCameraName === "developer" ) {
                        this.controls.enableZoom = true;
                        this.controls.mouseButtons = {
                            LEFT: THREE.MOUSE.ROTATE,
                            MIDDLE: THREE.MOUSE.DOLLY,
                            RIGHT: THREE.MOUSE.PAN
                        };
                    }
                    else if ( this.activeCameraName === "menu" ) {
                        this.controls.enableZoom = false;
                        this.controls.mouseButtons = { // Disable mouse actions
                            LEFT: null,
                            MIDDLE: null,
                            RIGHT: null
                        };
                    }
                    else if ( this.activeCameraName === "stand" ) {
                        this.controls.enableZoom = true;
                        this.controls.mouseButtons = { // Disable mouse actions
                            LEFT: null,
                            MIDDLE: THREE.MOUSE.DOLLY,
                            RIGHT: null
                        };
                    }
                    else {
                        this.controls.enableZoom = true;
                        this.controls.mouseButtons = {
                            LEFT: THREE.MOUSE.ROTATE,
                            MIDDLE: THREE.MOUSE.DOLLY,
                            RIGHT: null  // Disable rotation with the right mouse button
                        };
                    }

                    if(this.activeCamera.target) {
                        this.controls.target = this.activeCamera.target
                    }
                    this.controls.update();
                }
                else {
                    this.controls.object = this.activeCamera
                }
            }
        }  
    }

    /**
     * the window resize handler
     */
    onResize() {
        if (this.activeCamera !== undefined && this.activeCamera !== null) {
            this.activeCamera.aspect = window.innerWidth / window.innerHeight;
            this.activeCamera.updateProjectionMatrix();
            this.renderer.setSize( window.innerWidth, window.innerHeight );
        }
    }
    /**
     * 
     * @param {MyContents} contents the contents object 
     */
    setContents(contents) {
        this.contents = contents;
    }

    /**
     * @param {MyGuiInterface} contents the gui interface object
     */
    setGui(gui) {   
        this.gui = gui
    }

    /**
    * the main render function. Called in a requestAnimationFrame loop
    */
    render () {
        this.stats.begin()
        this.updateCameraIfRequired()

        // update the animation if contents were provided
        if (this.activeCamera !== undefined && this.activeCamera !== null) {
            this.contents.update()
            if (this.contents.game) {
                this.contents.game.update(); // Game logic update
            }
        }

        // required if controls.enableDamping or controls.autoRotate are set to true
        if( this.activeCamera !== this.cameras["first_person"]) {
            this.controls.update();
        }

        // render the scene
        this.renderer.render(this.scene, this.activeCamera);

        // subsequent async calls to the render loop
        requestAnimationFrame( this.render.bind(this) );

        //this.lastCameraName = this.activeCameraName
        this.stats.end()
    }
}


export { MyApp };