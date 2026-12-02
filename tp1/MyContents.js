import * as THREE from 'three';
import { MyAxis } from './MyAxis.js';
import { MyNurbsBuilder } from './MyNurbsBuilder.js';
import { MyDraco } from './MyDraco.js';
/**
 * @class MyContents
 * @desc Class responsible for creating and managing the main content of the 3D application.
 */

class SpiralCurve extends THREE.Curve {
    /**
     * Constructor for a spiral curve.
     * @constructor
     * @param {number} scale - Scale of the spiral.
     */
    constructor(scale = 0.3) {
        super();  
        this.scale = scale;  
    }

     /**
     * Method to get a point on the spiral curve.
     * @param {number} t - Parameter along the curve (0 to 1).
     * @returns {THREE.Vector3} Scaled point on the spiral.
     */
    getPoint(t) {
        const radius = 0.15;   
        const turns = 5;    
        const angle = Math.PI * turns * t;  

        const x = radius * Math.cos(angle);
        const z = radius * Math.sin(angle);
        const y = t / 3 ; 

        return new THREE.Vector3(x, y, z).multiplyScalar(this.scale);
    }
}

class MyContents  {

   /**
     * Constructs the main content of the scene.
     * @constructor
     * @param {MyApp} app - Main application instance.
     */
    constructor(app) {
        this.app = app
        this.axis = null

        // box related attributes
        //texture
        this.boxTexture = new THREE.TextureLoader().load('textures/feup_entry.jpg');
        this.boxTexture.wrapS = THREE.RepeatWrapping;
        this.boxTexture.wrapT = THREE.RepeatWrapping;

        this.boxMesh = null
        this.boxMeshSize = 1.0
        this.boxEnabled = false
        this.lastBoxEnabled = null
        this.boxDisplacement = new THREE.Vector3(0,2,0)

        this.builder = new MyNurbsBuilder()

        this.meshes = []
        this.samplesU = 24        // maximum defined in MyGuiInterface
        this.samplesV = 24         // maximum defined in MyGuiInterface

        // variables to hold the curves
        this.polyline = null
        this.quadraticBezierCurve = null
        this.cubicBezierCurve = null
        this.catmullRomrCurve = null

        // number of samples to use for the curves (not for polyline)
        this.numberOfSamples = 16

        this.init()
    }

    /**
     * Initializes the scene contents, including materials and lights.
     */
    init() {
       
        // create once 
        if (this.axis === null) {
            // create and attach the axis to the scene
            this.axis = new MyAxis(this)
            this.app.scene.add(this.axis)
        }

        this.initMaterials();

        this.build();

        this.initLights();

    }

     /**
     * Initializes and configures scene lighting.
     */
    initLights() {
        this.lightEnable = true
        this.ambientLightEnable = true
        this.windowLightEnable = true
        this.spotLightEnable = true
        this.lightTVEnable = true
        this.flameLightEnable = true

        this.lastLightEnable = null
        this.lastAmbientLightEnable = null
        this.lastWindowLightEnable = null
        this.lastSpotLightEnable = null
        this.lastLightTVEnable = null
        this.lastFlameLightEnable = null

        this.mapSize = 4096

        // add an ambient light
        this.ambientLight = new THREE.AmbientLight( 0x555555, 2 );

        // Window point light
        this.windowLight = new THREE.PointLight( 0xdedcce, 30, 40, 1 );
        this.windowLight.position.set( -15, 5, 0 );
        this.windowLight.castShadow = false;
        this.windowLight.shadow.mapSize.width = this.mapSize;
        this.windowLight.shadow.mapSize.height = this.mapSize;
        this.windowLight.shadow.camera.near = 0.5;
        this.windowLight.shadow.camera.far = 27;

        // Top Spotlight
        const targetObject = new THREE.Object3D()
        targetObject.position.set(0, 3.6, 0)
        this.app.scene.add(targetObject)
        this.spotLightAngle = 80;
        this.spotLight = new THREE.SpotLight(0xaaaaaa, 60, 25, THREE.MathUtils.degToRad(this.spotLightAngle), 1, 1);
        this.spotLight.position.set(0,10,0);
        this.spotLight.target = targetObject;
        this.spotLight.castShadow = true;
        this.spotLight.shadow.mapSize.width = this.mapSize;
        this.spotLight.shadow.mapSize.height = this.mapSize;
        this.spotLight.shadow.camera.near = 0.5;
        this.spotLight.shadow.camera.far = 27;
        this.spotLight.shadow.camera.left = -15;
        this.spotLight.shadow.camera.right = 15;
        this.spotLight.shadow.camera.bottom = -15;
        this.spotLight.shadow.camera.top = 15;

        // TV Spotlight
        const targetTV = new THREE.Object3D()
        targetTV.position.set(0, this.positionTV.y, 0)
        this.app.scene.add(targetTV)
        this.lightTV = new THREE.SpotLight(0xddffdd, 40, 10, THREE.MathUtils.degToRad(85), 0.3, 1);
        this.lightTV.position.set(this.positionTV.x-0.1, this.positionTV.y, this.positionTV.z);
        this.lightTV.target = targetTV;
        this.lightTV.castShadow = true;
        this.lightTV.shadow.mapSize.width = this.mapSize;
        this.lightTV.shadow.mapSize.height = this.mapSize;
        this.lightTV.shadow.camera.near = 0.5;
        this.lightTV.shadow.camera.far = 27;
        this.lightTV.shadow.camera.left = -15;
        this.lightTV.shadow.camera.right = 15;
        this.lightTV.shadow.camera.bottom = -15;
        this.lightTV.shadow.camera.top = 15;

        // Flame point light
        this.flameLight = new THREE.PointLight( 0xffcc00, 5, 3, 2 );
        this.flameLight.position.set(this.flameMesh.position.x, this.flameMesh.position.y, this.flameMesh.position.z);
    }

     /**
     * Initializes scene materials, including textures and reflection properties.
     */
    initMaterials() {
        // PLANE MATERIAL
        // plane related attributes
        //texture
        this.planeTexture = new THREE.TextureLoader().load('textures/floor.jpg');
        this.planeTexture.wrapS = THREE.MirroredRepeatWrapping;
        this.planeTexture.wrapT = THREE.MirroredRepeatWrapping;

        // material
        this.diffusePlaneColor =  "rgb(180,180,180)"
        this.specularPlaneColor = "rgb(0,0,0)"
        this.planeShininess = 0

        // relating texture and material:
        // two alternatives with different results
            // alternative 1
        this.planeMaterial = new THREE.MeshPhongMaterial({
            color: this.diffusePlaneColor,
            specular: this.specularPlaneColor,
            emissive: "#000000", shininess: this.planeShininess,
            map: this.planeTexture })
            // end of alternative 1

            /* // alternative 2
        this.planeMaterial = new THREE.MeshLambertMaterial({
            map : this.planeTexture })
            // end of alternative 2 */

        // hull material and geometry
        this.hullMaterial = new THREE.MeshBasicMaterial( {color: 0xffffff,
            opacity: 0.50, transparent: true} );
    }

