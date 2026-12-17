class SphereFlash{
    constructor(xg){
        const scope = this;
        // this.material = new THREE.ShaderMaterial( {
        //     uniforms: THREE.UniformsUtils.clone( SphereFlash.flashShader.uniforms ),
        //     fragmentShader: SphereFlash.flashShader.fragmentShader,
        //     vertexShader: SphereFlash.flashShader.vertexShader,
        //     transparent: true,
        //     side: 2,
        //     depthWrite: false
        // } );

        // this.sky = false;
        this.skyend;
        this.skyTexture;
        this.midsky = getChild(xg,"midsky");
        const move1 = getChild(xg,"move1");
        const move2 = getChild(xg,"move2");
        const m1 = move1.position.y;
        const m2 = move2.position.y;
        // this.logoflash;

        const loader = new THREE.TextureLoader();
        loader.load(m_run.projectPath+"/texture/sky.jpg",t1=>{
            this.skyTexture = t1;
            this.skyTexture.encoding = THREE.sRGBEncoding;
            this.skyTexture.mapping = THREE.EquirectangularReflectionMapping;
            new SphereSky(this.skyTexture);
            m_run.custom_Run.effect.weilan.children[0].material.envMap = this.skyTexture;
            m_run.custom_Run.effect.weilan.children[0].material.needsUpdate = true;
            m_run.custom_Run.effect.boli.children[0].material.envMap = this.skyTexture;
            m_run.custom_Run.effect.boli.children[0].material.needsUpdate = true;
            if(this.skyend) this.skyend();
            loader.load(m_run.projectPath+"/texture/mask.jpg",t2=>{
                loader.load(m_run.projectPath+"/texture/sky3.jpg?v=1",t3=>{
                    t3.encoding = THREE.sRGBEncoding;
                    scope.midsky.material.map = t3;
                    scope.midsky.material.needsUpdate = true;
                    // this.material.uniforms[ 'tex1' ].value = t3;
                    // this.material.uniforms[ 'tex2' ].value = t2;
                });
            });
        });

        this.update = function(event){
            scope.midsky.rotation.y += event.delta/10000;
            move1.position.y = m1 + Math.sin(event.time/1000 + 2);
            move2.position.y = m2 + Math.sin(event.time/1000);
            // if(this.logoflash) this.logoflash.update(event);
            // this.material.uniforms[ 'time' ].value += event.delta/2000;
        }
    }
}

SphereFlash.flashShader = {
    uniforms:{
        tex1:{
            value: null
        },
        tex2:{
            value: null
        },
        time:{
            value: 0
        }
    },
    vertexShader:
    `
    varying vec2 vUv;
    varying float height;
    void main() {
        vUv = uv;
        height = (position.y + 1.0) / 2.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
    }
    `,
    fragmentShader:
    `
    uniform sampler2D tex1;
    uniform sampler2D tex2;
    uniform float time;
    varying vec2 vUv;
    varying float height;
    void main() {
        vec2 uv2 = vUv;
        uv2.y = 3.0 * uv2.y;
        uv2.y = fract(uv2.y);
        vec4 tex = texture2D( tex1, uv2 );
        uv2 = vUv;
        uv2.y = 30.0 * uv2.y + time;
        uv2.y = fract(uv2.y);
        vec4 tex2 = texture2D( tex2, vUv );
        gl_FragColor = vec4( tex.rgb , 1.0 );
        // gl_FragColor = vec4( tex.rgb , tex2.r * 0.5 );

        // vec4 tex = texture2D( tex1, vUv );
        // float range = fract(floor(height * 30.0 + time) / 2.0) * 2.0;
        // gl_FragColor = vec4( tex.rgb , range * 0.3 );
    }
    `,
}