
export const PitchVertexShader = `
  uniform float uTime;
  uniform float uPossession; // 0.0 to 1.0 (Home possession ratio)
  uniform float uWaveSpeed;
  uniform float uJaggedIntensity;
  uniform float uHeightScale;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vElevation;

  // Simplex 2D noise helpers
  vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }

  float snoise(vec2 v){
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
             -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy) );
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1;
    i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
    + i.x + vec3(0.0, i1.x, 1.0 ));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
      dot(x12.zw,x12.zw)), 0.0);
    m = m*m ;
    m = m*m ;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float getElevation(vec2 p) {
    float t = uTime * uWaveSpeed;
    float wave1 = sin(p.y * 16.0 + t * 1.5) * 0.024;
    float wave2 = sin(p.y * 38.0 - t * 0.8) * 0.014;
    float wave3 = cos(p.y * 85.0 + t * 2.2) * 0.007;
    float noiseVal = snoise(vec2(p.y * 12.0, t * 0.4)) * 0.035;
    float microNoise = snoise(vec2(p.y * 45.0, p.x * 20.0 + t)) * 0.012;

    float boundaryOffset = (wave1 + wave2 + wave3 + noiseVal + microNoise) * uJaggedIntensity;
    float splitX = clamp(uPossession + boundaryOffset, 0.02, 0.98);

    float dist = p.x - splitX;

    // 1. Dominant team volumetric plateau elevation
    // The team with higher possession elevates higher above the pitch base
    float dominance = (uPossession - 0.5) * 2.0; // -1 to 1
    float homePlateau = smoothstep(0.08, -0.08, dist) * max(0.0, dominance) * 0.55;
    float awayPlateau = smoothstep(-0.08, 0.08, dist) * max(0.0, -dominance) * 0.55;

    // 2. 3D Mountain / Wave Ridge along the organic boundary seam
    float seamRidge = exp(-abs(dist) * 26.0) * 0.48;

    // 3. Flowing 3D ripple wave across the transition zone
    float ripple = sin(dist * 38.0 - t * 2.2) * exp(-abs(dist) * 14.0) * 0.18;

    // 4. Subtle turf micro-relief
    float turfRelief = snoise(p * 50.0 + t * 0.1) * 0.025;

    return (homePlateau + awayPlateau + seamRidge + ripple + turfRelief) * uHeightScale;
  }

  void main() {
    vUv = uv;
    vec3 displacedPosition = position;

    float h = getElevation(uv);
    displacedPosition.z += h;
    vElevation = h;

    // Numerical gradient for accurate 3D lighting on slopes & crests
    float eps = 0.004;
    float hX1 = getElevation(uv - vec2(eps, 0.0));
    float hX2 = getElevation(uv + vec2(eps, 0.0));
    float hY1 = getElevation(uv - vec2(0.0, eps));
    float hY2 = getElevation(uv + vec2(0.0, eps));

    vec3 normalModel = normalize(vec3((hX1 - hX2) / (2.0 * eps), (hY1 - hY2) / (2.0 * eps), 1.0));
    vNormal = normalize(normalMatrix * normalModel);

    vec4 worldPos = modelMatrix * vec4(displacedPosition, 1.0);
    vWorldPosition = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const PitchFragmentShader = `
  uniform float uTime;
  uniform float uPossession; // 0.0 to 1.0 (Home possession ratio)
  uniform vec3 uColorHome;
  uniform vec3 uColorAway;
  uniform vec3 uLineColor;
  uniform float uNoiseScale;
  uniform float uJaggedIntensity;
  uniform float uWaveSpeed;
  uniform float uStripeIntensity;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vElevation;

  // Simplex 2D noise helpers
  vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }

  float snoise(vec2 v){
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
             -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy) );
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1;
    i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
    + i.x + vec3(0.0, i1.x, 1.0 ));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
      dot(x12.zw,x12.zw)), 0.0);
    m = m*m ;
    m = m*m ;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  // Line segment antialiasing
  float lineSegment(vec2 p, vec2 a, vec2 b, float thickness) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    float d = length(pa - ba * h);
    return 1.0 - smoothstep(thickness * 0.5 - 0.0015, thickness * 0.5 + 0.0015, d);
  }

  // Circle ring
  float circleRing(vec2 p, vec2 center, float radius, float thickness) {
    float d = abs(length(p - center) - radius);
    return 1.0 - smoothstep(thickness * 0.5 - 0.0015, thickness * 0.5 + 0.0015, d);
  }

  // Solid spot
  float circleSpot(vec2 p, vec2 center, float radius) {
    float d = length(p - center);
    return 1.0 - smoothstep(radius - 0.001, radius + 0.001, d);
  }

  // Rect outline
  float rectOutline(vec2 p, vec2 minP, vec2 maxP, float thickness) {
    float l1 = lineSegment(p, vec2(minP.x, minP.y), vec2(maxP.x, minP.y), thickness);
    float l2 = lineSegment(p, vec2(maxP.x, minP.y), vec2(maxP.x, maxP.y), thickness);
    float l3 = lineSegment(p, vec2(maxP.x, maxP.y), vec2(minP.x, maxP.y), thickness);
    float l4 = lineSegment(p, vec2(minP.x, maxP.y), vec2(minP.x, minP.y), thickness);
    return max(max(l1, l2), max(l3, l4));
  }

  // Penalty arc
  float penaltyArc(vec2 p, vec2 center, float radius, float boundX, bool isLeft, float thickness) {
    float inCircle = circleRing(p, center, radius, thickness);
    if (isLeft) {
      if (p.x < boundX) return 0.0;
    } else {
      if (p.x > boundX) return 0.0;
    }
    return inCircle;
  }

  // Corner arcs
  float cornerArcs(vec2 p, vec2 pMin, vec2 pMax, float radius, float thickness) {
    float c1 = circleRing(p, vec2(pMin.x, pMin.y), radius, thickness);
    float c2 = circleRing(p, vec2(pMax.x, pMin.y), radius, thickness);
    float c3 = circleRing(p, vec2(pMax.x, pMax.y), radius, thickness);
    float c4 = circleRing(p, vec2(pMin.x, pMax.y), radius, thickness);
    if (p.x < pMin.x || p.x > pMax.x || p.y < pMin.y || p.y > pMax.y) return 0.0;
    float a1 = (p.x >= pMin.x && p.x <= pMin.x + radius && p.y >= pMin.y && p.y <= pMin.y + radius) ? c1 : 0.0;
    float a2 = (p.x <= pMax.x && p.x >= pMax.x - radius && p.y >= pMin.y && p.y <= pMin.y + radius) ? c2 : 0.0;
    float a3 = (p.x <= pMax.x && p.x >= pMax.x - radius && p.y <= pMax.y && p.y >= pMax.y - radius) ? c3 : 0.0;
    float a4 = (p.x >= pMin.x && p.x <= pMin.x + radius && p.y <= pMax.y && p.y >= pMax.y - radius) ? c4 : 0.0;
    return max(max(a1, a2), max(a3, a4));
  }

  void main() {
    vec2 uv = vUv;

    // Pitch bounds with border margin
    float marginX = 0.045;
    float marginY = 0.065;
    vec2 pMin = vec2(marginX, marginY);
    vec2 pMax = vec2(1.0 - marginX, 1.0 - marginY);

    // Calculate organic jagged boundary along X axis
    float t = uTime * uWaveSpeed;
    float wave1 = sin(uv.y * 16.0 + t * 1.5) * 0.024;
    float wave2 = sin(uv.y * 38.0 - t * 0.8) * 0.014;
    float wave3 = cos(uv.y * 85.0 + t * 2.2) * 0.007;
    float noiseVal = snoise(vec2(uv.y * 12.0, t * 0.4)) * 0.035;
    float microNoise = snoise(vec2(uv.y * 45.0, uv.x * 20.0 + t)) * 0.012;

    float boundaryOffset = (wave1 + wave2 + wave3 + noiseVal + microNoise) * uJaggedIntensity;
    float splitX = clamp(uPossession + boundaryOffset, 0.02, 0.98);

    float distToBoundary = uv.x - splitX;
    
    // Team color selection
    float teamFactor = smoothstep(-0.008, 0.008, distToBoundary);
    vec3 baseGrassColor = mix(uColorHome, uColorAway, teamFactor);

    // 3D Height-based luminosity highlight on elevated wave crests
    float crestGlow = max(0.0, vElevation) * 0.35;
    baseGrassColor += vec3(crestGlow);

    // Seam rim glow
    float seamDist = abs(distToBoundary);
    float seamGlow = exp(-seamDist * 160.0) * 0.28;
    baseGrassColor += vec3(seamGlow);

    // Procedural grass texture & micro-grain
    float grain = snoise(uv * 180.0) * 0.06 + snoise(uv * 400.0) * 0.03;
    float grassShimmer = snoise(uv * 80.0 + vec2(0.0, uTime * 0.15)) * 0.025;
    float stripe = sin(uv.x * 38.0) * 0.025 * uStripeIntensity;

    // Vignette shading on grass slab
    vec2 edgeDist = min(uv, 1.0 - uv);
    float edgeVignette = smoothstep(0.0, 0.12, min(edgeDist.x, edgeDist.y));
    float slabShading = 0.88 + 0.12 * edgeVignette;

    vec3 grassColor = (baseGrassColor + grain + grassShimmer + stripe) * slabShading;

    // Pitch Line Markings
    float lineThickness = 0.0042;
    float markings = 0.0;

    // 1. Perimeter
    markings = max(markings, rectOutline(uv, pMin, pMax, lineThickness));

    // 2. Halfway line
    float halfX = (pMin.x + pMax.x) * 0.5;
    markings = max(markings, lineSegment(uv, vec2(halfX, pMin.y), vec2(halfX, pMax.y), lineThickness));

    // 3. Center circle & spot
    vec2 center = vec2(halfX, (pMin.y + pMax.y) * 0.5);
    float centerRadius = 0.128;
    markings = max(markings, circleRing(uv, center, centerRadius, lineThickness));
    markings = max(markings, circleSpot(uv, center, 0.0065));

    // 4. Penalty areas
    float pBoxWidth = 0.155;
    float pBoxHeight = 0.44;
    float pBoxYMin = center.y - pBoxHeight * 0.5;
    float pBoxYMax = center.y + pBoxHeight * 0.5;
    markings = max(markings, rectOutline(uv, vec2(pMin.x, pBoxYMin), vec2(pMin.x + pBoxWidth, pBoxYMax), lineThickness));
    markings = max(markings, rectOutline(uv, vec2(pMax.x - pBoxWidth, pBoxYMin), vec2(pMax.x, pBoxYMax), lineThickness));

    // 5. Six-yard goal boxes
    float gBoxWidth = 0.052;
    float gBoxHeight = 0.22;
    float gBoxYMin = center.y - gBoxHeight * 0.5;
    float gBoxYMax = center.y + gBoxHeight * 0.5;
    markings = max(markings, rectOutline(uv, vec2(pMin.x, gBoxYMin), vec2(pMin.x + gBoxWidth, gBoxYMax), lineThickness));
    markings = max(markings, rectOutline(uv, vec2(pMax.x - gBoxWidth, gBoxYMin), vec2(pMax.x, gBoxYMax), lineThickness));

    // 6. Penalty spots
    float pSpotDist = 0.105;
    vec2 leftSpot = vec2(pMin.x + pSpotDist, center.y);
    vec2 rightSpot = vec2(pMax.x - pSpotDist, center.y);
    markings = max(markings, circleSpot(uv, leftSpot, 0.0055));
    markings = max(markings, circleSpot(uv, rightSpot, 0.0055));

    // 7. Penalty Arcs
    float arcRadius = 0.088;
    markings = max(markings, penaltyArc(uv, leftSpot, arcRadius, pMin.x + pBoxWidth, true, lineThickness));
    markings = max(markings, penaltyArc(uv, rightSpot, arcRadius, pMax.x - pBoxWidth, false, lineThickness));

    // 8. Corner arcs
    float cornerRadius = 0.022;
    markings = max(markings, cornerArcs(uv, pMin, pMax, cornerRadius, lineThickness));

    // Composite grass + markings
    vec3 finalColor = mix(grassColor, uLineColor, markings * 0.94);

    // 3D Volumetric Directional & Specular Lighting from stadium lights
    vec3 lightDir1 = normalize(vec3(0.35, 0.85, 0.4));
    vec3 lightDir2 = normalize(vec3(-0.4, 0.7, -0.3));
    vec3 viewDir = normalize(-vWorldPosition);

    // Diffuse lighting calculated from 3D surface normal
    float diff1 = max(dot(vNormal, lightDir1), 0.0);
    float diff2 = max(dot(vNormal, lightDir2), 0.0) * 0.4;
    float totalDiffuse = 0.78 + 0.22 * (diff1 + diff2);

    // Specular highlight on 3D volumetric wave crests
    vec3 halfVec = normalize(lightDir1 + viewDir);
    float spec = pow(max(dot(vNormal, halfVec), 0.0), 32.0) * 0.25;

    finalColor = (finalColor * totalDiffuse) + vec3(spec);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

// Slab Side Shaders
export const SlabSideVertexShader = `
  varying vec2 vUv;
  varying vec3 vWorldPosition;
  varying vec3 vNormal;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const SlabSideFragmentShader = `
  uniform float uPossession; // 0 to 1
  uniform vec3 uColorHome;
  uniform vec3 uColorAway;
  uniform float uPitchLength;

  varying vec2 vUv;
  varying vec3 vWorldPosition;
  varying vec3 vNormal;

  void main() {
    float normX = clamp((vWorldPosition.x / uPitchLength) + 0.5, 0.0, 1.0);
    float teamFactor = smoothstep(-0.01, 0.01, normX - uPossession);
    vec3 baseColor = mix(uColorHome, uColorAway, teamFactor) * 0.65;

    float rim = pow(vUv.y, 3.0) * 0.4;
    vec3 finalColor = baseColor + vec3(rim);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;