     /**
     * Builds the main scene objects, such as the floor, walls, furniture, and decorations.
     */
    build() {

        this.buildBox()

        // curve recomputation
        this.recompute();

        this.buildFloor();
        this.buildWalls(); 
        this.buildTable(); 
        this.buildPlate();
        this.buildPlate(new THREE.Vector3(-2, 3.15, 0));
        this.buildPlate(new THREE.Vector3(2, 3.15, 0));
        this.buildPlate(new THREE.Vector3(-1.2, 3.15, -1.5));
        this.buildPlate(new THREE.Vector3(1.2, 3.15, -1.5));
        this.buildCake();
        this.buildCake(Math.PI/3, new THREE.Vector3(1.2, 3.4, -1.5));
        this.buildCandle();
        this.buildCarpet();
        this.buildSofa();
        this.buildTV();
        this.buildTVStand();
        this.buildSpiralSpring();
        this.buildCurvedNewspaper();

        const tableLength = 5;
        const tableWidth = 4;
        const chairOffset = 0.6; 
        this.buildChair(1, -(tableWidth / 2 + chairOffset), Math.PI * 2); 
        this.buildChair(-1, -(tableWidth / 2 + chairOffset), Math.PI * 2); 

        this.buildChair(-(tableLength / 2 + chairOffset), 0, Math.PI / 2); 
        this.buildChair(tableLength / 2 + chairOffset, 0, -Math.PI / 2); 

        let alexTexture = new THREE.TextureLoader().load('textures/alex.jpg');
        alexTexture.wrapS = THREE.RepeatWrapping;
        alexTexture.wrapT = THREE.RepeatWrapping;
        let pedroTexture = new THREE.TextureLoader().load('textures/PP.jpg');
        pedroTexture.wrapS = THREE.RepeatWrapping;
        pedroTexture.wrapT = THREE.RepeatWrapping;
        this.buildPainting(alexTexture, new THREE.Vector3(-5, 5, -10.49));
        this.buildPainting(pedroTexture, new THREE.Vector3(5, 5, -10.49));

        this.buildWindow();
        this.buildSpotLight();
        this.buildJar();
        this.buildBottle();
        this.draco = new MyDraco(this.app, new THREE.Vector3(-1,5,-2.8));
        this.viena = new MyDraco(this.app, new THREE.Vector3(1,5,-2.8), false);
    }

    // Deletes the contents of the line if it exists and recreates them
    recompute() {
        if (this.polyline !== null) this.app.scene.remove(this.polyline)
        this.initLines()
    }

    /**
     * builds the box mesh with material assigned
     */
    buildBox() {    
        let boxMaterial = new THREE.MeshPhongMaterial({ color: "#ffff77", 
        specular: "#000000", emissive: "#000000", shininess: 90, map: this.boxTexture })

        // Create a Cube Mesh with basic material
        let box = new THREE.BoxGeometry(  this.boxMeshSize,  this.boxMeshSize,  this.boxMeshSize );
        this.boxMesh = new THREE.Mesh( box, boxMaterial );
        this.boxMesh.rotation.x = -Math.PI / 2;
        this.boxMesh.position.y = this.boxDisplacement.y;
    }

     /**
     * Builds a flat plane for the floor with specified materials and dimensions.
     */
    buildFloor() {  
        let planeSizeU = 30; 
        let planeSizeV = 21; 
        let planeUVRate = planeSizeV / planeSizeU;
        let planeTextureUVRate = 540 / 360; 
        let planeTextureRepeatU = 5;
        let planeTextureRepeatV = planeTextureRepeatU * planeUVRate * planeTextureUVRate;
        this.planeTexture.repeat.set( planeTextureRepeatU, planeTextureRepeatV );
        this.planeTexture.rotation = 0;
        this.planeTexture.offset = new THREE.Vector2(0,0);

        var plane = new THREE.PlaneGeometry( planeSizeU, planeSizeV );
        this.planeMesh = new THREE.Mesh( plane, this.planeMaterial );
        this.planeMesh.rotation.x = -Math.PI / 2;
        this.planeMesh.position.set(0,0,0);
        this.planeMesh.receiveShadow = true;
        this.planeMesh.castShadow = true;
        this.app.scene.add( this.planeMesh );
    }

     /**
     * Builds walls with specified materials and positions them in the scene.
     */
    buildWalls() {
        let wallMaterial = new THREE.MeshPhongMaterial({ color: "#ede8d0", 
            specular: "#000000", emissive: "#000000", shininess: 90 })
            
        let wallGeometry = new THREE.PlaneGeometry(30, 10);
        // Front wall
        this.frontWall = new THREE.Mesh(wallGeometry, wallMaterial);
        this.frontWall.position.set(0, 5, 10.5); 
        this.frontWall.rotation.y = Math.PI;  
        this.app.scene.add(this.frontWall);
        
        // Back wall
        this.backWall = new THREE.Mesh(wallGeometry, wallMaterial);
        this.backWall.position.set(0, 5, -10.5); 
        this.backWall.rotation.y = 0;  
        this.app.scene.add(this.backWall);

        wallGeometry = new THREE.PlaneGeometry(21, 10);
        // Left wall
        this.leftWall = new THREE.Mesh(wallGeometry, wallMaterial);
        this.leftWall.position.set(15, 5, 0); 
        this.leftWall.rotation.y = -Math.PI / 2;  
        this.app.scene.add(this.leftWall);

        // Right wall
        this.rightWall = new THREE.Mesh(wallGeometry, wallMaterial);
        this.rightWall.position.set(-15, 5, 0); 
        this.rightWall.rotation.y = Math.PI / 2;  
        this.app.scene.add(this.rightWall);
    }

     /**
     * Builds a table with legs and assigns material textures to it.
     */
    buildTable() {
        let tableTexture = new THREE.TextureLoader().load('textures/wood.jpg');
        tableTexture.wrapS = THREE.RepeatWrapping;
        tableTexture.wrapT = THREE.RepeatWrapping;

        let tableMaterial = new THREE.MeshPhongMaterial({ color: "#6f432a", 
            specular: "#000000", emissive: "#000000", shininess: 10, map: tableTexture });

        let tableLegMaterial = new THREE.MeshPhongMaterial({ color: "#000000", 
            specular: "#6f432a", emissive: "#000000", shininess: 10 });

        const tableLength = 5;
        const tableWidth = 4;
        const tableThickness = 0.2;

        let tableGeometry = new THREE.BoxGeometry(tableLength, tableThickness, tableWidth); 
        this.table = new THREE.Mesh(tableGeometry, tableMaterial);
        this.table.position.set(0, 3, 0); 
        this.table.receiveShadow = true;
        this.table.castShadow = true;
        this.app.scene.add(this.table);

        const legPositions = [
            new THREE.Vector3(-2, 1.5, -1.5), // Leg 1 position
            new THREE.Vector3(2, 1.5, -1.5),  // Leg 2 position
            new THREE.Vector3(-2, 1.5, 1.5),  // Leg 3 position
            new THREE.Vector3(2, 1.5, 1.5)    // Leg 4 position
        ];

        let legGeometry = new THREE.CylinderGeometry(0.2, 0.2, 3, 32);
        
        legPositions.forEach((pos) => {
            const tableLeg = new THREE.Mesh(legGeometry, tableLegMaterial);
            tableLeg.position.copy(pos)
            tableLeg.receiveShadow = true;
            tableLeg.castShadow = true;
            this.app.scene.add(tableLeg);
        });
    }    
    
    /**
     * Creates a wooden chair with four legs, a seat, and a backrest.
     * The chair is positioned at the given (x, z) coordinates with an optional rotation.
     * @param {number} x - The x-coordinate for the chair's position.
     * @param {number} z - The z-coordinate for the chair's position.
     * @param {number} rotationY - The rotation angle around the Y-axis (default is 0).
     */
    buildChair(x, z, rotationY = 0) {
        const chairGroup = new THREE.Group();  

        let tableTexture = new THREE.TextureLoader().load('textures/wood.jpg');
        tableTexture.wrapS = THREE.RepeatWrapping;
        tableTexture.wrapT = THREE.RepeatWrapping;

        const chairMaterial = new THREE.MeshPhongMaterial({ color: "#9c5624", map: tableTexture }); 

        const seatWidth = 1.5;       
        const seatDepth = 1.5;       
        const seatThickness = 0.1; 
        const seatHeight = 1.9;    

        const backHeight = 1.5;    

        const seatGeometry = new THREE.BoxGeometry(seatWidth, seatThickness, seatDepth);  
        const seatMesh = new THREE.Mesh(seatGeometry, chairMaterial);
        seatMesh.position.set(0, seatHeight, 0);  
        seatMesh.receiveShadow = true;
        seatMesh.castShadow = true;
        chairGroup.add(seatMesh);

        const backGeometry = new THREE.BoxGeometry(seatWidth, backHeight, seatThickness);  
        const backMesh = new THREE.Mesh(backGeometry, chairMaterial);
        backMesh.position.set(0, seatHeight + backHeight / 2, -seatDepth / 2 + seatThickness / 2);  
        backMesh.receiveShadow = true;
        backMesh.castShadow = true;
        chairGroup.add(backMesh);

        const legGeometry = new THREE.CylinderGeometry(0.1, 0.1, 1.9, 16);  
        const legOffsetX = seatWidth / 2 - 0.1;
        const legOffsetZ = seatDepth / 2 - 0.1;

        const legPositions = [
            new THREE.Vector3(-legOffsetX, seatHeight / 2, -legOffsetZ),  // leg 1
            new THREE.Vector3(legOffsetX, seatHeight / 2, -legOffsetZ),   // leg 2
            new THREE.Vector3(-legOffsetX, seatHeight / 2, legOffsetZ),   // leg 3
            new THREE.Vector3(legOffsetX, seatHeight / 2, legOffsetZ)     // leg 4
        ];

        legPositions.forEach((pos) => {
            const legMesh = new THREE.Mesh(legGeometry, chairMaterial);
            legMesh.position.copy(pos);  
            legMesh.receiveShadow = true;
            legMesh.castShadow = true;
            chairGroup.add(legMesh);
        });

        chairGroup.rotation.y = rotationY;

        chairGroup.position.set(x, 0, z);
        this.app.scene.add(chairGroup);    
    }

