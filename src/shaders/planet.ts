import { noise3D } from './noise';

/** Procedural gas-giant surface with a dissolve-in reveal and a lit terminator. */
export const planetVertex = /* glsl */ `
varying vec3 vObj;
varying vec3 vWN;
varying vec3 vView;
void main(){
  vObj = normalize(position);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWN = normalize(mat3(modelMatrix) * normal);
  vView = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const planetFragment = /* glsl */ `
uniform float uTime;
uniform float uReveal;
uniform float uHover;
uniform float uSeed;
uniform vec3 uDeep;
uniform vec3 uGlow;
uniform vec3 uBand;
uniform vec3 uLightDir;
varying vec3 vObj;
varying vec3 vWN;
varying vec3 vView;
${noise3D}
void main(){
  vec3 p = vObj * 1.8 + uSeed;
  float n = fbm(p + vec3(0.0, uTime * 0.015, uTime * 0.01));
  float warp = fbm(p * 2.3 + n * 1.5);
  float bands = sin((vObj.y * 7.0 + warp * 2.2) * 3.14159) * 0.5 + 0.5;

  vec3 base = mix(uDeep, uBand, smoothstep(-0.3, 0.7, warp) * 0.55);
  base = mix(base, uGlow * 0.55, pow(bands, 6.0) * 0.35);

  vec3 L = normalize(uLightDir);
  float ndl = dot(vWN, L);
  float day = smoothstep(-0.15, 0.55, ndl);
  vec3 col = base * (0.035 + day * 0.95);

  // thin bright terminator line, the signature "sunrise" edge
  float term = exp(-pow((ndl - 0.02) * 9.0, 2.0));
  col += uGlow * term * 0.35;

  float fres = pow(1.0 - max(dot(vWN, vView), 0.0), 3.2);
  col += uGlow * fres * (0.25 + day * 1.4);
  col += uGlow * uHover * (0.12 + fres * 0.9);

  // dissolve reveal with an electric edge
  float d = fbm(vObj * 2.6 + 11.0) * 0.5 + 0.5;
  float edge = uReveal * 1.25 - 0.12;
  if (d > edge) discard;
  float rim = smoothstep(edge - 0.06, edge, d) * (1.0 - step(0.999, uReveal));
  col += vec3(0.45, 0.65, 1.0) * rim * 3.0;

  gl_FragColor = vec4(col, 1.0);
}
`;

/** Additive halo around a planet. */
export const atmosphereVertex = /* glsl */ `
varying vec3 vWN;
varying vec3 vView;
varying vec3 vWP;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWP = wp.xyz;
  vWN = normalize(mat3(modelMatrix) * normal);
  vView = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const atmosphereFragment = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uLightDir;
uniform float uStrength;
varying vec3 vWN;
varying vec3 vView;
void main(){
  float rim = 1.0 - abs(dot(vWN, vView));
  float a = pow(rim, 3.0) * smoothstep(1.0, 0.72, rim);
  float lit = smoothstep(-0.4, 0.6, dot(vWN, normalize(uLightDir)));
  gl_FragColor = vec4(uColor * a * uStrength * (0.25 + lit * 1.6), 1.0);
}
`;

/** Striated planetary ring. */
export const ringVertex = /* glsl */ `
varying vec2 vP;
void main(){
  vP = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const ringFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uInner;
uniform float uOuter;
uniform float uOpacity;
varying vec2 vP;
float hash(float n){ return fract(sin(n) * 43758.5453); }
void main(){
  float r = length(vP);
  float t = (r - uInner) / (uOuter - uInner);
  float stripes = 0.55 + 0.45 * sin(t * 90.0 + hash(floor(t * 24.0)) * 6.28);
  float fade = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.75, t);
  gl_FragColor = vec4(uColor * stripes * fade * uOpacity, 1.0);
}
`;
