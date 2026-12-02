/**
 * @file MySceneRender.js
 * @brief Handles rendering of the scene, including lights, materials, textures, and cameras.
 */
import * as THREE from 'three';
import { MyNurbsBuilder } from './MyNurbsBuilder.js';
import { MyTrack } from './game/MyTrack.js';
import { MyRoute } from './game/MyRoute.js';
import { MyObstacle } from './game/MyObstacle.js';
import { MyPowerUp } from './game/MyPowerUp.js';
import { MyBalloon } from './game/MyBalloon.js';
import { MyReader } from './game/MyReader.js';

/**
 * @class MySceneRender
 * @brief Manages the scene rendering, materials, textures, lights, and cameras.
 */
class MySceneRender {

    constructor(app, data) {
        this.app = app;
        this.data = data;

        this.init();
    }

    /**
     * @brief Initializes the scene renderer by setting up variables, globals, and the graph.
     */
    init() {
        this.initVariables();
        if (this.data) {
            this.initGlobals()
            this.initCameras()
            if (this.data.rootId) {
                this.sceneGroup = new THREE.Group()
                this.sceneGroup.name = this.data.rootId
                this.initGraph(this.data.rootId, this.sceneGroup);
            }
            else {
                console.warn(`Unknown root id`);
            }
        }
        this.reader = new MyReader(this.app, this.track, this.balloons, this.routes, this.obstacles, this.powerUps)
        this.sceneGroup.position.copy(this.track.position)
        console.log(this)
        this.app.scene.add(this.sceneGroup)
    }

    /**
     * @brief Initializes basic variables such as lights, textures, and options.
     */
    initVariables() {
        // Lights
        this.lights = []
        this.lightEnablers = []
        this.lastLightEnablers = []
        this.lightEnable = true
        this.lastLightEnable = null

        // Videos
        this.videos = []

        // MipMaps
        this.mipmap_textures = []
        // options for textures and dat.gui
        this.options = {
            minFilters: {
                'LinearMipMapLinearFilter (Default)': THREE.LinearMipMapLinearFilter,
                'NearestFilter': THREE.NearestFilter,
                'NearestMipMapLinearFilter': THREE.NearestMipMapLinearFilter,
                'NearestMipMapNearestFilter': THREE.NearestMipMapNearestFilter,
                'LinearFilter ': THREE.LinearFilter,
                'LinearMipmapNearestFilter': THREE.LinearMipmapNearestFilter,
            },
            magFilters: {
                'LinearFilter (Default)': THREE.LinearFilter,
                'NearestFilter': THREE.NearestFilter,
            },
        }  

        // Materials
        this.wireframeMode = false
        this.materials = []

        // Game
        this.track = null
        this.routes = []
        this.obstacles = []
        this.powerUps = []
        this.balloons = []

        this.sceneGroup = null;
    }   

    /**
     * @brief Initializes global settings such as background, fog, skybox, and ambient light.
     */
    initGlobals() {
        const globals = this.data.getOptions();
        if (globals.background) {
            this.app.scene.background = new THREE.Color(...globals.background);
        }
        if (globals.ambient) {
            this.ambientLight = new THREE.AmbientLight(new THREE.Color(...globals.ambient), globals.ambient[3]);
            this.ambientLight.name = "ambient"
            this.lights.push(this.ambientLight)
            this.lightEnablers.push(true)
            this.lastLightEnablers.push(null)
            //this.app.scene.add(this.ambientLight);
        }
        if (globals.fog) {
            this.initFog()
        }
        if (globals.skybox) {
            this.initSkybox()
        }
    }

    /**
     * @brief Configures fog settings for the scene.
     */
    initFog() {
        const fog = this.data.getFog()
        if (fog) {
            this.app.scene.fog = new THREE.Fog(new THREE.Color(fog.color), fog.near, fog.far)
        }
    }
    
    /**
     * @brief Configures the skybox for the scene.
     */
    initSkybox() {
        const skybox = this.data.getSkybox()
        if (skybox) {
            const width = skybox.size[0]
            const height = skybox.size[1]
            const depth = skybox.size[2]
            const pos = skybox.center
            const emissive = new THREE.Color(...skybox.emissive) 
            const intensity = skybox.intensity
            const front = new THREE.TextureLoader().load(skybox.front)
            const back = new THREE.TextureLoader().load(skybox. back)
            const up = new THREE.TextureLoader().load(skybox.up)
            const down = new THREE.TextureLoader().load(skybox.down)
            const left = new THREE.TextureLoader().load(skybox.left)
            const right = new THREE.TextureLoader().load(skybox.right)
            const materials = [
                new THREE.MeshPhongMaterial({ emissive: emissive, emissiveIntensity: intensity, map: front, side: THREE.BackSide }),
                new THREE.MeshPhongMaterial({ emissive: emissive, emissiveIntensity: intensity, map: back, side: THREE.BackSide }),
                new THREE.MeshPhongMaterial({ emissive: emissive, emissiveIntensity: intensity, map: up, side: THREE.BackSide }),
                new THREE.MeshPhongMaterial({ emissive: emissive, emissiveIntensity: intensity, map: down, side: THREE.BackSide }),
                new THREE.MeshPhongMaterial({ emissive: emissive, emissiveIntensity: intensity, map: left, side: THREE.BackSide }),
                new THREE.MeshPhongMaterial({ emissive: emissive, emissiveIntensity: intensity, map: right, side: THREE.BackSide })
            ]
            let box = new THREE.BoxGeometry(width, height, depth)
            this.skybox = new THREE.Mesh(box, materials)
            this.skybox.position.set(...pos)
            this.app.scene.add(this.skybox)
        }
    }

