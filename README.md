# SGI (Sistemas Gráficos Interativos) 2024/2025

## Group T07G02

| Name             | Number    | GitHub             |
| ---------------- | --------- | ------------------ |
| Alexandre Santos | 202108671 | [AlexTrofalealeo](https://github.com/AlexTrofalealeo) |
| Pedro Plácido    | 202107987 | [PedroBasilioPlacido](https://github.com/PedroBasilioPlacido) |

----

This repository contains the practical assignments for the **Interactive Graphics Systems (SGI)** course in the **Master's in Informatics and Computing Engineering (MEIC)** at **FEUP (Faculdade de Engenharia da Universidade do Porto)**, academic year 2024/2025.

The projects focus on building interactive 3D graphics applications in the browser using **Three.js**, progressively introducing core computer graphics concepts: scene graphs, geometric modeling, lighting, textures, parsers, shaders, animations, collision detection, and game development.

----

## Projects

### [TP1 - ThreeJS Basics](tp1) _(Grade: 18.3/20)_

**Introductory Application in Three.js**

This first assignment introduces the fundamentals of Three.js by building an interactive 3D scene. The project explores the architecture of a Three.js application, creation of geometries from primitives, object grouping and hierarchical transformations, material and lighting configuration, and GUI-based scene control.

**Key Features:**
- **Scene Composition**: Room environment with floor, walls, ceiling, and furniture (table, chairs, sofa, TV stand)
- **Geometric Modeling**: Primitives (boxes, cylinders, spheres), NURBS surfaces (cake, spiral spring), and custom geometries (newspaper, candle, bottles)
- **Characters**: FC Porto mascots (Draco and Viena) and a jar with flowers
- **Lighting System**: Multiple light types (ambient, point, spot, directional) with individual GUI toggles
- **Shadows**: Realistic shadow casting from spotlight onto objects
- **Textures**: Wood, fabric, images, and custom textures applied to objects
- **GUI Interface**: gui controls for camera positioning, light toggling, and object properties

**Technologies:** Three.js, JavaScript

---

### [TP2 - Scene Parser & JSON-driven Rendering](tp2) _(Grade: 19.7/20)_

**JSON-based Scene Description and Rendering Engine**

This project implements a complete parser-driven rendering pipeline. A custom JSON scene description format (YASF) is parsed by a built-in parser (`MyFileReader` + `MySceneData`), and the scene is rendered by a custom engine (`MySceneRender`) that builds the Three.js scene graph dynamically.

**Key Features:**
- **Parser Architecture**: `MyFileReader` loads and validates JSON scene files; `MySceneData` stores and organizes all scene components (globals, textures, materials, cameras, lights, nodes, primitives)
- **Scene Rendering Engine**: `MySceneRender` dynamically constructs the Three.js scene from parsed data, supporting:
  - Global settings (background, fog, ambient, skybox)
  - Multiple camera types (perspective, orthogonal)
  - Light types (point, spot, directional) with shadows
  - Geometric primitives (cylinder, rectangle, triangle, sphere, box, NURBS, polygon, 3D models)
  - Hierarchical scene graph with transformations (translate, rotate, scale)
  - Level of Detail (LOD) support for performance optimization
- **Advanced Texturing**: Standard textures, video textures (TV screen), bump mapping (t-shirts), and MipMap generation (wall textures)
- **Custom Scene**: FC Porto dressing room (Balneário do Estádio do Dragão) featuring:
  - 20 benches, 20 cabinets, 20 personalized t-shirts
  - TV with video texture, trophy (NURBS), 17 water bottles (LOD), 10 balls
  - Galeno avatar (Mii-style), skybox, 4 walls, floor, ceiling, polygon
- **GUI Interface**: gui controls for material mode, camera selection, light toggling, video controls, and MipMap filter adjustment

**Technologies:** Three.js, JavaScript, JSON (YASF format), custom parser/renderer

---

### [TP3 - 3D Hot Air Balloon Racing Game](tp3) _(Grade: 19.3/20)_

**Interactive 3D Game with YASF Scene Description**

The final project extends the parser/renderer architecture into a complete 3D game: a hot air balloon race where the player competes against AI-controlled balloons on a track with power-ups and obstacles.

**Key Features:**
- **Game Mechanics**:
  - Player-controlled balloon (WS keys for altitude control)
  - AI opponent balloon following a predefined route
  - Track defined by control points (Catmull-Rom splines)
  - 4 power-up types: Freeze, Speed Boost, Delay, Untouchable
  - 3 obstacle types: Walls, Towers, Birds (animated)
  - Collision detection: obstacle, power-up, balloon-balloon, out-of-bounds
- **Graphics Techniques**:
  - **Shaders**: Custom vertex/fragment shaders for obstacle animation, power-up pulsating effects, and bass-relief outdoor terrain
  - **Keyframe Animation**: Smooth interpolation for balloon movement along routes
  - **Picking**: Raycaster-based selection for menu interaction
  - **Particle System**: Fireworks effect on victory
  - **Spritesheets**: Text rendering for menus and HUD
- **Scene Description**: Extended YASF format with game-specific elements (track, route, balloons, power-ups, obstacles, outdoors)
- **Game States**: Initial menu → Balloon selection → Start countdown → Race → End menu
- **Custom Objects**: Balloons with dynamic envelopes, animated birds, power-up geometries, outdoor terrain with shader-based relief

**Technologies:** Three.js, JavaScript, GLSL shaders, YASF parser, gui, custom game engine

----

## Repository Structure

```
.
├── tp1/                    # Three.js basics - static scene with GUI
│   ├── *.js                # Application, contents, NURBS, GUI, DRACO loader
│   ├── textures/           # Scene textures
│   └── screenshots/        # Project screenshots
├── tp2/                    # Parser + JSON-driven scene rendering
│   ├── parser/             # MyFileReader, MySceneData
│   ├── scenes/             # JSON scene definitions + textures
│   └── screenshots/        # Project screenshots
├── tp3/                    # 3D Hot air balloon racing game
│   ├── game/               # Game logic (balloon, obstacle, powerup, track, route)
│   ├── parser/             # Extended MyFileReader, MySceneData
│   ├── shaders/            # GLSL vertex/fragment shaders
│   ├── scenes/             # Game scene JSON + textures
│   └── screenshots/        # Game screenshots
└── README.md               # This file
```
