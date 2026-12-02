# SGI 2024/2025 - TP3

## Group T07G02

| Name             | Number    | GitHub             |
| ---------------- | --------- | ------------------ |
| Alexandre Santos | 202108671 | [AlexTrofalealeo](https://github.com/AlexTrofalealeo) |
| Pedro Plácido    | 202107987 | [PedroBasilioPlacido](https://github.com/PedroBasilioPlacido) |

----

## Project Information

The aim of this project is to develop a small 3D game featuring a race in a hot air balloon controlled by the user, while other balloons and flying objects move autonomously in the scene. The development utilizes the YASF language to streamline the process. 

![demonstration of the game](./screenshots/game.png)

## Topics

#### Game Requisites

- [Game Elements](#game-elements)
    - [Basic](#basic)
    - [Balloons](#balloons)
    - [PowerUps](#powerUps)
    - [Obstacles](#obstacles)
    - [Outdoors](#outdoors)
    - [Scenario](#scenario)
- [Techniques](#techniques)
    - [Picking](#picking)
    - [Keyframe Animation](#keyframe-animation)
    - [Collision Detection](#collision-detetion)
    - [Text and Spritesheets](#text-sprites)
    - [Shaders](#shaders)
    - [Particles](#particles)
- [Interactions](#interactions)
    - [Initial Menu](#initial-menu)
    - [Balloon Menu](#balloon-menu)
    - [Start Menu](#balloon-menu)
    - [End Menu](#end)

## Game Requisites

<a id="game-elements"></a>
### 1. Game Elements

<a id="basic"></a>
#### 1. Basics

The game centers around the user's balloon and a computer-controlled balloon competing on a track with power-ups and obstacles. 

#### 2. Balloons

To comply with the guidelines the baloons  as controlled using "WS" key on the keyboar.

![Balloon example](./screenshots/balloon.png)

<a id="powerUps"></a>

#### 3. PowerUps

In the game we have four types of powerUps:

1. Freeze

![freeze](./screenshots/freeze.png)

2. Speed

![speed](./screenshots/arrow.png)

3. Delay

![delay](./screenshots/clock.png)

4. Untouchable

![eye](./screenshots/untouchable.png)

<a id="obstacles"></a>

#### 4. Obstacles

In the game there are three types of obstacles:

1. Walls

![wall](./screenshots/wall.png)

2. Tower

![tower](./screenshots/tower.png)

3. Bird

![bird](./screenshots/bird.png)


<a id="outdoors"></a>

#### 5. Outdoors

![Outdoor example](./screenshots/outdoors.png)

<a id="scenario"></a>

#### 6. Scenario

![Scene](./screenshots/scenario.png)


<a id="techniques"></a>
### 2. Techniques

<a id="picking"></a>
#### 1. Picking

Picking was made and utilized in the following occasions:

- Raycaster for picking selection

<a id="keyfame-animation"></a>
#### 2. Keyframe Animation

We utilized smooth interpolation.

<a id="collision-detection"></a>
#### 3. Collision Detection

It handles 4 types of collisions:

1. Obstacles collision

2. PowerUp collision

3. Balloon collision

4. Out of road

<a id="text-sprites"></a>
#### 4. Spritesheets

We used spritesheets on the menus and helping text.

<a id="shaders"></a>
#### 5. Shaders

Shaders were used to:

- Obstacles Animations

- Power ups

- Bass-relief three dimantional outdoor display


<a id="particles"></a>
#### 6. Particles

The particle system was integrated into the project for:

- Winning game fireworks

![fireworks](./screenshots/fireworks.png)

<a id="interactions"></a>
### 3. Interactions

<a id="Initial Menu"></a>
#### 1. Initial Menu

![menu](./screenshots/menu.png)

<a id="Balloon Menu"></a>
#### 2. Balloon Menu 

![balloon menu](./screenshots/select_balloon_menu.png)

<a id="Start Menu"></a>
#### 3. Start Menu

![start menu](./screenshots/start.png)

<a id="End Menu"></a>
#### 4. End Menu

![end menu](./screenshots/endmenu.png)