    /**
     * @brief Initializes cameras for the scene based on the data provided.
     */
    initCameras() {
        this.app.cameras = []
        for (let camId in this.data.cameras) {
            const cam = this.data.getCamera(camId)
            if (cam) {
                const camera = this.createCamera(cam)
                camera.name = camId
                this.app.cameras[camera.name] = camera
                if (camId == this.data.activeCameraId) {
                    this.app.setActiveCamera(camera.name)
                }
            }
            
        }
    }

    /**
     * load an image and create a mipmap to be added to a texture at the defined level.
     * In between, add the image some text and control squares. These items become part of the picture
     * 
     * @param {*} parentTexture the texture to which the mipmap is added
     * @param {*} level the level of the mipmap
     * @param {*} path the path for the mipmap image
    // * @param {*} size if size not null inscribe the value in the mipmap. null by default
    // * @param {*} color a color to be used for demo
     */
    loadMipmap(parentTexture, level, path)
    {
        // load texture. On loaded call the function to create the mipmap for the specified level 
        new THREE.TextureLoader().load(path, 
            function(mipmapTexture)  // onLoad callback
            {
                const canvas = document.createElement('canvas')
                const ctx = canvas.getContext('2d')
                ctx.scale(1, 1);
                
                // const fontSize = 48
                const img = mipmapTexture.image         
                canvas.width = img.width;
                canvas.height = img.height

                // first draw the image
                ctx.drawImage(img, 0, 0 )
                             
                // set the mipmap image in the parent texture in the appropriate level
                parentTexture.mipmaps[level] = canvas
            },
            undefined, // onProgress callback currently not supported
            function(err) {
                console.error('Unable to load the image ' + path + ' as mipmap level ' + level + ".", err)
            }
        )
    }

    /**
     * @brief Initializes a texture based on its ID and properties.
     * @param {String} textureId - The ID of the texture.
     * @param {Number} texsize_s - Texture width in S direction.
     * @param {Number} texsize_t - Texture height in T direction.
     * @param {Number} objectSizeU - Object width in U direction.
     * @param {Number} objectSizeV - Object height in V direction.
     * @return {THREE.Texture|null} - The initialized texture or null if not found.
     */
    initTexture(textureId, texsize_s, texsize_t, objectSizeU, objectSizeV) {
        const textureData = this.data.getTexture(textureId)
        if (textureData) {
            let texture = new THREE.Texture()
            if (textureData.isVideo) {
                const video = document.createElement('video');

                video.muted = true;
                video.autoplay = true;
                video.loop = true; 
                video.style = "display:none";
                video.preload="auto"
                video.id = textureData.id; 
                video.src = textureData.filepath;
                video.play()

                document.body.appendChild(video);

                texture = new THREE.VideoTexture(video);
                texture.needsUpdate = true
                this.videos.push(video)
                texture.generateMipmaps = true
            }
            else {
                texture = new THREE.TextureLoader().load(textureData.filepath)
                if (textureData.mipmap0) {
                    texture.generateMipmaps = false
                    this.loadMipmap(texture, 0, textureData.mipmap0)
                    texture.needsUpdate = true
                }
                if (textureData.mipmap1) {
                    texture.generateMipmaps = false
                    this.loadMipmap(texture, 1, textureData.mipmap1)
                    texture.needsUpdate = true
                }
                if (textureData.mipmap2) {
                    texture.generateMipmaps = false
                    this.loadMipmap(texture, 2, textureData.mipmap2)
                    texture.needsUpdate = true
                }
                if (textureData.mipmap3) {
                    texture.generateMipmaps = false
                    this.loadMipmap(texture, 3, textureData.mipmap3)
                    texture.needsUpdate = true
                }
                if (!(textureData.mipmap0 || textureData.mipmap1 || textureData.mipmap2 || textureData.mipmap3)) {
                    texture.generateMipmaps = true
                }
                else {
                    this.mipmap_textures.push(texture)
                }
            }
            texture.wrapS = THREE.RepeatWrapping
            texture.wrapT = THREE.RepeatWrapping
            if (objectSizeU == undefined | objectSizeV == undefined) {
               texture.repeat.set( texsize_s || 1, texsize_t || 1 ) 
            }
            else {
                let textureRepeatS = 1; // Repeat Width (S)
                let textureRepeatT = 1; // Repeat Height (T)
                let objectUVRate = objectSizeV / objectSizeU; // Height/Width (V/U)
                let textureSTRate = texsize_s / texsize_t; // Width/Height (S/T)
                if (objectUVRate > textureSTRate) {
                    textureRepeatS = 1 // Repeat Width (S)
                    textureRepeatT = textureRepeatS * objectUVRate * textureSTRate // Repeat Height (T)
                }
                else if (objectUVRate < textureSTRate) {
                    textureRepeatT = 1 // Repeat Height (T)
                    textureRepeatS = textureRepeatT * objectUVRate * textureSTRate // Repeat Width (S)
                }
                /* let textureRepeatS = objectSizeU / texsize_s
                let textureRepeatT = objectSizeV / texsize_t
                if (textureRepeatS/textureRepeatT == 1) {
                    textureRepeatS = 1
                    textureRepeatT = 1
                }  */
                texture.repeat.set( textureRepeatS, textureRepeatT );
            }
            texture.name = textureData.id
            return texture
        }
        else {
            //console.warn(`Unknown texture id: ${textureId}`);
            return null
        }
    }