    /**
     * Builds a carpet in the scene with a texture mapped onto it.
     */
    buildCarpet() {
        const carpetLength = 10; 
        const carpetWidth = 7;  

        const carpetGeometry = new THREE.PlaneGeometry(carpetLength, carpetWidth);

        const carpetTexture = new THREE.TextureLoader().load('textures/porto.jpg'); 
        carpetTexture.wrapS = THREE.RepeatWrapping;
        carpetTexture.wrapT = THREE.RepeatWrapping;
        carpetTexture.repeat.set(1, 1); 

        const carpetMaterial = new THREE.MeshPhongMaterial({ map: carpetTexture, side: THREE.DoubleSide });

        const carpetMesh = new THREE.Mesh(carpetGeometry, carpetMaterial);

        carpetMesh.rotation.x = -Math.PI / 2; 
        carpetMesh.position.set(0, 0.01, 0);  
        carpetMesh.receiveShadow = true;
        this.app.scene.add(carpetMesh);
    }

     /**
     * Builds a sofa object with textures, backrest, arms, and adds it to the scene.
     */
    buildSofa() {
        const sofaGroup = new THREE.Group();
        const sofaTexture = new THREE.TextureLoader().load('textures/sofa.jpg'); 
        sofaTexture.wrapS = THREE.MirroredRepeatWrapping
        sofaTexture.wrapT = THREE.MirroredRepeatWrapping;
        sofaTexture.repeat.set( 4, 2 );
        const seatMaterial = new THREE.MeshPhongMaterial({ color: "#5555bb", shininess:90, map: sofaTexture });
    
        const seatWidth = 7;
        const seatDepth = 3.2;
        const seatHeight = 1.5;
    
        // Seat
        const seatGeometry = new THREE.BoxGeometry(seatWidth, seatHeight, seatDepth);
        const seatMesh = new THREE.Mesh(seatGeometry, seatMaterial);
        seatMesh.position.set(0, seatHeight / 2, 0);
        sofaGroup.add(seatMesh);
        
        // Back
        const backGeometry = new THREE.BoxGeometry(seatWidth, seatHeight, 0.4);
        const backMesh = new THREE.Mesh(backGeometry, seatMaterial);
        backMesh.position.set(0, seatHeight*1.5, seatDepth / 2 -0.2);
        sofaGroup.add(backMesh);
    
        // Arms
        const armGeometry = new THREE.BoxGeometry(0.4, seatHeight+0.5, seatDepth);
        const armMesh1 = new THREE.Mesh(armGeometry, seatMaterial);
        armMesh1.position.set(-seatWidth / 2 - 0.2, (seatHeight+0.5) / 2, 0);
        sofaGroup.add(armMesh1);
    
        const armMesh2 = new THREE.Mesh(armGeometry, seatMaterial);
        armMesh2.position.set(seatWidth / 2 + 0.2, (seatHeight+0.5) / 2, 0);
        sofaGroup.add(armMesh2);
    
        sofaGroup.position.set(0, 0, 10.5-seatDepth/2);  
        this.app.scene.add(sofaGroup);
    }

     /**
     * Builds a TV stand with a textured surface, two side panels, a shelf, and adds it to the scene.
     */
    buildTVStand() {
        let tableTexture = new THREE.TextureLoader().load('textures/wood.jpg');
        tableTexture.wrapS = THREE.RepeatWrapping;
        tableTexture.wrapT = THREE.RepeatWrapping;

        let tableMaterial = new THREE.MeshPhongMaterial({ color: "#6f432a", 
            specular: "#000000", emissive: "#000000", shininess: 10, map: tableTexture });

        const standGroup = new THREE.Group();

        const standWidth = 9;    
        const standDepth = 2;  
        const standThickness = 0.15;
        const standHeight = 2.5;
    
        const surfaceGeometry = new THREE.BoxGeometry(standWidth, standThickness, standDepth);  
        const surfaceMesh = new THREE.Mesh(surfaceGeometry, tableMaterial);
        surfaceMesh.position.set(0, standHeight, 0);  
        surfaceMesh.receiveShadow = true;
        surfaceMesh.castShadow = true;
        standGroup.add(surfaceMesh);

        const TVStandSide = new THREE.BoxGeometry(standWidth/4, standHeight-standThickness/2, standDepth);  
        const TVStandSideMesh1 = new THREE.Mesh(TVStandSide, tableMaterial);
        TVStandSideMesh1.position.set(-standWidth/2+(standWidth/4)/2, (standHeight-standThickness/2)/2, 0);  
        TVStandSideMesh1.receiveShadow = true;
        TVStandSideMesh1.castShadow = true;
        standGroup.add(TVStandSideMesh1);
        const TVStandSideMesh2 = new THREE.Mesh(TVStandSide, tableMaterial);
        TVStandSideMesh2.position.set(standWidth/2-(standWidth/4)/2, (standHeight-standThickness/2)/2, 0);  
        TVStandSideMesh2.receiveShadow = true;
        TVStandSideMesh2.castShadow = true;
        standGroup.add(TVStandSideMesh2);

        const TVStandShelf = new THREE.BoxGeometry(standWidth/2, standThickness, standDepth);  
        const TVStandShelfMesh = new THREE.Mesh(TVStandShelf, tableMaterial);
        TVStandShelfMesh.position.set(0, standHeight/2, 0);  
        TVStandShelfMesh.receiveShadow = true;
        TVStandShelfMesh.castShadow = true;
        standGroup.add(TVStandShelfMesh);
    
        standGroup.position.set(15-standDepth/2, 0, 0);
        standGroup.rotation.y = Math.PI/2;
        this.app.scene.add(standGroup);
    }

     /**
     * Builds a TV with a screen, base, and stand, then adds it to the scene.
     */
    buildTV() {
        const tvWidth = 6.2;
        const tvHeight = 3.575;
        const tvDepth = 0.05;

        this.positionTV = new THREE.Vector3(15-tvDepth/2 - 0.5,2.5725 + tvHeight/2 +0.1,0)
        this.tvGroup = new THREE.Group();
    
        const tvGeometry = new THREE.BoxGeometry(tvWidth, tvHeight, tvDepth);
        const tvMaterial = new THREE.MeshPhongMaterial({ color: "#000000" });  
        const tvMesh = new THREE.Mesh(tvGeometry, tvMaterial);
        tvMesh.rotation.y = Math.PI / 2;
        tvMesh.position.set(0, 0, 0);
        this.tvGroup.add(tvMesh);
    
        const baseGeometry = new THREE.BoxGeometry(tvWidth * 0.5, 0.1, tvDepth * 2);
        const baseMaterial = new THREE.MeshPhongMaterial({ color: "#333333" });
        const baseMesh = new THREE.Mesh(baseGeometry, baseMaterial);
        baseMesh.position.set(0, -tvHeight/2-0.05, 0);
        baseMesh.rotation.y = Math.PI / 2;
        this.tvGroup.add(baseMesh);

        const imageLength = 6; 
        const imageWidth = 3.375;  
        
        const imageTexture = new THREE.TextureLoader().load('textures/jogo.jpg');
        imageTexture.wrapS = THREE.RepeatWrapping;
        imageTexture.wrapT = THREE.RepeatWrapping;
        imageTexture.repeat.set(1, 1); 

        const imageMaterial = new THREE.MeshPhongMaterial({ color: "#ffffff", 
            specular: "#000000", emissive: "#ddffdd", emissiveIntensity: 1, shininess: 500, map: imageTexture, emissiveMap: imageTexture });

        const imageGeometry = new THREE.PlaneGeometry(imageLength, imageWidth);
        this.imageMesh = new THREE.Mesh(imageGeometry, imageMaterial);
        this.imageMesh.rotation.y = -Math.PI/2; 
        this.imageMesh.position.set(-tvDepth/2-0.01, 0, 0);  
    
        this.tvGroup.position.set(this.positionTV.x, this.positionTV.y, this.positionTV.z);
        this.app.scene.add(this.tvGroup);
    }    

