uniform sampler2D uTexture; 
varying vec2 vUv;

void main() {
    // Fetch the RGB texture and apply it directly
    vec4 color = texture2D(uTexture, vUv);
    gl_FragColor = color;
}