    /**
     * @brief Initializes a material using its ID and related dimensions.
     * @param {String} materialId - The ID of the material.
     * @param {Number} width - Object width for the texture.
     * @param {Number} height - Object height for the texture.
     * @param {Boolean} isPolygon - True if the material is for a polygon.
     * @return {THREE.Material|null} - The initialized material or null.
     */
    initMaterial(materialId, width, height, type) {
        const materialData = this.data.getMaterial(materialId)
        let material = null
        if (materialData) {
            if (type == 'polygon') {
                material = new THREE.MeshBasicMaterial({
                    color: 0xffffff,
                    map: this.initTexture(materialData.textureref, materialData.texlength_s, materialData.texlength_t, width, height), 
                    side: THREE.DoubleSide,
                    specularMap: this.initTexture(materialData.specularref, materialData.texlength_s, materialData.texlength_t, width, height),
                    vertexColors: true
                })
            }
            else if (type == 'curve') {
                material = new THREE.LineBasicMaterial({ color: new THREE.Color(...materialData.color) })
                return material
            }
            else {
                material = new THREE.MeshPhongMaterial({
                     color: new THREE.Color(...materialData.color),
                     specular: new THREE.Color(...materialData.specular),
                     emissive: new THREE.Color(...materialData.emissive),
                     shininess: materialData.shininess,
                     transparent: materialData.transparent,
                     opacity: materialData.opacity,
                     wireframe: materialData.wireframe,
                     flatShading: materialData.shading,
                     map: this.initTexture(materialData.textureref, materialData.texlength_s, materialData.texlength_t, width, height), 
                     side: materialData.twosided? THREE.DoubleSide : THREE.FrontSide,
                     bumpMap: this.initTexture(materialData.bumpref, materialData.texlength_s, materialData.texlength_t, width, height),
                     bumpScale:materialData.bumpscale,
                     specularMap: this.initTexture(materialData.specularref, materialData.texlength_s, materialData.texlength_t, width, height),
                     }) 
             }
            
        }
        else {
            console.warn(`Unknown material id: ${materialId}`);
        }
        if(material) {
            if (!material.wireframe)
                this.materials.push(material)
        }
        return material
    }

    /**
     * @brief Validates a node before processing.
     * @param {Object} node - The node to validate.
     * @return {Boolean} True if the node is valid, otherwise false.
     */
    validateNode(node) {
        if (!node || typeof node.id !== 'string' || !node.type) {
            console.warn(`Invalid node format. Expected a node with valid id and type, got:`, node);
            return false;
        }
        return true;
    }