     /**
     * Builds a simple plate with specified materials and adds it to the scene.
     * @param {THREE.Vector3} pos - Position of the plate in the scene.
     */
    buildPlate(pos=new THREE.Vector3(0,3.15,0)) {
        let plateMaterial = new THREE.MeshPhongMaterial({ color: "#ffffff", 
            specular: "#000000", emissive: "#000000", shininess: 90 });
        
        let plateGeometry = new THREE.CylinderGeometry(0.40, 0.20, 0.1, 32);  


        const plateMesh = new THREE.Mesh(plateGeometry, plateMaterial);
        plateMesh.position.copy(pos);
        plateMesh.receiveShadow = true;
        plateMesh.castShadow = true;
        this.app.scene.add(plateMesh);      
    }

    /**
     * Builds a cake with partial sections, textures, and fixes any visible holes. Adds it to the scene.
     * @param {number} thetaLength - Length of the cake in radians (default 5π/3).
     * @param {THREE.Vector3} position - Position of the cake in the scene.
     */
    buildCake(thetaLength=5*Math.PI/3, position=null) {
        const cakeRadius = 0.35;   
        const cakeHeight = 0.4;   
        const cakeSegments = 32;   
        const thetaStart = 0;          
        
        if (position === null) position=new THREE.Vector3(0, 3.2+cakeHeight/2, 0)

        let cakeTexture = new THREE.TextureLoader().load('textures/cake.jpg');
        cakeTexture.wrapS = THREE.RepeatWrapping;
        cakeTexture.wrapT = THREE.RepeatWrapping;
        cakeTexture.repeat.set(6,3);
        let cakeMaterial = new THREE.MeshPhongMaterial({ color: "#ffcc99", 
            specular: "#aaaaaa", emissive: "#000000", shininess: 30, map: cakeTexture });

        let insideCakeTexture = new THREE.TextureLoader().load('textures/insideCake.jpg');
        insideCakeTexture.wrapS = THREE.MirroredRepeatWrapping;
        insideCakeTexture.wrapT = THREE.MirroredRepeatWrapping;
        insideCakeTexture.repeat.set(1,2);
        let insideCakeMaterial = new THREE.MeshPhongMaterial({ color: "#ffcc99", 
            specular: "#aaaaaa", emissive: "#000000", shininess: 30, map: insideCakeTexture });

        let cakeGeometry = new THREE.CylinderGeometry(
            cakeRadius, 
            cakeRadius, 
            cakeHeight, 
            cakeSegments, 
            1, 
            false, 
            thetaStart, 
            thetaLength
        );

        this.cakeMesh = new THREE.Mesh(cakeGeometry, cakeMaterial);
        this.cakeMesh.position.copy(position) 
        this.cakeMesh.receiveShadow = true;
        this.cakeMesh.castShadow = true;
        this.app.scene.add(this.cakeMesh);

        let plane = new THREE.PlaneGeometry( cakeRadius, cakeHeight);

        let planeMesh1 = new THREE.Mesh( plane, insideCakeMaterial );
        planeMesh1.rotation.y = -Math.PI/2;
        planeMesh1.position.set(position.x, position.y, position.z+cakeRadius/2);
        this.app.scene.add( planeMesh1 );

        let planeMesh2 = new THREE.Mesh( plane, insideCakeMaterial );
        planeMesh2.rotation.y = Math.PI/2+thetaLength;
        planeMesh2.position.set(position.x+(cakeRadius/2)*Math.sin(thetaLength), position.y, position.z+(cakeRadius/2)*Math.cos(thetaLength));
        this.app.scene.add( planeMesh2 );
    }

     /**
     * Creates a 3D candle model with a body, wick, and flame. Adds each part to the scene.
     */
    buildCandle() {
        let candleMaterial = new THREE.MeshPhongMaterial({ color: "#ffffff", 
            specular: "#aaaaaa", emissive: "#000000", shininess: 30 });
        let candleWickMaterial = new THREE.MeshPhongMaterial({ color: "#000000", 
            specular: "#aaaaaa", emissive: "#000000", shininess: 30 });
        let flameMaterial = new THREE.MeshPhongMaterial({ color: "#ffcc00", 
            specular: "#aaaaaa", emissive: "#000000", shininess: 30 });

        const candleRadius = 0.03;    
        const candleHeight = 0.1;    
        let candleGeometry = new THREE.CylinderGeometry(candleRadius, candleRadius, candleHeight, 32);
        this.candleMesh = new THREE.Mesh(candleGeometry, candleMaterial);
        this.candleMesh.position.set(0, 3.6+candleHeight/2, 0);  
        this.app.scene.add(this.candleMesh);

        const candleWickRadius = 0.005;    
        const candleWickHeight = 0.02;    
        let candleWickGeometry = new THREE.CylinderGeometry(candleWickRadius, candleWickRadius, candleWickHeight, 32);
        this.candleWickMesh = new THREE.Mesh(candleWickGeometry, candleWickMaterial);
        this.candleWickMesh.position.set(0, 3.6+candleHeight+ candleWickHeight/2, 0);  
        this.app.scene.add(this.candleWickMesh);

        const flameRadius = 0.02;   
        const flameHeight = 0.05;
        let flameGeometry = new THREE.ConeGeometry(flameRadius, flameHeight, 32); 
        this.flameMesh = new THREE.Mesh(flameGeometry, flameMaterial);
        this.flameMesh.position.set(0, 3.6+candleHeight+candleWickHeight + flameHeight/2, 0);  
    }

     /**
     * Creates a painting with a frame. Adds the painting and frame to the scene.
     * @param {THREE.Texture} texture - Texture for the painting image.
     * @param {THREE.Vector3} position - Position to place the painting in the scene.
     */
    buildPainting(texture, position=new THREE.Vector3(0, 5, -10.49)) {
        let paintingMaterial = new THREE.MeshPhongMaterial({ color: "#ffffff", 
            specular: "#000000", emissive: "#000000", shininess: 90, map: texture })
        let frameMaterial = new THREE.MeshPhongMaterial({ color: "#000000", 
            specular: "#6f432a", emissive: "#000000", shininess: 10 });
        
        const paintingHeight = 5;
        const paintingWidth = 4;

        let paintingGeometry = new THREE.PlaneGeometry(paintingWidth, paintingHeight); //160x200
        this.paintingMesh = new THREE.Mesh(paintingGeometry, paintingMaterial);
        this.paintingMesh.position.copy(position)
        this.paintingMesh.rotation.y = 0;  
        this.app.scene.add(this.paintingMesh);
        
        // Build painting frame
        const frameThickness = 0.1;
        const frameDepth = 0.2;

        let horizontalFrameGeometry = new THREE.BoxGeometry(paintingWidth + frameThickness*2, frameThickness, frameDepth);
        // Top frame
        let topFrameMesh = new THREE.Mesh(horizontalFrameGeometry, frameMaterial);
        topFrameMesh.position.set(position.x, position.y + paintingHeight/2 + frameThickness/2, position.z + frameDepth/2);
        this.app.scene.add(topFrameMesh);

        // Bottom frame
        let bottomFrameMesh = new THREE.Mesh(horizontalFrameGeometry, frameMaterial);
        bottomFrameMesh.position.set(position.x, position.y - paintingHeight/2 - frameThickness/2, position.z + frameDepth/2);
        this.app.scene.add(bottomFrameMesh);
        
        let verticalFrameGeometry = new THREE.BoxGeometry(frameThickness, paintingHeight + frameThickness*2, frameDepth);
        // Left frame
        let leftFrameMesh = new THREE.Mesh(verticalFrameGeometry, frameMaterial);
        leftFrameMesh.position.set(position.x - paintingWidth/2 - frameThickness/2, position.y, position.z + frameDepth/2);
        this.app.scene.add(leftFrameMesh);

        // Right frame
        let rightFrameMesh = new THREE.Mesh(verticalFrameGeometry, frameMaterial);
        rightFrameMesh.position.set(position.x + paintingWidth/2 + frameThickness/2, position.y, position.z + frameDepth/2);
        this.app.scene.add(rightFrameMesh);
    }

