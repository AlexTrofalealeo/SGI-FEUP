uniform float uTime; // Time for pulsating effect
uniform vec3 uColor; // Base color of the power-ups (material color)
uniform sampler2D uTexture; // Texture of the object
uniform bool uHasTexture; // Flag to check if the object has a texture
varying vec2 vUv; // Texture coordinates
varying vec3 vColor; // Texture coordinates

void main() {
    // Pulsating effect using a sine wave
    float pulse = sin(uTime * 2.0) * 0.5 + 0.3;
    float transparency = pulse * 0.5 + 1.8; // Adjust transparency for pulsating color

    vec3 color = uColor; // Default to material color

    if (uHasTexture) {
        // If texture exists, sample the texture color
        vec4 textureColor = texture2D(uTexture, vUv);

        // Mix the texture color with the pulsating effect
        color = mix(textureColor.rgb, vec3(0.0,0.4,0.6), pulse); // Pulsating effect on texture color

    } else {
        // If no texture, mix the base color with the pulsating effect
        color = mix(uColor, vec3(0.0,0.4,0.6), pulse); // Pulsating effect on material color
    }

    // Set the final fragment color with transparency
    gl_FragColor = vec4(color, transparency); // Apply pulsating color with dynamic transparency
}