    /**
     * @brief Loads a node and calls the appropriate function to build the corresponding object.
     * @param {String} nodeId - The ID of the node to load.
     * @param {THREE.Group} group - The parent group to which the node will be added.
     * @param {Array} materials - The materials to apply to the node's children.
     * @param {Boolean} castShadow - Whether the node should cast shadows.
     * @param {Boolean} receiveShadow - Whether the node should receive shadows.
     */
    initGraph(nodeId, group, materials=[], castShadow, receiveShadow) {
        const node = this.data.getNode(nodeId);

        if (!node) {
            console.error(`Node with ID ${nodeId} not found.`);
            return;
        }

        // Validates a node before processing.
        if (!this.validateNode(node)) {
            return;
        }

        // Call a function based on the node type
        if (node.type == 'node') {
            let newGroup = new THREE.Group()
            if(node.id == this.data.rootId) {
                newGroup = group
            }
            else {
                newGroup.name = node.id
                group.add(newGroup)
            }
            if (node.materialIds.length > 0){
                materials = node.materialIds
            }
            if (node.castshadows==true) {
                castShadow = node.castshadows
            }
            if (node.receiveshadows==true) {
                receiveShadow = node.receiveshadows
            }
            for (let i=0; i < node.children.length; i++) {
                let child = node.children[i]
                if (child.type == 'primitive') {
                    if (this.data.primitiveIds.includes(child.subtype)) {
                        newGroup.add(this.buildPrimitive(child, materials, castShadow, receiveShadow))
                    }
                    else {
                        console.warn(`Unknown primitive type: ${child.subtype}`);
                    }
                }
                else if (this.data.lightIds.includes(child.type)) {
                    this.createLight(child)

                }
                else {
                    this.initGraph(child.id, newGroup, materials, castShadow, receiveShadow)
                }
            }
            this.transform(node, newGroup)
        }
        else if (node.type == 'lod') {
            let newGroup = new THREE.Group()
            newGroup.name = node.id
            group.add(newGroup)

            //LOD
            const lod = new THREE.LOD();

            for (let i=0; i < node.nodes.length; i++) {
                let child = node.nodes[i]
                if (child.node.type == 'node') {
                    let lodGroup = new THREE.Group();
                    this.initGraph(child.node.id, lodGroup, materials, castShadow, receiveShadow)
                    lod.addLevel(lodGroup, child.mindist);
                }
                else {
                    console.error(`${node} child is not a node: ${child.type}`)
                }
            }
            
            newGroup.add(lod)
        }
        else if (this.data.gameIds.includes(node.type)) {
            if (node.materialIds.length > 0){
                materials = node.materialIds
            }
            if (node.castshadows==true) {
                castShadow = node.castshadows
            }
            if (node.receiveshadows==true) {
                receiveShadow = node.receiveshadows
            }

            let gameObject = this.initGame(node, materials, castShadow, receiveShadow)

            this.transform(node, gameObject)

            //group.add(gameObject)
        }
        else {
            console.warn(`Unknown node type: ${node.type}`);
        }
    }

    initGame(node, materials=[], castShadow, receiveShadow) {
        if (node.type == 'track') {
            this.track = new MyTrack(this.app, node)
            return this.track
        }
        else if (node.type == 'route') {
            let route
            if(this.routes[node.id]) {
                route = this.routes[node.id]
            }
            else {
                route = new MyRoute(this.app, node)
                this.routes[node.id] = route
            }
            return route
        }
        else { // For game types using 'children'
            let objectGroup = new THREE.Group()
            objectGroup.name=node.id
            for (let i=0; i < node.children.length; i++) {
                let child = node.children[i]
                if (child.type == 'primitive') {
                    if (this.data.primitiveIds.includes(child.subtype)) {
                        objectGroup.add(this.buildPrimitive(child, materials, castShadow, receiveShadow))
                    }
                    else {
                        console.warn(`Unknown primitive type: ${child.subtype}`);
                    }
                }
                else if (this.data.lightIds.includes(child.type)) {
                    this.createLight(child)

                }
                else {
                    this.initGraph(child.id, objectGroup, materials, castShadow, receiveShadow)
                }
            }
            // Create game element object
            if (node.type == 'balloon') {
                let route
                if (node.route) {
                    route = this.initGame(node.route, materials, castShadow, receiveShadow)
                }
                const balloon = new MyBalloon(this.app, objectGroup, route)
                this.balloons[balloon.name]=balloon
                return balloon
            }
            else if (node.type == 'power_up') {
                const powerUp = new MyPowerUp(this.app, node.subtype, objectGroup)
                this.powerUps.push(powerUp)
                return powerUp
            }
            else if (node.type == 'obstacle') {
                const obstacle = new MyObstacle(this.app, objectGroup)
                this.obstacles.push(obstacle)
                return obstacle
            }
        }
    }


     /**
     * @brief Creates a light object from node data.
     * @param {Object} node - The node containing light properties.
     */
    createLight(node) {
        let light;
        let helper
        if (node.type === "pointlight") {
            light = new THREE.PointLight(new THREE.Color(...node.color), node.intensity, node.distance, node.decay);
            light.position.set(...node.position);
            light.castShadow = node.castshadow || false;
            helper = new THREE.PointLightHelper( light, 0.5 )
        } else if (node.type === "spotlight") {
            light = new THREE.SpotLight(new THREE.Color(...node.color), node.intensity, node.distance, THREE.MathUtils.degToRad(node.angle), node.penumbra, node.decay);
            light.position.set(...node.position);
            light.target.position.set(...node.target);
            light.castShadow = node.castshadow || false;
            helper = new THREE.SpotLightHelper( light, 0.5 )
        } else if (node.type === "directionallight") {
            light = new THREE.DirectionalLight(new THREE.Color(...node.color), node.intensity);
            light.position.set(...node.position);
            light.castShadow = node.castshadow || false;
            helper = new THREE.DirectionalLightHelper( light, 0.5 )
        } else {
            console.warn(`Unsupported light type: ${node.type}`);
            return;
        }

        light.name = node.id
        this.lights.push(light)
        this.lightEnablers.push(true)
        this.lastLightEnablers.push(null)
    }

