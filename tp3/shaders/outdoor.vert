uniform float uTime; 
uniform float uPulsationAmplitude; 
uniform sampler2D uDepthTexture; 

varying vec2 vUv;

void main() {
    vUv = uv;

    // Sample depth texture (LGray image)
    float depth = texture2D(uDepthTexture, vUv).r;

    // Apply bas-relief effect using depth and pulsation
    vec3 displacedPosition = position + normal * depth * uPulsationAmplitude;

    // Calculate final position
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displacedPosition, 1.0);
}
