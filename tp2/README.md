# sgi-tp2-base

## Group T07G02

| Name             | Number    | GitHub             |
| ---------------- | --------- | ------------------ |
| Alexandre Santos | 202108671 | [AlexTrofalealeo](https://github.com/AlexTrofalealeo) |
| Pedro Plácido    | 202107987 | [PedroBasilioPlacido](https://github.com/PedroBasilioPlacido) |

# Project Information

Our project's objective was to create a THREE.js scene based on a parser (given) and a configuration file.

The inspiration for the project was the dressing room of FcPorto inside Estádio do Dragão. 

Inspiration:

![balneario](screenshots/balneario.jpg)

The end result was:

![overview](screenshots/overview.png)

#### Code Organization

- [Parser](#parser)
  - [MyFileReader](#myfilereader)
  - [MySceneData](#myscenedata)
- [Render](#render)
- [Objects](#objects)
- [GUI Interface](#gui-interface)

#### Controls

- [Material Controls](#material-controls)
- [Camera Controls](#camera-controls)
- [Light Controls](#light-controls)
- [Video Controls](#video-controls)
- [MipMap Controls](#mipmap-controls)

#### Other

- [Example Photos](#example-photos)

---

## Code Organization

To keep the project organized and easy to understand, it is divided into files that represent different functionalities:


---

### Parser

#### MyFileReader

The MyFileReader class is a utility for loading and parsing JSON files containing scene data for 3D rendering. Its main purpose is to import, validate, and process hierarchical scene structures, extracting components like global settings, textures, materials, cameras, nodes, transformations, and lights. The parsed data is stored in a MySceneData object for use in rendering a graphics the `three.js` engine.

The class ensures data consistency through robust validation methods, detects errors in the JSON structure, and provides clear debugging messages. It uses a flexible parsing mechanism that dynamically adapts to different element types based on predefined descriptors. After successfully loading the data, a callback function is triggered, enabling seamless integration into external applications.

In summary, this file serves as a bridge between raw JSON scene definitions and their use in 3D rendering, facilitating the creation of complex and well-structured visual scenes.

#### MySceneData

The MySceneData class is responsible for storing, organizing, and validating all the data necessary for a 3D scene. It acts as a container for global settings, textures, materials, cameras, lights, nodes, and geometric primitives, ensuring that all components are structured correctly and consistently.

The class uses predefined descriptors to validate the attributes of each scene element, preventing errors such as duplicate IDs or invalid values. It supports various scene components, including perspective and orthogonal cameras, multiple light types (e.g., spotlights, point lights), and geometric primitives like rectangles, spheres and polygons.

Its primary goal is to provide a robust and consistent framework for managing scene data, which can then be used by rendering applications or 3D engines to create and display complex visual environments.

### Render

The MySceneRender class is a framework for managing and rendering a 3D scene using the three.js library. It processes scene data to dynamically create and render environments. The class initializes the scene by setting up global configurations such as background color, fog, ambient lighting, and skybox. It handles various light types (point, spot, directional) and configures cameras, including both perspective and orthographic types.

Additionally, the class builds and renders geometric objects like cylinders, spheres, boxes, triangles, NURBS surfaces, and polygons. It applies transformations such as translation, rotation, and scaling to these objects and dynamically integrates them into the scene graph. It also supports texture management, including loading standard and video textures, as well as creating mipmaps for advanced rendering.

By constructing and validating a dynamic scene graph, the MySceneRender class ensures that all elements, from primitive objects to advanced features like Level of Detail (LOD), are correctly added to the scene. Its purpose is to serve as a bridge between raw scene data and a fully rendered 3D environment, offering flexibility and precision in creating interactive and visually appealing 3D applications.

### Objects

Our scene has:
- 20 benches 
- 1 table 
- 1 tv
  - We used video texture to create a tv effect
- 20 cabinets 
- 20 t-shirts
  - We used bump textures to give depth to the texture
- 1 trophy
  - We used Nurbs to recriate the curvature of the trophy
- 17 water bottles
  - To minimize the complexity of watter bottles objects we used LODs
- 10 balls and 1 with wireframe material 
- 1 point light, 2 spot light, 1 tv light 
- 4 walls 
  - In front wall we used MipMaps to minimize the complexity of the texture
- 1 floor and 1 ceiling
- 1 polygon
- 1 galeno (Mii inspired avatar representing the FcPorto player called Galeno)
- skybox


### GUI Interface

The MyGuiInterface class customizes the graphical user interface (GUI) for a 3D application using the lil-gui library. It serves as an interactive tool for managing and adjusting scene elements, providing users with a user-friendly interface to control aspects of the application dynamically.

![gui](screenshots/gui.png)

#### Material Controls

Creates a GUI folder for materials, allowing users to select between wireframe or fill polygonal mode.

#### Camera Controls

Creates a GUI folder for cameras, allowing users to select the active camera from a list and adjust its position dynamically.

#### Light Controls

Adds a folder to toggle all scene lights on or off and manage individual light sources by enabling or disabling them interactively.

#### Video Controls

Adds controls for video textures, such as muting or unmuting the audio of video-based textures in the scene.

#### MipMap Controls

Provides a folder to modify texture filtering options (minification and magnification filters) for mipmapped textures. Updates are applied in real-time when filters are adjusted.

### Other

#### Example Photos

![overview2](screenshots/overview2.png)

![overview3](screenshots/overview3.png)

![skybox](screenshots/skybox.png)