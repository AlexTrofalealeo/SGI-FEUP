/**
 * @file MyTrack.js
 * @class MyTrack
 * @desc Representation of a 3D Track.
 */

import * as THREE from 'three';

/**
 * @class
 * @classdesc Creates a 3D Track object.
 */

class MyTrack extends THREE.Object3D {

     /**
     * Constructs the Track object.
     * @constructor
     * @param {MyApp} app - The main application object.
     * @param {MySceneData.Object} node - The Track's node.
     */ 
    constructor(app, node) {
        super()
        this.name = "track"
        this.app = app
        this.controlpoints = node.controlpoints
        this.castShadow = node.castshadows
        this.receiveShadow = node.receiveshadows
        this.width = 30

        this.init()
    }

    init() {
        this.trackMesh = this.buildTrack();
        //this.trackMesh = this.createCurveObjects(this.controlpoints);

        this.startPoint = new THREE.Object3D()
        this.startPoint.position.set(...this.controlpoints[0])

        this.add(this.trackMesh, this.startPoint)

        const box = new THREE.BoxGeometry(this.width, 20, 1)
        this.finishLine = new THREE.Mesh(box, new THREE.MeshPhongMaterial({color: "#000000"}))
        this.finishLine.position.copy(this.startPoint.position)
        this.finishLine.position.y+=10
        this.finishLine.visible=false
        this.finishLine.active = true

        this.boundingBox = new THREE.Box3().setFromObject(this.finishLine);
        this.boxHelper = new THREE.BoxHelper(this.finishLine, 0x0000ff);

        this.add(this.finishLine)
    }

    createCurveObjects(controlPoints) {
        const material = new THREE.MeshPhongMaterial({
            color: "#666666",
            side: THREE.DoubleSide,
        });
        const centerCurve = new THREE.CatmullRomCurve3(
            controlPoints.map((p) => new THREE.Vector3(...p)),
            true
        );

        let geometry = new THREE.TubeGeometry(
          centerCurve,
          100,
          this.width,
          3 ,
          true
        );
        let mesh = new THREE.Mesh(geometry, material);
    
        let points = centerCurve.getPoints(100);
        let bGeometry = new THREE.BufferGeometry().setFromPoints(points);
    
        // Create the final object to add to the scene
        let line = new THREE.Line(bGeometry, new THREE.LineBasicMaterial( { color: 0xFFFFFF } ) );

        let curve = new THREE.Group();

        curve.add(mesh);
        curve.add(line);

        curve.rotateZ(Math.PI);
        curve.scale.set(1, 0.2, 1);
    
        return curve
      }

    generateOffsetPoints(controlPoints, width, numPoints = 1000) {
        // Create the centerline curve
        const centerCurve = new THREE.CatmullRomCurve3(
            controlPoints.map((p) => new THREE.Vector3(...p)),
            true // Closed curve
        );

        // Display centerline (JUST A HELPER TO REMOVED IN THE FUTURE)
        this.flightpath = new THREE.Line( 
            new THREE.BufferGeometry().setFromPoints( centerCurve.getPoints( numPoints ) ), 
            new THREE.LineBasicMaterial( { color: 0xFFFFFF } ) 
        )
        this.flightpath.position.set(0, 0.05, 0)
        this.add(this.flightpath)
    
        const leftPoints = [];
        const rightPoints = [];
    
        // Get track border points
        for (let t = 0; t <= 1; t += 1 / numPoints) {
            const centerPoint = centerCurve.getPoint(t);
            const tangent = centerCurve.getTangent(t).normalize();
            const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    
            // Border points
            const leftPoint = centerPoint.clone().add(normal.clone().multiplyScalar(width / 2));
            const rightPoint = centerPoint.clone().sub(normal.clone().multiplyScalar(width / 2));
    
            leftPoints.push(leftPoint);
            rightPoints.push(rightPoint);
        }
    
        return { leftPoints, rightPoints, centerCurve };
    }
    

    buildTrack() {
        const { leftPoints, rightPoints } = this.generateOffsetPoints(this.controlpoints, this.width);
    
        const vertices = [];
        const indices = [];
        const uvs = [];
        const normals = [];
        const colors = [];

        const blue = new THREE.Color(0x0000ff);
        const white = new THREE.Color(0xffffff);
    
        // Build vertices for the track
        for (let i = 0; i < leftPoints.length; i++) {
            const left = leftPoints[i];
            const right = rightPoints[i];
    
            vertices.push(left.x, left.y, left.z);
            vertices.push(right.x, right.y, right.z);
    
            normals.push(0, -1, 0); // Flat track, normals point up
            normals.push(0, -1, 0);
    
            uvs.push(0, i / leftPoints.length); // UV for left
            uvs.push(1, i / rightPoints.length); // UV for right

            const blockSize = 3;
            if (i < blockSize || i > leftPoints.length - blockSize - 1) { // Alternate colors for finish line
                //const color = (i < blockSize-1 || i > leftPoints.length - blockSize ) ? blue : white;
                /* colors.push(color.r, color.g, color.b); // Left vertex
                colors.push(color.r, color.g, color.b); // Right vertex */
                const color1 = ( i % 2 == 0 ) ? blue : white;
                const color2 = ( i % 2 == 0 ) ? white : blue;
                colors.push(color1.r, color1.g, color1.b); // Left vertex
                colors.push(color2.r, color2.g, color2.b); // Right vertex
            } 
            else { // Default color for the rest of the track
                const gray = new THREE.Color(0x666666);
                colors.push(gray.r, gray.g, gray.b); // Left vertex
                colors.push(gray.r, gray.g, gray.b); // Right vertex
            }
        }
    
        // Create indices for quads (two triangles per quad)
        for (let i = 0; i < leftPoints.length; i++) {
            if(i==leftPoints.length-1) {
                const a = 2 * i;
                const b = 2 * i + 1;
                const c = 0;
                const d = 1;

                // Triangle 1
                indices.push(a, b, d);
        
                // Triangle 2
                indices.push(a, d, c);
            }
            else {
                const a = 2 * i;
                const b = 2 * i + 1;
                const c = 2 * i + 2;
                const d = 2 * i + 3;
        
                // Triangle 1
                indices.push(a, b, d);
        
                // Triangle 2
                indices.push(a, d, c);
            }
            
        }
    
        // Create the BufferGeometry
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
        geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geometry.setIndex(indices);
    
        // Create the material
        const material = new THREE.MeshPhongMaterial({
            vertexColors: true,
            side: THREE.DoubleSide,
        });
    
        // Create the mesh
        const trackMesh = new THREE.Mesh(geometry, material);
        trackMesh.castShadow = this.castShadow;
        trackMesh.receiveShadow = this.receiveShadow;
    
        return trackMesh;
    }
    
    
    
} 
export { MyTrack };