    /**
     * @brief Creates a camera object based on node data.
     * @param {Object} node - The node containing camera properties.
     * @return {THREE.Camera} - The created camera object.
     */
    createCamera(node) {
        let camera;
        if (node.type === "perspective") {
            camera = new THREE.PerspectiveCamera(node.angle, window.innerWidth / window.innerHeight, node.near, node.far);
            camera.position.set(...node.location);
            camera.lookAt(...node.target);
            camera.target = new THREE.Vector3(...node.target)
        } else if (node.type === "orthogonal") {
            camera = new THREE.OrthographicCamera(node.left, node.right, node.top, node.bottom, node.near, node.far);
            camera.position.set(...node.location);
            camera.lookAt(...node.target);
            camera.target = new THREE.Vector3(...node.target)
        } else {
            console.warn(`Unsupported camera type: ${node.type}`);
            return;
        }

        // Adds camera to scene
        this.app.scene.add(camera);
        return camera
    }

    /**
     * @brief Builds a primitive object based on node data.
     * @param {Object} node - The node containing primitive data.
     * @param {Array} materials - The materials to apply to the primitive.
     * @param {Boolean} castShadow - Whether the primitive casts shadows.
     * @param {Boolean} receiveShadow - Whether the primitive receives shadows.
     * @return {THREE.Mesh|null} - The created primitive object or null if unsupported.
     */
    buildPrimitive(node, materials=[], castShadow, receiveShadow) {
        switch (node.subtype) {
            case "cylinder":
                return this.buildCylinder(node.representations[0], materials, castShadow, receiveShadow)
            case "rectangle":
                return this.buildRectangle(node.representations[0], materials, castShadow, receiveShadow)
            case "triangle":
                return this.buildTriangle(node.representations[0], materials, castShadow, receiveShadow)
            case "sphere":
                return this.buildSphere(node.representations[0], materials, castShadow, receiveShadow)
            case "nurbs":
                return this.buildNurbs(node.representations[0], materials, castShadow, receiveShadow)
            case "box":
                return this.buildBox(node.representations[0], materials, castShadow, receiveShadow)
            case "polygon":
                return this.buildPolygon(node.representations[0], materials, castShadow, receiveShadow)
            case "curve":
                return this.buildCurve(node.representations[0], materials, castShadow, receiveShadow)
            case "circle":
                return this.buildCircle(node.representations[0], materials, castShadow, receiveShadow)
            default:
                console.warn(`Unsupported primitive type: ${node.subtype}`)
                return null
        }
    }

    /**
     * @brief Applies transformations to a 3D object based on the node's transformations.
     * @param {Object} node - The node containing transformation data.
     * @param {THREE.Object3D} object - The 3D object to transform.
     */
    transform(node, object) {
        for (let i=0; i < node.transformations.length; i++) {
            let transformation = node.transformations[i]
            switch (transformation.type) {
                case 'T':
                    const translationMatrix = new THREE.Matrix4();
                    translationMatrix.makeTranslation(
                        transformation.translate[0],
                        transformation.translate[1],
                        transformation.translate[2]
                    );
                    object.applyMatrix4(translationMatrix);
                    //object.position.set(...transformation.translate)
                    break
                case 'R':
                    object.rotation.x = THREE.MathUtils.degToRad(transformation.rotation[0])
                    object.rotation.y = THREE.MathUtils.degToRad(transformation.rotation[1])
                    object.rotation.z = THREE.MathUtils.degToRad(transformation.rotation[2])
                    break
                case 'S':
                    object.scale.set(...transformation.scale)
                    break
                default:
                    break
            }
        }
        
    }

    /**
     * @brief Builds a cylinder geometry with specified parameters.
     * @param {Object} node - Contains parameters for the cylinder (e.g., radius, height).
     * @param {Array} materials - Array of materials to apply to the cylinder.
     * @param {Boolean} castShadow - Whether the cylinder should cast shadows.
     * @param {Boolean} receiveShadow - Whether the cylinder should receive shadows.
     * @return {THREE.Mesh} The created cylinder mesh.
     */
    buildCylinder(node, materials, castShadow, receiveShadow) {
        const material = this.initMaterial(materials[0])
        
        // Default values for optional attributes
        const capsClose = node.capsclose !== undefined ? !node.capsclose : false;
        const thetaStart = node.thetaStart !== undefined ? THREE.MathUtils.degToRad(node.thetaStart) : 0.0;
        const thetaLength = node.thetaLength !== undefined ? (node.thetaLength !== 2*Math.PI ? THREE.MathUtils.degToRad(node.thetaLength) : node.thetaLength) : 2 * Math.PI;
    
        let cylinder = new THREE.CylinderGeometry(
            node.top,             // Radius at the top
            node.base,            // Radius at the base
            node.height,          // Height of the cylinder
            node.slices,          // Number of radial segments
            node.stacks,          // Number of height segments
            capsClose,           // Open ended
            thetaStart,          // Start angle for the first segment
            thetaLength,          // The central angle of the circular sector
            node.distance
        );
        let cylinderMesh = new THREE.Mesh(cylinder, material);
        cylinderMesh.castShadow=castShadow || false
        cylinderMesh.receiveShadow=receiveShadow || false
        return cylinderMesh
    }

