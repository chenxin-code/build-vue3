class LogoFlash{
    constructor(logo){
        this.material = new THREE.ShaderMaterial( {
            uniforms: THREE.UniformsUtils.clone( LogoFlash.flashShader.uniforms ),
            fragmentShader: LogoFlash.flashShader.fragmentShader,
            vertexShader: LogoFlash.flashShader.vertexShader,
            // transparent: true,
        } );

        this.logo = logo;//logo物体

        const version = 1;
        const loader = new THREE.TextureLoader();
        // m_run.loaderManager.loadObject("scene/logo.json",version,false,(temp)=>{
        //     this.logo = temp.content;
        //     loader.load(m_run.projectPath+"/texture/line.jpg",t2=>{
        //         t2.encoding = THREE.sRGBEncoding;
        //         this.material.uniforms[ 'mainColor' ].value.set(0,0.6,1);
        //         this.material.uniforms[ 'lightDir' ].value.set(0,-0.7,-0.7);
        //         // this.material.uniforms[ 'maintex' ].value = maintex;
        //         this.material.uniforms[ 'flash' ].value = t2;
        //         for (let i = 0; i < this.logo.children.length; i++) {
        //             this.logo.children[i].material = this.material;
        //         }
        //         // this.material.needsUpdate = true;
        //         scene.add(this.logo);
        //     });
        // });

        loader.load(m_run.projectPath+"/texture/line.jpg",t2=>{
            t2.encoding = THREE.sRGBEncoding;
            this.material.uniforms[ 'mainColor' ].value.set(0,0.87,1);
            this.material.uniforms[ 'lightDir' ].value.set(0,-0.7,-0.7);
            // this.material.uniforms[ 'maintex' ].value = maintex;
            this.material.uniforms[ 'flash' ].value = t2;
            this.logo.material = this.material;
            // for (let i = 0; i < this.logo.children.length; i++) {
            //     this.logo.children[i].material = this.material;
            // }
            // this.material.needsUpdate = true;
            // scene.add(this.logo);
        });

        this.update = function(event){
            this.material.uniforms[ 'time' ].value += event.delta/700;
            if(this.material.uniforms[ 'time' ].value>2){
                this.material.uniforms[ 'time' ].value = -6;
            }
        }
    }
}

LogoFlash.flashShader = {
    uniforms:{
        flash:{
            value: null
        },
        maintex:{
            value: null
        },
        time:{
            value: -1
        },
        mainColor:{
            value: new THREE.Vector3()
        },
        lightDir:{
            value: new THREE.Vector3()
        }
    },
    vertexShader:
    `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec4 worldPosition;
    void main() {
        vUv = uv;
        vNormal = normal;
        worldPosition = modelMatrix * vec4( position, 1.0 );
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
    `,
    fragmentShader:
    `
    uniform sampler2D flash;
    uniform sampler2D maintex;
    uniform float time;
    uniform vec3 mainColor;
    uniform vec3 lightDir;
    varying vec3 vNormal;
    varying vec2 vUv;
    varying vec4 worldPosition;

    vec3 colorLerp(vec3 color1,vec3 color2,float range){
        return (color1 - color2) * range + color2;
    }
    void main() {
        //vec3 logomid = vec3(-18.745,66.291,-53.179);
        vec2 uv2 = vUv;
        vec3 dir = normalize(lightDir);
        float diff = min(dot(dir,vNormal),0.0);
        diff = -diff * 0.5 + 0.5;
        uv2 *= 0.3 + 0.3;
        dir = mainColor;
        // vec4 tex = texture2D( maintex, uv2 );
        // dir = colorLerp(mainColor,tex.rgb,0.8);

        //flash的uv
        // vec2 uv2 = vec2(0.0);
        uv2.x = (worldPosition.x + 18.745)/30.0;
        uv2.y = (worldPosition.y - 27.363)/30.0;
        uv2.x = uv2.x+time;
        if(uv2.x>=1.0){
            uv2.x = 1.0;
            uv2.y = 0.0;
        }
        vec4 tex = texture2D( flash, uv2 );
        dir+=tex.rgb;

        gl_FragColor = vec4( dir * diff , tex.r + 0.6 );
    }
    `,
}