    /**
     * Creates a window with a textured landscape view and frame, then adds it to the scene.
     */
    buildWindow() {
        let landscapeTexture = new THREE.TextureLoader().load('textures/estadio.jpg');
        landscapeTexture.wrapS = THREE.RepeatWrapping;
        landscapeTexture.wrapT = THREE.RepeatWrapping;
        let landscapeMaterial = new THREE.MeshPhongMaterial({ color: "#ffffff", 
            specular: "#000000", emissive: "#ddddff", emissiveIntensity: 1, shininess: 500, map: landscapeTexture, emissiveMap: landscapeTexture })
        let frameMaterial = new THREE.MeshPhongMaterial({ color: "#000000", 
            specular: "#6f432a", emissive: "#000000", shininess: 10 });

        const windowHeight = 8;
        const windowWidth = 10;

        let landscapeGeometry = new THREE.PlaneGeometry(windowWidth, windowHeight); //1036x829 (5:4)
        this.landscapeMesh = new THREE.Mesh(landscapeGeometry, landscapeMaterial);
        this.landscapeMesh.position.set(-14.99, windowHeight/2, 0); 
        this.landscapeMesh.rotation.y = Math.PI/2;  
        this.app.scene.add(this.landscapeMesh);

        // Build window frame
        const frameThickness = 0.4;
        const frameDepth = 0.3;
        
        let horizontalFrameGeometry = new THREE.BoxGeometry(windowWidth + frameThickness*2, frameThickness, frameDepth);
        // Top frame
        let topFrameMesh = new THREE.Mesh(horizontalFrameGeometry, frameMaterial);
        topFrameMesh.position.set(-14.8 - frameDepth/2, windowHeight + frameThickness/2, 0);
        topFrameMesh.rotation.y = Math.PI / 2;
        this.app.scene.add(topFrameMesh);

        // Bottom frame
        let bottomFrameMesh = new THREE.Mesh(horizontalFrameGeometry, frameMaterial);
        bottomFrameMesh.position.set(-14.8 - frameDepth/2, frameThickness/2, 0);
        bottomFrameMesh.rotation.y = Math.PI / 2;
        this.app.scene.add(bottomFrameMesh);

        let verticalFrameGeometry = new THREE.BoxGeometry(frameThickness, windowHeight, frameDepth);
        // Middle frame
        let middleFrameMesh = new THREE.Mesh(verticalFrameGeometry, frameMaterial);
        middleFrameMesh.position.set(-14.8 - frameDepth/2, windowHeight/2, 0);
        middleFrameMesh.rotation.y = Math.PI / 2;
        this.app.scene.add(middleFrameMesh);

        // Left frame
        let leftFrameMesh = new THREE.Mesh(verticalFrameGeometry, frameMaterial);
        leftFrameMesh.position.set(-14.8 - frameDepth/2, windowHeight/2, windowWidth/2 + frameThickness/2);
        leftFrameMesh.rotation.y = Math.PI / 2;
        this.app.scene.add(leftFrameMesh);

        // Right frame
        let rightFrameMesh = new THREE.Mesh(verticalFrameGeometry, frameMaterial);
        rightFrameMesh.position.set(-14.8 - frameDepth/2, windowHeight/2, -windowWidth/2 - frameThickness/2);
        rightFrameMesh.rotation.y = Math.PI / 2;
        this.app.scene.add(rightFrameMesh);
    }

     /**
     * Creates a spot light with a cylindrical body and a lamp geometry, adding them to the scene.
     */
    buildSpotLight() {
        let spotLightMaterial = new THREE.MeshPhongMaterial({ color: "#6f432a", 
            specular: "#6f432a", emissive: "#000000", shininess: 0 });
        let lampMaterial = new THREE.MeshPhongMaterial({ color: "#000000", 
            specular: "#000000", emissive: "#ffffff", shininess: 100 });
        
        let spotLightGeometry = new THREE.CylinderGeometry(1, 0.8, 0.5);  
        const spotLightMesh = new THREE.Mesh(spotLightGeometry, spotLightMaterial);
        spotLightMesh.position.set(0,9.75,0);  
        this.app.scene.add(spotLightMesh);

        let lampGeometry = new THREE.CircleGeometry(0.7);  
        this.lampMesh = new THREE.Mesh(lampGeometry, lampMaterial);
        this.lampMesh.position.set(0,9.49,0);
        this.lampMesh.rotation.x = Math.PI/2; 
        this.app.scene.add(this.lampMesh);  
    }
    
    /**
     * Draws a line along specified points using a line geometry, adding it to the scene.
     * @param {THREE.Vector3} position - Position of the line in the scene.
     * @param {Array<THREE.Vector3>} points - Array of points for the line.
     */
    drawHull(position, points) {
        const geometry = new THREE.BufferGeometry().setFromPoints( points );
        let line = new THREE.Line( geometry, this.hullMaterial );

        // set initial position
        line.position.set(position.x,position.y,position.z)
        this.app.scene.add( line );

    }