    /**
     * @brief Builds a rectangle geometry with specified parameters.
     * @param {Object} node - Contains parameters for the rectangle (e.g., width, height).
     * @param {Array} materials - Array of materials to apply to the rectangle.
     * @param {Boolean} castShadow - Whether the rectangle should cast shadows.
     * @param {Boolean} receiveShadow - Whether the rectangle should receive shadows.
     * @return {THREE.Mesh} The created rectangle mesh.
     */
    buildRectangle(node, materials, castShadow, receiveShadow) {
        const width = Math.abs(node.xy1[0]) + Math.abs(node.xy2[0])
        const height = Math.abs(node.xy1[1]) + Math.abs(node.xy2[1])
        const material = this.initMaterial(materials[0], width, height)

        let rectangle = new THREE.PlaneGeometry(width, height, node.parts_x, node.parts_y);
        let rectangleMesh = new THREE.Mesh(rectangle, material);
        rectangleMesh.castShadow=castShadow || false
        rectangleMesh.receiveShadow=receiveShadow || false
        return rectangleMesh
    }

    /**
     * @brief Builds a triangle geometry with specified parameters.
     * @param {Object} node - Contains parameters for the triangle (e.g., vertices).
     * @param {Array} materials - Array of materials to apply to the triangle.
     * @param {Boolean} castShadow - Whether the triangle should cast shadows.
     * @param {Boolean} receiveShadow - Whether the triangle should receive shadows.
     * @return {THREE.Mesh} The created triangle mesh.
     */
    buildTriangle(node, materials, castShadow, receiveShadow) {
        const material = this.initMaterial(materials[0])
    
        // Get the three vertices from the node's attributes
        const vertex1 = new THREE.Vector3(...node.xyz1);
        const vertex2 = new THREE.Vector3(...node.xyz2);
        const vertex3 = new THREE.Vector3(...node.xyz3);

        // Create a BufferGeometry for the triangle
        let geometry = new THREE.BufferGeometry();
        let vertices = new Float32Array([
            vertex1.x, vertex1.y, vertex1.z,
            vertex2.x, vertex2.y, vertex2.z,
            vertex3.x, vertex3.y, vertex3.z
        ]);

        // Add vertices to the geometry
        geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
        geometry.setIndex([0, 1, 2]);
        geometry.computeVertexNormals();

        const triangleMesh = new THREE.Mesh(geometry, material);
        triangleMesh.castShadow=castShadow || false
        triangleMesh.receiveShadow=receiveShadow || false
        return triangleMesh
    }
    
    /**
     * @brief Builds a sphere geometry with specified parameters.
     * @param {Object} node - Contains parameters for the sphere (e.g., radius, segments).
     * @param {Array} materials - Array of materials to apply to the sphere.
     * @param {Boolean} castShadow - Whether the sphere should cast shadows.
     * @param {Boolean} receiveShadow - Whether the sphere should receive shadows.
     * @return {THREE.Mesh} The created sphere mesh.
     */
    buildSphere(node, materials, castShadow, receiveShadow) {
        const width = 2*Math.PI*node.radius
        const height = Math.PI*node.radius
        const material = this.initMaterial(materials[0], width, height)
        
        // Default values for optional attributes
        const thetaStart = node.thetastart !== 0.0 ? THREE.MathUtils.degToRad(node.thetastart) : 0.0;
        const thetaLength = node.thetalength !== Math.PI ? (node.thetalength !== Math.PI ? THREE.MathUtils.degToRad(node.thetalength) : node.thetalength) : Math.PI;
        const phiStart = node.phistart !== 0.0 ? THREE.MathUtils.degToRad(node.phistart) : 0.0;
        const phiLength = node.philength !== 2 * Math.PI ? THREE.MathUtils.degToRad(node.philength) : node.phiLength;
    
        let sphere = new THREE.SphereGeometry(
            node.radius,        // Radius of the sphere
            node.slices,        // Width segments (slices)
            node.stacks,        // Height segments (stacks)
            phiStart,          // Start angle for vertical (phi) segments
            phiLength,          // The central angle for vertical segments
            thetaStart,        // Start angle for horizontal (theta) segments
            thetaLength       // The central angle for horizontal segments
        );
        let sphereMesh = new THREE.Mesh(sphere, material);
        sphereMesh.castShadow=castShadow || false
        sphereMesh.receiveShadow=receiveShadow || false
        return sphereMesh
    }

