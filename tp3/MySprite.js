import * as THREE from 'three';

class MySprite {
    constructor() {
        this.texture = new THREE.TextureLoader().load("scenes/t07g02-main/textures/oolite.png");
        this.spriteSheetInfo = {
            textureWidth: 512, // Width of the spritesheet texture
            textureHeight: 512, // Height of the spritesheet texture
            charWidth: 0.5, // Width of each character in world units
            charHeight: 0.5, // Height of each character in world units
            columns: 16, // Number of columns in the spritesheet
            rows: 16, // Number of rows in the spritesheet
        };
    }

    /**
     * Calculate UV mapping for a given character
     * @param {string} char - Character to map
     */
    getCharacterUV(char) {
        const { columns, rows } = this.spriteSheetInfo;
        const index = char.charCodeAt(0);

        if (index < 0 || index >= columns * rows) {
            console.warn(`Character "${char}" is out of range for the spritesheet.`);
            return null; // Skip invalid characters
        }

        const column = index % columns;
        const row = Math.floor(index / columns);

        const u0 = column / columns;
        const v0 = 1 - (row + 1) / rows;
        const u1 = (column + 1) / columns;
        const v1 = 1 - row / rows;

        return { u0, v0, u1, v1 };
    }

    /**
     * Create a sprite for a given character
     * @param {string} char - Character to render
     */
    createCharacterSprite(char) {
        const uv = this.getCharacterUV(char);
        if (!uv) return null;

        const charTexture = this.texture.clone();
        charTexture.needsUpdate = true;

        // Clone the texture for each character
        const material = new THREE.SpriteMaterial({
            map: charTexture,
            transparent: true,
        });

        // Set UV mapping for the character
        material.map.offset.set(uv.u0, uv.v0);
        material.map.repeat.set(uv.u1 - uv.u0, uv.v1 - uv.v0);

        const sprite = new THREE.Sprite(material);

        // Scale sprite to match character dimensions
        sprite.scale.set(
            this.spriteSheetInfo.charWidth,
            this.spriteSheetInfo.charHeight,
            1
        );

        return sprite;
    }

    /**
     * Create a group of sprites for a text string
     * @param {string} text - Text to render
     * @param {object} position - Position {x, y, z} for the text
     */
    createText(text, position = { x: 0, y: 0, z: 0 }, scale = { x: 1, y: 1, z: 1 }) {
        const group = new THREE.Group();
        group.text = text
        let offsetX = (this.spriteSheetInfo.charWidth * text.length)/2-0.3;

        for (const char of text) {
            const sprite = this.createCharacterSprite(char);
            if (!sprite) continue;

            sprite.position.set(offsetX, 0, 0);
            offsetX -= this.spriteSheetInfo.charWidth;
            group.add(sprite);
        }

        group.position.set(position.x, position.y, position.z);
        group.scale.copy(scale)
        return group;
    }

    addText(obj, text) {
        obj.text = text
        obj.children = []
        let offsetX = (this.spriteSheetInfo.charWidth * text.length)/2-0.3;

        for (const char of text) {
            const sprite = this.createCharacterSprite(char);
            if (!sprite) continue;

            sprite.position.set(offsetX, 0, 0);
            offsetX -= this.spriteSheetInfo.charWidth;
            obj.add(sprite);
        }

        obj.position.copy(obj.position);
        obj.scale.copy(obj.scale)
    }
}

export { MySprite };
