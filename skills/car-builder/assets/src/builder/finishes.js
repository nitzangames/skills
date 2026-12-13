import * as T from 'three'
export function satin(color, metalness = 0.18, roughness = 0.36, extra = {}) {
  return new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide, ...extra })
}
export function gloss(color, metalness = 0.22, roughness = 0.27, coat = 0.7, coatRough = 0.09, extra = {}) {
  return new T.MeshPhysicalMaterial({
    color,
    metalness,
    roughness,
    clearcoat: coat,
    clearcoatRoughness: coatRough,
    side: T.DoubleSide,
    ...extra
  })
}
// Keep the graphic in car coordinates even across separately generated panels.
export function finishes() {
  const paint = gloss(0xe8e9eb, 0.35, 0.27, 0.76, 0.083)
  const stripe = paint.clone()
  const livery = {
    mode: { value: 0 },
    ink: { value: new T.Color(0x101216) },
    accent: { value: new T.Color(0xea0009) }
  }
  for (const mat of [stripe, paint]) {
    mat.customProgramCacheKey = () => (mat === stripe ? 'livery' : 'enamel')
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, livery)
      s.vertexShader =
        'varying vec3 localCar;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nlocalCar=(modelMatrix*vec4(position,1.)).xyz;'
        )
      s.fragmentShader =
        `
        varying vec3 localCar;
        uniform int mode;
        uniform vec3 ink,accent;
        float band(float c,float w){
          float aa=max(.00015,.65*fwidth(localCar.z));
          return 1.-smoothstep(w-aa,w+aa,abs(localCar.z-c));
        }
        ` +
        s.fragmentShader
          .replace(
            '#include <color_fragment>',
            mat !== stripe
              ? ''
              : `
          if(mode==1){
            float center=.18+.055*sin(2.1*localCar.x);
            diffuseColor.rgb=mix(diffuseColor.rgb,ink,band(center,.065));
            diffuseColor.rgb=mix(diffuseColor.rgb,accent,band(center-.096,.012));
          }
          if(mode==2)diffuseColor.rgb=mix(diffuseColor.rgb,ink,band(.128,.103)+band(-.128,.103));
        `
          )
          .replace(
            '#include <opaque_fragment>',
            `
          outgoingLight*=.44+.56*smoothstep(.045,.92,localCar.y);
          #include <opaque_fragment>`
          )
    }
  }
  const carbon = gloss(0x242529, 0.51, 0.42, 0.48, 0.18)
  carbon.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <color_fragment>',
      `
      vec3 p=(vec4(vViewPosition,0.)*viewMatrix).xyz-cameraPosition;
      vec2 a=vec2(p.x+p.z,p.y+p.z*.61-p.x*.77)*1140.;
      diffuseColor.rgb*=1.+.42*sin(a.x)*sin(a.y)*(1.-smoothstep(.3,3.3,length(fwidth(a))));
    `
    )
  }
  return {
    stripe,
    paint,
    carbon,
    livery,
    black: satin(0x17181a),
    rubber: satin(0x28282b, 0.02, 0.74),
    shadow: satin(0x050507, 0.03, 0.94, { envMapIntensity: 0.1 }),
    gap: satin(0x121316, 0.08, 0.75, { envMapIntensity: 0.42 }),
    chrome: satin(0xb5b8bf, 0.92, 0.21),
    rim: gloss(0x404349, 0.74, 0.325, 0.66, 0.175),
    disc: satin(0x585a5b, 0.54, 0.47),
    red: gloss(0xc60409, 0.21, 0.32, 0.55, 0.17),
    brake: gloss(0xde0407, 0.18, 0.29, 0.54, 0.14, { emissive: 0x520001 }),
    glass: gloss(0x080d13, 0.18, 0.103, 0.35, 0.102, {
      transparent: true,
      opacity: 0.664,
      depthWrite: false,
      envMapIntensity: 0.54,
      side: T.FrontSide
    }),
    lens: gloss(0x364056, 0.03, 0.055, 0.8, 0.054, {
      transparent: true,
      opacity: 0.19,
      depthWrite: false,
      side: T.FrontSide
    }),
    led: satin(0xafcde1, 0.23, 0.22, { emissive: 0xe0f4ff, emissiveIntensity: 1.6 }),
    bulb: satin(0xdadfea, 0.65, 0.06, { emissive: 0xd0eaff, emissiveIntensity: 3.6 }),
    tail: gloss(0xb90004, 0.22, 0.23, 0.64, 0.09, { emissive: 0xff0005, emissiveIntensity: 0.64 }),
    marker: gloss(0xef7c09, 0.34, 0.2, 0.76, 0.15)
  }
}