    /**
     * @brief Builds a NURBS geometry with specified parameters.
     * @param {Object} node - Contains parameters for the NURBS surface (e.g., degree, control points).
     * @param {Array} materials - Array of materials to apply to the NURBS surface.
     * @param {Boolean} castShadow - Whether the NURBS surface should cast shadows.
     * @param {Boolean} receiveShadow - Whether the NURBS surface should receive shadows.
     * @return {THREE.Mesh} The created NURBS surface mesh.
     */
    buildNurbs(node, materials, castShadow, receiveShadow) {
        const material = this.initMaterial(materials[0])
    
        // Extract NURBS properties from node
        const degreeU = node.degree_u;
        const degreeV = node.degree_v;
        const samplesU = node.parts_u;
        const samplesV = node.parts_v;
    
        // Convert control points into the required structure
        let controlPoints = []
        let controlPointsHelper = []
        let count = 0;
        for(let i=0; i<node.controlpoints.length; i++) {
            controlPointsHelper.push([node.controlpoints[i][0], node.controlpoints[i][1], node.controlpoints[i][2], 1])
            if(count === degreeV) {
                controlPoints.push(controlPointsHelper)
                count=0
                controlPointsHelper = []
            }
            else {
                count += 1
            }
        }

        // Instantiate MyNurbsBuilder and create the NURBS surface mesh
        const nurbsBuilder = new MyNurbsBuilder(this.app);
        const nurbsMesh = nurbsBuilder.build(controlPoints, degreeU, degreeV, samplesU, samplesV, material);
        nurbsMesh.castShadow=castShadow || false
        nurbsMesh.receiveShadow=receiveShadow || false
        return nurbsMesh
    }

    /**
     * @brief Builds a box geometry with specified parameters.
     * @param {Object} node - Contains parameters for the box (e.g., dimensions, segments).
     * @param {Array} materials - Array of materials to apply to the box.
     * @param {Boolean} castShadow - Whether the box should cast shadows.
     * @param {Boolean} receiveShadow - Whether the box should receive shadows.
     * @return {THREE.Mesh} The created box mesh.
     */
    buildBox(node, materials, castShadow, receiveShadow) {        
        // Calculate width, height, and depth from xyz1 and xyz2 coordinates
        const width = Math.abs(node.xyz2[0] - node.xyz1[0]);
        const height = Math.abs(node.xyz2[1] - node.xyz1[1]);
        const depth = Math.abs(node.xyz2[2] - node.xyz1[2]);

        const material = this.initMaterial(materials[0], width, height)
    
        // Use default segments if parts_x, parts_y, or parts_z are undefined
        const segmentsX = node.parts_x !== undefined ? node.parts_x : 1;
        const segmentsY = node.parts_y !== undefined ? node.parts_y : 1;
        const segmentsZ = node.parts_z !== undefined ? node.parts_z : 1;
    
        let box = new THREE.BoxGeometry(width, height, depth, segmentsX, segmentsY, segmentsZ);
        let boxMesh = new THREE.Mesh(box, material);
        
        // Calculate the center position (midpoint between xyz1 and xyz2)
        const centerX = (node.xyz1[0] + node.xyz2[0]) / 2;
        const centerY = (node.xyz1[1] + node.xyz2[1]) / 2;
        const centerZ = (node.xyz1[2] + node.xyz2[2]) / 2;
        boxMesh.position.set(centerX, centerY, centerZ);
        
        boxMesh.castShadow=castShadow || false
        boxMesh.receiveShadow=receiveShadow || false
        return boxMesh
    }