    /**
     * Initializes and adds multiple curves, which represent line art, to the scene.
     * Each curve is sampled, turned into geometry, and added as a 3D line.
     */
    initLines() {
        const position = new THREE.Vector3(0, 5, 10.49)
        const scaling = 0.3;
        const paintingWidth = 16 * scaling +0.5;
        const paintingHeight = 8 * scaling +0.5;
        const frameThickness = 0.1;
        const frameDepth = 0.2;

        this.lines = new THREE.Group();
        // CURVE 1
        let points1 = [
            new THREE.Vector3( -8, -4, 0 ), // starting point
            new THREE.Vector3( -8,  4,  0 ), // control point
            new THREE.Vector3(  0,  4,  0 ) // ending point
        ]
        let position1 = new THREE.Vector3(0,0,0)
    
        let curve1 = new THREE.QuadraticBezierCurve( points1[0], points1[1], points1[2])
    
        // sample a number of points on the curve
        let sampledPoints1 = curve1.getPoints( this.numberOfSamples );
        this.curveGeometry1 = new THREE.BufferGeometry().setFromPoints( sampledPoints1 )
        this.lineMaterial1 = new THREE.LineBasicMaterial( { color: 0xff0000 } )
        this.lineObj1 = new THREE.Line( this.curveGeometry1, this.lineMaterial1 )
        this.lineObj1.position.set(position1.x,position1.y,position1.z)
        this.lines.add( this.lineObj1 );

        // CURVE 2
        let points2 = [
            new THREE.Vector3( 0, 4, 0 ), // starting point
            new THREE.Vector3( 4,  4,  0 ), // control point
            new THREE.Vector3(  4,  0,  0 ) // ending point
        ]
        let position2 = new THREE.Vector3(0,0,0)
    
        let curve2 = new THREE.QuadraticBezierCurve( points2[0], points2[1], points2[2])
    
        // sample a number of points on the curve
        let sampledPoints2 = curve2.getPoints( this.numberOfSamples );
        this.curveGeometry2 = new THREE.BufferGeometry().setFromPoints( sampledPoints2 )
        this.lineMaterial2 = new THREE.LineBasicMaterial( { color: 0x00ff00 } )
        this.lineObj2 = new THREE.Line( this.curveGeometry2, this.lineMaterial2 )
        this.lineObj2.position.set(position2.x,position2.y,position2.z)
        this.lines.add( this.lineObj2 );

        // CURVE 3
        let points3 = [
            new THREE.Vector3( 4, 0, 0 ), // starting point
            new THREE.Vector3( 8,  0,  0 ), // control point
            new THREE.Vector3(  8,  -4,  0 ) // ending point
        ]
        let position3 = new THREE.Vector3(0,0,0)

        //this.drawHull(position3, points3);
    
        let curve3 = new THREE.QuadraticBezierCurve( points3[0], points3[1], points3[2])
    
        // sample a number of points on the curve
        let sampledPoints3 = curve3.getPoints( this.numberOfSamples );
        this.curveGeometry3 = new THREE.BufferGeometry().setFromPoints( sampledPoints3 )
        this.lineMaterial3 = new THREE.LineBasicMaterial( { color: 0x0000ff } )
        this.lineObj3 = new THREE.Line( this.curveGeometry3, this.lineMaterial3 )
        this.lineObj3.position.set(position3.x,position3.y,position3.z)
        this.lines.add( this.lineObj3 );

        // CURVE_4
        let points_4 = [
            new THREE.Vector3( -8, -4, 0 ), // starting point
            new THREE.Vector3( -8,  0,  0 ), // control point
            new THREE.Vector3( -2,  0,  0 ), // control point
            new THREE.Vector3(  -2,  -4,  0 ) // ending point
        ]
        let position_4 = new THREE.Vector3(0,0,0)

        //this.drawHull(position_4, points_4);
    
        let curve_4 = new THREE.CubicBezierCurve( points_4[0], points_4[1], points_4[2], points_4[3])
    
        // sample a number of points on the curve
        let sampledPoints_4 = curve_4.getPoints( this.numberOfSamples );
        this.curveGeometry_4 = new THREE.BufferGeometry().setFromPoints( sampledPoints_4 )
        this.lineMaterial_4 = new THREE.LineBasicMaterial( { color: 0xff00ff } )
        this.lineObj_4 = new THREE.Line( this.curveGeometry_4, this.lineMaterial_4 )
        this.lineObj_4.position.set(position_4.x,position_4.y,position_4.z)
        this.lines.add( this.lineObj_4 );

        // CURVE_5
        let points_5 = [
            new THREE.Vector3( 2, -4, 0 ), // starting point
            new THREE.Vector3( 2,  0,  0 ), // control point
            new THREE.Vector3( 8,  0,  0 ), // control point
            new THREE.Vector3(  8,  -4,  0 ) // ending point
        ]
        let position_5 = new THREE.Vector3(0,0,0)

        //this.drawHull(position_5, points_5);
    
        let curve_5 = new THREE.CubicBezierCurve( points_5[0], points_5[1], points_5[2], points_5[3])
    
        // sample a number of points on the curve
        let sampledPoints_5 = curve_5.getPoints( this.numberOfSamples );
        this.curveGeometry_5 = new THREE.BufferGeometry().setFromPoints( sampledPoints_5 )
        this.lineMaterial_5 = new THREE.LineBasicMaterial( { color: 0x00ffff } )
        this.lineObj_5 = new THREE.Line( this.curveGeometry_5, this.lineMaterial_5 )
        this.lineObj_5.position.set(position_5.x,position_5.y,position_5.z)
        this.lines.add( this.lineObj_5 );
        
        this.app.scene.add(this.lines);
        this.lines.scale.set(scaling, scaling);
        this.lines.position.set(position.x, position.y, position.z-frameDepth);
        this.lines.rotation.y = Math.PI;
        
        // Build painting frame
        let frameMaterial = new THREE.MeshPhongMaterial({ color: "#000000", 
            specular: "#6f432a", emissive: "#000000", shininess: 10 });

        let horizontalFrameGeometry = new THREE.BoxGeometry(paintingWidth + frameThickness*2, frameThickness, frameDepth);
        // Top frame
        let topFrameMesh = new THREE.Mesh(horizontalFrameGeometry, frameMaterial);
        topFrameMesh.position.set(position.x, position.y + paintingHeight/2 + frameThickness/2, position.z - frameDepth/2);
        this.app.scene.add(topFrameMesh);

        // Bottom frame
        let bottomFrameMesh = new THREE.Mesh(horizontalFrameGeometry, frameMaterial);
        bottomFrameMesh.position.set(position.x, position.y - paintingHeight/2 - frameThickness/2, position.z - frameDepth/2);
        this.app.scene.add(bottomFrameMesh);
        
        let verticalFrameGeometry = new THREE.BoxGeometry(frameThickness, paintingHeight + frameThickness*2, frameDepth);
        // Left frame
        let leftFrameMesh = new THREE.Mesh(verticalFrameGeometry, frameMaterial);
        leftFrameMesh.position.set(position.x - paintingWidth/2 - frameThickness/2, position.y, position.z - frameDepth/2);
        this.app.scene.add(leftFrameMesh);

        // Right frame
        let rightFrameMesh = new THREE.Mesh(verticalFrameGeometry, frameMaterial);
        rightFrameMesh.position.set(position.x + paintingWidth/2 + frameThickness/2, position.y, position.z - frameDepth/2);
        this.app.scene.add(rightFrameMesh);
    }

    /**
     * Builds a decorative jar object and adds it to the scene.
     * The jar is created using NURBS surfaces to form two halves of a 3D jar shape.
     * It also includes a base circle to represent soil and adds a flower on top.
     */
    buildJar() {
        const map = new THREE.TextureLoader().load( 'textures/uv_grid_opengl.jpg' );
        map.wrapS = map.wrapT = THREE.RepeatWrapping;
        map.anisotropy = 16;
        map.colorSpace = THREE.SRGBColorSpace;
        let jarMaterial = new THREE.MeshLambertMaterial( {  
                        side: THREE.DoubleSide,
                        transparent: true, opacity: 1 } );
        let soilMaterial = new THREE.MeshPhongMaterial({ color: "#6f432a", 
            specular: "#000000", emissive: "#000000", shininess: 0, side: THREE.DoubleSide })
        
        // are there any meshes to remove?
        if (this.meshes !== null) {
            for (let i=0; i<this.meshes.length; i++) {
                this.app.scene.remove(this.meshes[i])
            }
            this.meshes = [] // empty the array  
        }

        const position = new THREE.Vector3(13.5, 2.5725, -4);
        
        let orderU = 3; 
        let orderV = 3;
        
        let controlPoints1 = [
            // U = 0
            [ // V = ​​0..3
                [-0, 0, 0, 1.0],
                [-1, 0, 0, 1.0],
                [-0.3, 1, 0, 1.0],
                [-1, 2, 0, 1.0]
            ],
            // U = 1
            [ // V = ​​0..3
                [0, 0, 0, 1.0],
                [-0.9,  0, -1.4, 1.0],
                [-0.9,  1, -0.5, 1.0],
                [-0.9, 2, -1.4, 1.0]
            ],
            // U = 2
            [ // V = ​​0..3
                [0, 0, 0, 1.0],
                [0.9,  0, -1.4, 1.0],
                [0.9,  1, -0.5, 1.0],
                [0.9, 2, -1.4, 1.0]
            ],
            // U = 3
            [ // V = ​​0..3
                [0, 0, 0, 1.0],
                [ 1,  0, 0, 1.0],
                [ 0.3,  1, 0, 1.0],
                [ 1, 2, 0, 1.0]
            ]
        ];

        let controlPoints2 = [
            // U = 0
            [ // V = ​​0..3
                [-0, 0, 0, 1.0],
                [-1, 0, 0, 1.0],
                [-0.3, 1, 0, 1.0],
                [-1, 2, 0, 1.0]
            ],
            // U = 1
            [ // V = ​​0..3
                [0, 0, 0, 1.0],
                [-0.9,  0, 1.4, 1.0],
                [-0.9,  1, 0.5, 1.0],
                [-0.9, 2, 1.4, 1.0]
            ],
            // U = 2
            [ // V = ​​0..3
                [0, 0, 0, 1.0],
                [0.9,  0, 1.4, 1.0],
                [0.9,  1, 0.5, 1.0],
                [0.9, 2, 1.4, 1.0]
            ],
            // U = 3
            [ // V = ​​0..3
                [0, 0, 0, 1.0],
                [ 1,  0, 0, 1.0],
                [ 0.3,  1, 0, 1.0],
                [ 1, 2, 0, 1.0]
            ]
        ];

        let jar1 = this.builder.build(controlPoints1, orderU, orderV, this.samplesU, this.samplesV, jarMaterial);
        jar1.position.set(position.x, position.y, position.z);
        jar1.scale.set(0.4,0.5,0.4);
        jar1.receiveShadow = true;
        jar1.castShadow = true;
        this.app.scene.add(jar1);
        this.meshes.push(jar1);

        let jar2 = this.builder.build(controlPoints2, orderU, orderV, this.samplesU, this.samplesV, jarMaterial);
        jar2.position.set(position.x, position.y, position.z);
        jar2.scale.set(0.4,0.5,0.4);
        jar2.receiveShadow = true;
        jar2.castShadow = true;
        this.app.scene.add(jar2);
        this.meshes.push(jar2);

        let soil = new THREE.CircleGeometry(0.3);
        let soilMesh = new THREE.Mesh(soil, soilMaterial);
        soilMesh.rotation.x = Math.PI/2;
        soilMesh.position.set(position.x, position.y+0.8, position.z);
        this.app.scene.add(soilMesh);

        this.buildFlower(position);
    }

