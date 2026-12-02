# SGI 2024/2025 - TP1

## Group T07G02

| Name             | Number    | GitHub             |
| ---------------- | --------- | ------------------ |
| Alexandre Santos | 202108671 | [AlexTrofalealeo](https://github.com/AlexTrofalealeo) |
| Pedro Plácido    | 202107987 | [PedroBasilioPlacido](https://github.com/PedroBasilioPlacido) |

----
## Project information

# Project TP1: Introductory Application in Three.js

## Description

This project is an interactive graphical application developed as part of a practical assignment for the Computer Graphics course (M.EIC - 2024/2025). The goal is to explore fundamental 3D graphics concepts in the browser using **Three.js**. The application allows the creation, organization, and transformation of 3D objects, as well as the implementation of a graphical interface to control some properties of the scene and objects.

![scene](screenshots/image1.png)

## Objectives

The main objectives of this practical work are:

- Study the architecture of an application using Three.js.
- Create simple objects (meshes from primitives).
- Group objects and groups of objects.
- Apply geometric transformations to objects and groups.
- Assign visualization properties to objects.
- Create and use a graphical user interface (GUI) to control aspects of the scene.

## Project Structure

- **index.html**: Main HTML file, serves as the entry point.
- **main.js**: Primary script that initializes the application.
- **MyApp.js**: Configures the application and main elements.
- **MyContents.js**: Manages the 3D content of the application.
- **MyNurbsBuilder.js**: Responsible for building NURBS shapes.
- **MyDraco.js**: Manages compression and decoding of models.
- **MyGuiInterface.js**: Implements the graphical user interface (GUI) for object controls.
- **MyAxis.js**: Manages and displays the axis system.
- **textures/**: Contains textures used to enhance the scene.
- **styles.css**: Styles for the user interface.

## Technologies Used

- **Three.js**: JavaScript library for 3D graphics in the browser.
- **JavaScript**: Primary programming language for development.
- **HTML5 and CSS3**: Structure and styling of the user interface.

## Light Controls

The scene includes several types of lights, each of which can be toggled on or off through the interface:

- **All Lights:** Toggle all lights in the scene simultaneously.
- **Ambient Light:** Adjusts the overall ambient lighting of the scene, giving a base level of illumination.
- **Window Light:** A point light simulating sunlight entering through a window, which can be controlled for added realism.
- **Spot Light:** Provides a focused beam of light, typically used to highlight specific objects or areas within the scene.
- **TV Light:** Simulates light coming from a TV screen, adding atmospheric lighting to the scene.
- **Flame Light:** Represents the flickering light from flames or fire, enhancing the warmth and dynamic lighting in the scene.

Each light can be individually activated to create different moods and effects, allowing fine control over the scene's lighting atmosphere.

![lights](screenshots/image3.png)

## Requirements

The following sections detail the project's work-related items and their fulfillment.

## Cameras

For camera control, you can modify the **x**, **y**, and **z** values to reposition the camera.

![cameras](screenshots/image2.png)

## Floor And Walls

![floor and walls](screenshots/image4.png)

# Table

The table is a simple object composed of a wooden-textured box geometry on top and four cylindrical legs.

![table](screenshots/image5.png)

## Plates

The Plates has a cylinder form.

# Cake

The cake is formed using an incomplete cylinder and two planes to cover the hole.

![cake](screenshots/image6.png)


## Candle

The candle is a simple cylinder with a half-circle and a cone serving as a light object. 

## Paintings and Window

![paintings and window](screenshots/image7.png)

![painting](screenshots/image8.png)

## Spotlight

![spotlight](screenshots/image9.png)

## Spiral Spring

![spiral](screenshots/image10.png)

## Newspaper

As required, the newspaper is designed to resemble a half-cane. We've gone a step further by creating two pages side by side to achieve a realistic newspaper look.

![newspaper](screenshots/image11.png)

## Draco And Viena

We recreate Draco and Viena the FC Porto mascots.

![draco and viena](screenshots/image12.png)

## Jar With flower

![jar with flower](screenshots/image13.png)

## Bottle

![bottle](screenshots/image14.png)

## Additional Furniture

As Additional furniture we build a sofa, a tvstand table and a TV.

![sofa](screenshots/image15.png)

![tv stand](screenshots/image16.png)

# Shadows

We applied shadows to most objects in the scene, adding depth and realism. The spotlight, in particular, casts a defined shadow of the cake onto the table, enhancing focus and detail. The diverse lighting sources and shadows in the scene create an engaging interaction between light and shadow, adding a dynamic, immersive quality to the overall environment.

![shadows](screenshots/image17.png)