    /**
     * @brief Builds a polygon geometry with specified parameters.
     * @param {Object} node - Contains parameters for the polygon (e.g., radius, stacks, slices).
     * @param {Array} materials - Array of materials to apply to the polygon.
     * @param {Boolean} castShadow - Whether the polygon should cast shadows.
     * @param {Boolean} receiveShadow - Whether the polygon should receive shadows.
     * @return {THREE.Mesh} The created polygon mesh.
     */
    buildPolygon(node, materials, castShadow, receiveShadow) {
        let vertices = [];
        let indices = [];
        let normals = [];
        let colors = [];
        let tex_points = [];
        let color_c = new THREE.Vector3(node.color_c[0], node.color_c[1], node.color_c[2])
        let color_p = new THREE.Vector3(node.color_p[0], node.color_p[1], node.color_p[2])

        for (let stack=0; stack <= node.stacks; stack++) {
            for (let slice=1; slice <= node.slices; slice++) {
                if (stack==0) {
                    vertices.push(0, 0, 0)
                    normals.push(0, 1, 0)
                    let color = new THREE.Vector3().lerpVectors(color_c, color_p, stack/node.stacks)
                    colors.push(color.x, color.y, color.z)
                    tex_points.push(0.5, 0.5)
                    break
                }
                let angle = (2*Math.PI * slice) / node.slices
                let x = ((stack*node.radius)/node.stacks) * Math.cos(angle)
                let z = ((stack*node.radius)/node.stacks) * Math.sin(angle)
                vertices.push(x, 0, z);
                normals.push(0, 1, 0);
                let color = new THREE.Vector3().lerpVectors(color_c, color_p, stack/node.stacks)
                colors.push(color.x, color.y, color.z)
                const u = 0.5 + x / (2 * node.radius);
                const v = 0.5 + z / (2 * node.radius);
                tex_points.push(u, v)

                //Indices
                if (stack == 1) {
                    if (slice == 2) {
                        indices.push(0, 1, 2)
                    }
                    else if (slice == node.slices) {
                        indices.push(0, slice-1, slice)
                        indices.push(0, 1, slice)
                    }
                    else if (slice > 2) {
                        indices.push(0, slice-1, slice)
                    }
                }
                else {
                    if (slice > 1) {
                        let s = slice + node.slices*(stack-1)
                        indices.push(s, s-1, s-1-node.slices)
                        indices.push(s, s-1-node.slices, s-node.slices)
                        if (slice == node.slices) {
                            indices.push(s-node.slices+1, s, s-node.slices)
                            indices.push(s-node.slices, s-node.slices+1, s+1-2*node.slices)
                        }
                    }
                }
            }
        }

        // Set geometry attributes
        const geometry = new THREE.BufferGeometry();
        geometry.setIndex( indices );
        geometry.setAttribute( 'position', new THREE.Float32BufferAttribute( vertices, 3 ) );
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geometry.computeVertexNormals()
        geometry.setAttribute('uv', new THREE.Float32BufferAttribute(tex_points, 2));
        
        const material = this.initMaterial(materials[0], node.radius, node.radius, 'polygon')
        const polygonMesh = new THREE.Mesh(geometry, material)
        
        polygonMesh.castShadow=castShadow || false
        polygonMesh.receiveShadow=receiveShadow || false
        return polygonMesh
    }


    /**
     * @brief Builds a curve geometry with specified parameters.
     * @param {Object} node - Contains parameters for the curve (e.g., control points).
     * @param {Boolean} castShadow - Whether the vurve should cast shadows.
     * @param {Boolean} receiveShadow - Whether the curve should receive shadows.
     * @return {THREE.Line} The created curve object.
     */
    buildCurve(node, materials, castShadow, receiveShadow) {  
        let material
        if (materials!=[]) {
            material = this.initMaterial(materials[0], null, null, 'curve')
        }
        else {
            material = new THREE.LineBasicMaterial( { color: 0xFF0000 } )
        }
        let points = []    
        
        for ( let i in node.controlpoints) {
            points.push(new THREE.Vector3(node.controlpoints[i][0],node.controlpoints[i][1],node.controlpoints[i][2]))
        }

        const curve = new THREE.CatmullRomCurve3( points, node.isclosed )
    
        const sampledPoints = curve.getPoints( node.numpoints );
    
        const curveGeometry = new THREE.BufferGeometry().setFromPoints( sampledPoints )
    
        let lineObj = new THREE.Line( curveGeometry, material )
    
        lineObj.castShadow=castShadow || false
        lineObj.receiveShadow=receiveShadow || false
        return lineObj
    }

    /**
     * @brief Builds a circle geometry with specified parameters.
     * @param {Object} node - Contains parameters for the circle (e.g., radius, segments).
     * @param {Array} materials - Array of materials to apply to the circle.
     * @param {Boolean} castShadow - Whether the circle should cast shadows.
     * @param {Boolean} receiveShadow - Whether the circle should receive shadows.
     * @return {THREE.Mesh} The created circle mesh.
     */
    buildCircle(node, materials, castShadow, receiveShadow) {
        const width = 2*node.radius
        const height = 2*node.radius
        const material = this.initMaterial(materials[0], width, height)
        
        // Default values for optional attributes
        const thetaStart = node.thetastart !== 0.0 ? THREE.MathUtils.degToRad(node.thetastart) : 0.0;
        const thetaLength = node.thetalength !== 2 * Math.PI ? (node.thetalength !== 2*Math.PI ? THREE.MathUtils.degToRad(node.thetalength) : node.thetalength) : 2 * Math.PI;
    
        let circle = new THREE.CircleGeometry(
            node.radius,
            node.slices,
            thetaStart,
            thetaLength
        )
        let circleMesh = new THREE.Mesh(circle, material);
        circleMesh.castShadow=castShadow || false
        circleMesh.receiveShadow=receiveShadow || false
        return circleMesh
    }
}

export { MySceneRender };