    /**
     * Builds a simple flower model on top of the jar, using a line stem and petal geometry.
     */
    buildFlower(jarPosition) {
        let receptorMaterial = new THREE.MeshPhongMaterial({ color: "#ffff00", 
            specular: "#000000", emissive: "#000000", shininess: 100, side: THREE.DoubleSide })
        let petalMaterial = new THREE.MeshPhongMaterial({ color: "#ff00ff", 
            specular: "#000000", emissive: "#000000", shininess: 100, side: THREE.DoubleSide })
        let points = [
            new THREE.Vector3(0,0,0), // starting point
            new THREE.Vector3(0.05,0.2,0.05), // control point
            new THREE.Vector3(0,0.4,0.15), // control point
            new THREE.Vector3(-0.05,0.6,0.05), // control point
            new THREE.Vector3(-0.1,0.8,0) // ending point
        ]
        let position = new THREE.Vector3(jarPosition.x,jarPosition.y+0.8,jarPosition.z);

    
        let curve = new THREE.CatmullRomCurve3( points)
    
        let sampledPoints = curve.getPoints( 24 );
    
        this.curveGeometry = new THREE.BufferGeometry().setFromPoints( sampledPoints )
    
        this.lineMaterial = new THREE.LineBasicMaterial( { color: 0x00FF00 } )
    
        this.lineObj = new THREE.Line( this.curveGeometry, this.lineMaterial )
    
        this.lineObj.position.set(position.x,position.y,position.z)
        this.lineObj.receiveShadow = true;
        this.lineObj.castShadow = true;
        this.app.scene.add( this.lineObj );

        const radius = 0.05;
        let receptor = new THREE.CircleGeometry(radius);
        let receptorMesh = new THREE.Mesh(receptor, receptorMaterial);
        receptorMesh.rotation.y = Math.PI/2;
        receptorMesh.position.set(points[4].x+position.x, points[4].y+position.y, points[4].z+position.z);
        receptorMesh.receiveShadow = true;
        receptorMesh.castShadow = true;
        this.app.scene.add(receptorMesh);

        let petal = new THREE.PolyhedronGeometry([
                -1,0,0,
                0,1,0,
                1,0,0,
                0,-1,0], 
                [
                    3,0,2,
                    0,1,2
                ]);

        for (let i = 1; i <= 6; i++) {
            let petalMesh = new THREE.Mesh(petal, petalMaterial);
            petalMesh.scale.set(0.04, 0.15);
            petalMesh.position.set(points[4].x+position.x+0.01, points[4].y+position.y, points[4].z+position.z);
            petalMesh.rotation.y = Math.PI/2;
            petalMesh.rotation.z = Math.PI*(i/6);
            petalMesh.receiveShadow = true;
            petalMesh.castShadow = true;
            this.app.scene.add(petalMesh);
        }
    }

    /**
     * Creates a spiral spring with a specified number of twists.
     * The spring is positioned and scaled to fit within the scene.
     */
    buildSpiralSpring() {
        const springGroup = new THREE.Group();

        const path = new SpiralCurve(2);  

        const tubeGeometry = new THREE.TubeGeometry(path, 100, 0.05, 8, false);  
        const tubeMaterial = new THREE.MeshPhongMaterial({ color: "#666666", shininess: 500 });  
        const tubeMesh = new THREE.Mesh(tubeGeometry, tubeMaterial);
        tubeMesh.scale.set(0.5, 0.5, 0.5);
        tubeMesh.castShadow = true;
        tubeMesh.receiveShadow = true;
        springGroup.add(tubeMesh);

        springGroup.position.set(1.3, 3.1+0.03, 1.5);  
        this.app.scene.add(springGroup);
    }

    /**
     * Creates a curved newspaper structure in the scene. Applies a newspaper texture and positions it 
     * with a curved shape to simulate a folded or waved appearance.
     */
    buildCurvedNewspaper() {
        this.newspaperTexture = new THREE.TextureLoader().load( 'textures/newspaper.png' );
        this.newspaperTexture.wrapS = this.newspaperTexture.wrapT = THREE.RepeatWrapping;
        this.newspaperTexture.offset = new THREE.Vector2(0,0);
        this.newspaperTexture.repeat.set(1, 1); 
        this.newspaperMaterial = new THREE.MeshPhongMaterial({ color: "#888888", 
            specular: "#000000", emissive: "#000000", shininess: 0, side: THREE.DoubleSide, map: this.newspaperTexture });

        if (this.meshes !== null) {
            for (let i = 0; i < this.meshes.length; i++) {
                this.app.scene.remove(this.meshes[i]);
            }
            this.meshes = []; 
        }
    
        let orderU = 4; 
        let orderV = 2;
    
        let controlPoints = [
            // U = 0
            [ // V = ​​0..2
                [3.0, 0.0, 0.0, 1.0],  
                [3.0, 2.0, 0.0, 1.0],  
                [3.0, 3.0, 0.5, 1.0], 
            ],
            // U = 1
            [ // V = ​​0..2
                [0, 0.0, 0.0, 1.0],  
                [0, 2.0, 0.0, 1.0],  
                [0, 3.0, 0.0, 1.0], 
            ],
            // U = 2
            [ // V = ​​0..2
                [0.0, 0.0, 1, 1.0],      
                [0.0, 2.0, 0.5, 1.0],      
                [0.0, 2.0, 1.5, 2.0],   
            ],
            // U = 2
            [ // V = ​​0..2
                [0, 0.0, 0.0, 1.0],    
                [0, 2.0, 0.0, 1.0],    
                [0, 3.0, 0.0, 1.0],   
            ],
            // U = 4
            [ // V = ​​0..2
                [-3.0, 0.0, 0.0, 1.0],    
                [-3.0, 2.0, 0.0, 1.0],    
                [-2.5, 2.8, 0.5, 1.0],   
            ]
        ];
    
        let newspaper = this.builder.build(controlPoints, orderU, orderV, this.samplesU, this.samplesV, this.newspaperMaterial);
        newspaper.position.set(-1,3.4,-2);
        newspaper.rotation.x = Math.PI/6;
        newspaper.scale.set(0.25,0.4, 0.4);
        newspaper.receiveShadow = true;
        newspaper.castShadow = true;
        this.app.scene.add(newspaper);

    }

