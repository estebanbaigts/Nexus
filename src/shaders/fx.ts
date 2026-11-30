import { noise3D } from './noise';

/** Twinkling star field. Size attenuates with depth; colour per star. */
export const starsVertex = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform float uPixelRatio;
attribute float aScale;
attribute float aPhase;
attribute vec3 aColor;
varying vec3 vColor;
varying float vAlpha;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float depth = -mv.z;
  gl_PointSize = clamp(aScale * uSize * uPixelRatio * (40.0 / depth), 0.0, 48.0);
  gl_Position = projectionMatrix * mv;
  vColor = aColor;
  float tw = 0.65 + 0.35 * sin(uTime * (0.6 + aPhase * 1.7) + aPhase * 40.0);
  vAlpha = tw * smoothstep(0.6, 6.0, depth) * smoothstep(160.0, 70.0, depth);
}
`;

export const starsFragment = /* glsl */ `
uniform float uFade;
varying vec3 vColor;
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float halo = smoothstep(0.5, 0.0, d);
  float core = pow(halo, 6.0);
  float a = (halo * 0.35 + core * 1.4) * vAlpha * uFade;
  gl_FragColor = vec4(vColor * a, 1.0);
}
`;

/** Simulated volumetric light: an additive cone that fades along its length and at grazing angles. */
export const beamVertex = /* glsl */ `
varying vec2 vUv;
varying vec3 vWN;
varying vec3 vView;
varying vec3 vWP;
void main(){
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWP = wp.xyz;
  vWN = normalize(mat3(modelMatrix) * normal);
  vView = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const beamFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
uniform float uTime;
varying vec2 vUv;
varying vec3 vWN;
varying vec3 vView;
varying vec3 vWP;
${noise3D}
void main(){
  float along = pow(vUv.y, 1.6);                 // bright at the source, fades out
  float facing = pow(abs(dot(vWN, vView)), 2.2); // soft edges
  float dust = 0.75 + 0.25 * snoise(vWP * 0.35 + vec3(0.0, -uTime * 0.25, 0.0));
  float a = along * facing * dust * uIntensity;
  gl_FragColor = vec4(uColor * a, 1.0);
}
`;

/** Holographic material for the experiment structures: scanlines, fresnel, flicker. */
export const holoVertex = /* glsl */ `
varying vec3 vWN;
varying vec3 vView;
varying vec3 vLP;
void main(){
  vLP = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWN = normalize(mat3(modelMatrix) * normal);
  vView = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const holoFragment = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uTime;
uniform float uHover;
uniform float uHeight;
varying vec3 vWN;
varying vec3 vView;
varying vec3 vLP;
void main(){
  float fres = pow(1.0 - abs(dot(vWN, vView)), 2.0);
  float scan = smoothstep(0.55, 1.0, sin(vLP.y * 38.0 - uTime * 2.6)) * 0.35;
  float sweep = smoothstep(0.08, 0.0, abs(fract(vLP.y / uHeight + 0.5 - uTime * 0.18) - 0.5));
  float flicker = 0.92 + 0.08 * sin(uTime * 37.0 + vLP.y * 3.0);
  float h = 0.35 + uHover * 0.9;
  vec3 col = mix(uColor, uAccent, fres) * (0.06 + fres * 1.1 + scan) * h * flicker;
  col += uAccent * sweep * (0.25 + uHover * 0.9);
  gl_FragColor = vec4(col, 1.0);
}
`;

/** Noise-displaced blob for the GLSL technology object. */
export const blobVertex = /* glsl */ `
uniform float uTime;
varying vec3 vWN;
varying vec3 vView;
varying float vD;
${noise3D}
void main(){
  float d = snoise(normal * 1.4 + vec3(uTime * 0.35)) * 0.32;
  vD = d;
  vec3 p = position + normal * d;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWN = normalize(mat3(modelMatrix) * normal);
  vView = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const blobFragment = /* glsl */ `
uniform vec3 uA;
uniform vec3 uB;
uniform float uAppear;
varying vec3 vWN;
varying vec3 vView;
varying float vD;
void main(){
  float fres = pow(1.0 - abs(dot(vWN, vView)), 2.4);
  vec3 col = mix(uA, uB, vD * 1.8 + 0.5) * 0.18 + uB * fres * 1.6;
  gl_FragColor = vec4(col * uAppear, 1.0);
}
`;
