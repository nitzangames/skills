import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

// Light panels are defined in the reflection environment, independent of the backdrop.
export function createStudio(renderer, scene, axles) {
  const rig = new T.Scene()
  const pmrem = new T.PMREMGenerator(renderer)
  const dome = new T.Mesh(
    new T.SphereGeometry(15, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      vertexShader: `
      varying vec3 direction;
      void main(){
        direction=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec3 direction;
      float box(vec2 p, vec2 size, float blur){
        vec2 d=abs(p)-size;
        return 1.-smoothstep(-blur,blur,max(d.x,d.y));
      }
      void main() {
        vec3 d=normalize(direction);
        vec3 cool=vec3(.82,.91,1.12);
        vec3 warm=vec3(1.,.95,.86);
        vec3 c=vec3(.012,.015,.021);
        c+=vec3(.14,.15,.17)*(1.-smoothstep(-.46,.0,d.y));
        c+=vec3(.16)*exp(-abs(d.y+.05)*13.);
        c+=cool*.15*pow(max(0.,d.y),2.);
        if(d.y>.12){
          vec2 p=d.xz/d.y;
          c+=warm*2.1*box(p-vec2(-.05,.05),vec2(1.22,.42),.09);
          c+=vec3(1.)*8.*box(p-vec2(-.05,-.58),vec2(1.22,.045),.015);
          c+=vec3(1.)*2.0*box(p-vec2(-.05,.55),vec2(1.22,.045),.03);
        }
        if(abs(d.z)>.15) {
          vec2 p=d.xy/abs(d.z);
          c+=cool*4.*box(p-vec2(.08,.82),vec2(1.7,.145),.055);
          c+=vec3(1.)*6.*box(p-vec2(.08,.598),vec2(1.7,.017),.008);
          c+=vec3(1.)*.62*box(p-vec2(.06,.16),vec2(1.,.13),.18);
          c+=warm*4.*box(p-vec2(-.98,.22),vec2(.044,.19),.012);
          c+=cool*6.*box(p-vec2(1.34,.26),vec2(.06,.27),.018);
        }
        if(abs(d.x)>.2){
          vec2 p=d.zy/abs(d.x);
          c+=warm*1.55*box(p-vec2(.02,1.14),vec2(.95,.32),.12);
          c+=vec3(1.)*2.*box(p-vec2(0.,.56),vec2(.83,.044),.02);
          c+=cool*1.8*box(p-vec2(.4,.19),vec2(.15,.22),.065);
          c+=cool*5.*box(p-vec2(-.66,.17),vec2(.055,.26),.022);
        }
        gl_FragColor=vec4(c,1.);
      }`
    })
  )
  rig.add(dome)
  const environment = pmrem.fromScene(rig, 0, 0.1, 30, { size: 512 })
  scene.environment = environment.texture
  scene.environmentIntensity = 0.65
  pmrem.dispose()
  dome.geometry.dispose()
  dome.material.dispose()

  const stage = new Reflector(new T.PlaneGeometry(2000, 2000), {
    textureWidth: 960,
    textureHeight: 540,
    multisample: 0,
    shader: {
      uniforms: {
        tDiffuse: { value: null },
        color: { value: null },
        textureMatrix: { value: null },
        wheelContacts: { value: axles.map((a) => new T.Vector3(a.x, a.track / 2, a.width / 2)) },
        resolution: { value: new T.Vector2() }
      },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 projected;
        varying vec3 world;
        void main(){
          projected=textureMatrix*vec4(position,1.);
          world=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        }`,
      fragmentShader: `
        varying vec4 projected;
        varying vec3 world;
        uniform vec2 resolution;
        uniform sampler2D tDiffuse;
        uniform vec3 wheelContacts[2];
        float hash21(vec2 p){
          vec3 p3=fract(vec3(p.xyx)*.1031);
          p3+=dot(p3,p3.yzx+33.33);
          return fract((p3.x+p3.y)*p3.z);
        }
        float noise(vec2 p){
          vec2 u=fract(p); u=u*u*(3.-2.*u);
          vec2 i=floor(p);
          return mix(mix(hash21(i),hash21(i+vec2(1,0)),u.x),
            mix(hash21(i+vec2(0,1)),hash21(i+1.),u.x),u.y);
        }
        void main(){
          vec2 uv=gl_FragCoord.xy/resolution;
          vec2 p=world.xz;
          float dist=length(p);
          vec2 q=abs(p+vec2(.01,0.));
          float oc=1.-smoothstep(.43,1.35,length(max(q-vec2(1.39,.19),0.)));
          oc=pow(oc,1.63);
          for(int i=0;i<2;i++){
            vec2 w=vec2(p.x,abs(p.y))-wheelContacts[i].xy;
            float l=length(max(abs(w)-vec2(.062,wheelContacts[i].z*.83),0.));
            oc=max(oc,.97*exp(-10.*l));
          }
          float grain=hash21(gl_FragCoord.xy)-.5;
          float pebble=noise(p*187.)-.5;
          float grit=(pebble*.20+(noise(p*63.)-.5)*.08+(noise(p*8.)-.5)*.06+(noise(p*1.7)-.5)*.06);
          vec2 lookup=projected.xy/projected.w;
          vec3 reflection=textureLod(tDiffuse,lookup+vec2(grit*.004,pebble*.013),3.75).rgb;
          float pool=exp(-.072*dot(p,p));
          vec3 surface=vec3(.071,.078,.091)*(.53+1.15*pool);
          surface*=1.+grit;
          surface+=min(reflection,vec3(2.))*.087;
          surface*=pow(max(0.,1.-oc),2.65);
          float glow=exp(-pow(abs(uv.x-.52)*2.1,2.)-pow(abs(uv.y-.55)*4.6,2.));
          vec3 wall=vec3(.009,.011,.014)+vec3(.128,.14,.156)*glow;
          vec3 result=mix(surface,wall,smoothstep(3.,8.5,dist));
          result*=1.-.60*smoothstep(.25,.72,length(uv-.5));
          gl_FragColor=vec4(result,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor.rgb+=grain*.013;
        }`
    }
  })
  const rt = stage.getRenderTarget()
  rt.texture.generateMipmaps = true
  rt.texture.minFilter = T.LinearMipmapLinearFilter
  const uniforms = stage.material.uniforms

  stage.rotation.x = -Math.PI / 2
  stage.position.y = 0
  scene.add(stage)
  const back = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      vertexShader: `
      varying vec3 world;
      varying vec4 projected;
      void main(){
        world=vec3(50.);
        projected=vec4(0.,0.,0.,1.);
        gl_Position=vec4(position.xy,1.,1.);
      }`,
      fragmentShader: stage.material.fragmentShader.replace(
        'textureLod(tDiffuse,lookup+vec2(grit*.004,pebble*.013),3.75).rgb',
        'vec3(0.)'
      )
    })
  )
  back.frustumCulled = false
  back.renderOrder = 1000
  scene.add(back)
  return {
    resize() {
      renderer.getDrawingBufferSize(uniforms.resolution.value)
    },
    uniforms
  }
}