     /**
     * Constructs a decorative bottle using two sets of control points to form the front and back halves.
     * Adds a green transparent material to resemble glass and positions it within the scene.
     */
    buildBottle() {
        let bottleMaterial = new THREE.MeshLambertMaterial( {
                        color: 0x000800,  
                        side: THREE.DoubleSide,
                        transparent: true, opacity: 0.8 } );
        
        const position = new THREE.Vector3(13.5, 2.5725, 3);
        
        let orderU = 3; 
        let orderV = 4;
        
        let controlPoints1 = [
            // U = 0
            [ // V = ​​0..3
                [0, 0, 0, 1.0],
                [-1, -2, 0, 1.0],
                [-1, 3, 0, 1.0],
                [-0.2, 0.5, 0, 1.0],
                [-0.2, 2.5, 0, 1.0]
            ],
            // U = 1
            [ // V = ​​0..3
                [0, 0, 0, 1.0],
                [-0.95,  -2, -1.25, 1.0],
                [-0.95,  3, -1.25, 1.0],
                [-0.1,  0.5, -0.25, 1.0],
                [-0.2, 2.5, -0.25, 1.0]
            ],
            // U = 2
            [ // V = ​​0..3
                [0, 0, 0, 1.0],
                [0.95,  -2, -1.25, 1.0],
                [0.95,  3, -1.25, 1.0],
                [0.1,  0.5, -0.25, 1.0],
                [0.2, 2.5, -0.25, 1.0]
            ],
            // U = 3
            [ // V = ​​0..3
                [0, 0, 0, 1.0],
                [ 1,  -2, 0, 1.0],
                [ 1,  3, 0, 1.0],
                [ 0.2,  0.5, 0, 1.0],
                [ 0.2, 2.5, 0, 1.0]
            ]
        ];

        let controlPoints2 = [
            // U = 0
            [ // V = ​​0..3
                [0, 0, 0, 1.0],
                [ 1,  -2, 0, 1.0],
                [ 1,  3, 0, 1.0],
                [ 0.2,  0.5, 0, 1.0],
                [ 0.2, 2.5, 0, 1.0]
            ],
            // U = 1
            [ // V = ​​0..3
                [0, 0, 0, 1.0],
                [0.95,  -2, 1.25, 1.0],
                [0.95,  3, 1.25, 1.0],
                [0.1,  0.5, 0.25, 1.0],
                [0.2, 2.5, 0.25, 1.0]
            ],
            // U = 2
            [ // V = ​​0..3
                [0, 0, 0, 1.0],
                [-0.95,  -2, 1.25, 1.0],
                [-0.95,  3, 1.25, 1.0],
                [-0.1,  0.5, 0.25, 1.0],
                [-0.2, 2.5, 0.25, 1.0]
            ],
            // U = 3
            [ // V = ​​0..3
                [0, 0, 0, 1.0],
                [-1, -2, 0, 1.0],
                [-1, 3, 0, 1.0],
                [-0.2, 0.5, 0, 1.0],
                [-0.2, 2.5, 0, 1.0]
            ]
        ];

        let bottle1 = this.builder.build(controlPoints1, orderU, orderV, this.samplesU, this.samplesV, bottleMaterial);
        bottle1.position.set(position.x, position.y, position.z);
        bottle1.scale.set(0.4,0.5,0.4);
        bottle1.receiveShadow = true;
        bottle1.castShadow = true;
        this.app.scene.add(bottle1);
        this.meshes.push(bottle1);

        let bottle2 = this.builder.build(controlPoints2, orderU, orderV, this.samplesU, this.samplesV, bottleMaterial);
        bottle2.position.set(position.x, position.y, position.z);
        bottle2.scale.set(0.4,0.5,0.4);
        bottle2.receiveShadow = true;
        bottle2.castShadow = true;
        this.app.scene.add(bottle2);
        this.meshes.push(bottle2);
    }

    /**
     * updates the diffuse plane color and the material
     * @param {THREE.Color} value 
     */
    updateDiffusePlaneColor(value) {
        this.diffusePlaneColor = value
        this.planeMaterial.color.set(this.diffusePlaneColor)
    }
    /**
     * updates the specular plane color and the material
     * @param {THREE.Color} value 
     */
    updateSpecularPlaneColor(value) {
        this.specularPlaneColor = value
        this.planeMaterial.specular.set(this.specularPlaneColor)
    }
    /**
     * updates the plane shininess and the material
     * @param {number} value 
     */
    updatePlaneShininess(value) {
        this.planeShininess = value
        this.planeMaterial.shininess = this.planeShininess
    }
    
    /**
     * rebuilds the box mesh if required
     * this method is called from the gui interface
     */
    rebuildBox() {
        // remove boxMesh if exists
        if (this.boxMesh !== undefined && this.boxMesh !== null) {  
            this.app.scene.remove(this.boxMesh)
        }
        this.buildBox();
        this.lastBoxEnabled = null
    }
    
    /**
     * updates the box mesh if required
     * this method is called from the render method of the app
     * updates are trigered by boxEnabled property changes
     */
    updateBoxIfRequired() {
        if (this.boxEnabled !== this.lastBoxEnabled) {
            this.lastBoxEnabled = this.boxEnabled
            if (this.boxEnabled) {
                this.app.scene.add(this.boxMesh)
            }
            else {
                this.app.scene.remove(this.boxMesh)
            }
        }
    }

    updateLightsIfRequired() {
        if (this.lightTVEnable !== this.lastLightTVEnable || this.lightEnable !== this.lastLightEnable) {
            this.lastLightTVEnable = this.lightTVEnable
            if (this.lightTVEnable && this.lightEnable) {
                this.app.scene.add(this.lightTV);
                this.tvGroup.add(this.imageMesh);
            }
            else {
                this.app.scene.remove(this.lightTV);
                this.tvGroup.remove(this.imageMesh);
            }
        }
        if (this.spotLightEnable !== this.lastSpotLightEnable || this.lightEnable !== this.lastLightEnable) {
            this.lastSpotLightEnable = this.spotLightEnable
            if (this.spotLightEnable && this.lightEnable) {
                this.app.scene.add(this.spotLight);
                this.lampMesh.material.emissive = new THREE.Color("#ffffff")
            }
            else {
                this.app.scene.remove(this.spotLight);
                this.lampMesh.material.emissive = new THREE.Color("#666666")
            }
        }
        if (this.windowLightEnable !== this.lastWindowLightEnable || this.lightEnable !== this.lastLightEnable) {
            this.lastWindowLightEnable = this.windowLightEnable
            if (this.windowLightEnable && this.lightEnable) {
                this.app.scene.add(this.windowLight);
                this.landscapeMesh.material.emissiveIntensity = 1;
            }
            else {
                this.app.scene.remove(this.windowLight);
                this.landscapeMesh.material.emissiveIntensity = -0.2;
            }
        }
        if (this.ambientLightEnable !== this.lastAmbientLightEnable || this.lightEnable !== this.lastLightEnable) {
            this.lastAmbientLightEnable = this.ambientLightEnable
            if (this.ambientLightEnable && this.lightEnable) {
                this.app.scene.add(this.ambientLight);
            }
            else {
                this.app.scene.remove(this.ambientLight);
            }
        }
        if (this.flameLightEnable !== this.lastFlameLightEnable || this.lightEnable !== this.lastLightEnable) {
            this.lastFlameLightEnable = this.flameLightEnable
            if (this.flameLightEnable && this.lightEnable) {
                this.app.scene.add(this.flameLight);
                this.app.scene.add(this.flameMesh);
            }
            else {
                this.app.scene.remove(this.flameLight);
                this.app.scene.remove(this.flameMesh);
            }
        }
        if (this.lightEnable !== this.lastLightEnable) this.lastLightEnable = this.lightEnable
    }

    /**
     * updates the contents
     * this method is called from the render method of the app
     * 
     */
    update() {
        // check if box mesh needs to be updated
        this.updateBoxIfRequired()

        this.updateLightsIfRequired()

        // sets the box mesh position based on the displacement vector
        this.boxMesh.position.x = this.boxDisplacement.x
        this.boxMesh.position.y = this.boxDisplacement.y
        this.boxMesh.position.z = this.boxDisplacement.z
        
    }

    updateSpotLightAngle(value) {
        this.spotLightAngle = value;
        this.spotLight.angle = THREE.MathUtils.degToRad(this.spotLightAngle);
    }
}

export { MyContents };