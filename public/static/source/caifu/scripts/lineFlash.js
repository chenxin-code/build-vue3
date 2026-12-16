class LineFlash{
    constructor(line){
        // this.material = new THREE.ShaderMaterial( {
        //     uniforms: THREE.UniformsUtils.clone( LineFlash.flashShader.uniforms ),
        //     fragmentShader: LineFlash.flashShader.fragmentShader,
        //     vertexShader: LineFlash.flashShader.vertexShader,
        // } );

        // line.material = this.material;
        // const loader = new THREE.TextureLoader();
        // loader.load(m_run.projectPath+"/texture/line2.jpg",t1=>{
        //     this.material.uniforms[ 'tex1' ].value = t1;
        // });
        this.action;
        const loader = new THREE.TextureLoader();
        loader.load(m_run.projectPath+"/texture/pb2.jpg",tex=>{
            tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
            tex.encoding = THREE.sRGBEncoding;
            line.material.map = tex;
            line.material.needsUpdate = true;
            this.action = new MapAnimation(tex,1,24);
            this.action.init();
            this.action.play();
            this.action.setSpeed(0.3);
            // this.action.allCount = 27;
        });



        this.update = function(event){
            if (this.action && (typeof this.action.update != "function"))
              console.log("????????????????", this.action, this.action.update);
            if(this.action && this.action.update) this.action.update(event);
            // this.material.uniforms[ 'time' ].value += event.delta/1000;
        }
    }
}

LineFlash.flashShader = {
    uniforms:{
        tex1:{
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
        uv2.y = uv2.y + time;
        float range = mod(floor(uv2.y),2.0);
        if(range<0.5) uv2.y = fract(uv2.y);
        else uv2.y = 1.0 - fract(uv2.y);
        // vec4 tex2 = texture2D( tex2, uv2 );
        uv2.x = 2.0 * uv2.x;
        uv2.x = fract(uv2.x);
        vec4 tex = texture2D( tex1, uv2 );
        gl_FragColor = vec4( tex.rgb , 1.0 );
        // gl_FragColor = vec4( range,range,range , 1.0 );
    }
    `,
}
