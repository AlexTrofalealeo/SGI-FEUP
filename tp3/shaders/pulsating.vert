// pulsating.vert

uniform float uTime;  // Time passed since the start
uniform float uPulsationAmplitude; // Amplitude of pulsation (scaling factor)

varying vec3 vColor; // To pass color to the fragment shader
varying vec2 vUv;

void main() {
    // Pass the texture coordinates to the fragment shader
    vUv = uv;

    // Apply the pulsating effect to the scale based on time
    float pulse = sin(uTime * 2.0) * 0.5 + 0.5; // Pulsating effect between 0 and 1
    vec3 scaledPosition = position * (1.0 + pulse * uPulsationAmplitude); // Scale the geometry
    
    // Apply the scaled position to the vertex
    vec4 mvPosition = modelViewMatrix * vec4(scaledPosition, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    vColor = position; // Passing the position or any other color info to fragment shader
}

