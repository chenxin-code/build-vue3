class GrassFlash{
    constructor(sce,grass){
        this.material = new THREE.ShaderMaterial( {
            uniforms: THREE.UniformsUtils.clone( GrassFlash.flashShader.uniforms ),
            fragmentShader: GrassFlash.flashShader.fragmentShader,
            vertexShader: GrassFlash.flashShader.vertexShader,
            transparent: true,
            side: 2,
            depthWrite:false,
            blending:THREE.CustomBlending,
            blendSrc:THREE.OneFactor,
            blendDst:THREE.OneMinusSrcAlphaFactor,
            blendEquation:THREE.AddEquation,
            
            // blending:THREE.CustomBlending,
            // blendSrc:THREE.DstAlphaFactor,
            // blendDst:THREE.OneMinusSrcAlphaFactor,
            // blendEquation:THREE.AddEquation,
            // blendSrcAlpha:THREE.ZeroFactor,
            // blendDstAlpha:THREE.OneFactor,
            // blendEquationAlpha:THREE.AddEquation
        } );

        this.grassGeometry;//草的网格体
        this.grassMain;//草的顶层
        const matrix = new THREE.Matrix4();
        const scale = new THREE.Vector3( 1, 1, 1 );

        const loader = new THREE.TextureLoader();
        loader.load(m_run.projectPath+"/texture/grass.jpg",tex=>{
            this.material.uniforms[ 'tDuff' ].value = tex;
            this.setGrass(this.material);
        });

        this.update = function(event){
            this.material.uniforms[ 'time' ].value += event.delta/800;
        }

        this.setGrass = function(mat){
            this.grassGeometry = new THREE.PlaneGeometry(1.5,0.8,1,5);
            this.grassMain = new THREE.InstancedMesh( this.grassGeometry, mat, grass.children.length );
            for ( let i = 0; i < this.grassMain.count; i ++ ) {

                matrix.compose( grass.children[i].position, grass.children[i].quaternion, scale );
                this.grassMain.setMatrixAt( i, matrix );

            }
            sce.scene.add(this.grassMain);

            // let p = new THREE.PlaneGeometry(15,8,1,10);
            // scene.add(new THREE.Mesh(p,mat));
            // for (let i = 0; i < grass.children.length; i++) {
            //     grass.children[i].material = this.material;
            // }
            // grass.visible = true;
        }
    }
}

GrassFlash.flashShader = {
    uniforms:{
        time:{
            value: 0
        },
        tDuff:{
            value: null
        },
        windPoint:{
            value: new THREE.Vector3()
        }
    },
    vertexShader:
    `
    uniform float time;
    uniform vec3 windPoint;
    varying vec2 vUv;
    varying float height;
    varying float width;
    void main() {
        vUv = uv;
        vec4 localPosition = instanceMatrix * vec4( position, 1.0 );//本地坐标
        float xrange = (-localPosition.y + 0.4)/0.8;
        xrange = xrange * xrange;
        height = xrange;
        // // localPosition.z = 0.2 * xrange * width;
        vec4 modelPosition = modelMatrix * localPosition;//世界坐标
        //获取物体点到风电的单位向量
        vec3 dir = modelPosition.xyz - windPoint;
        float dis = distance(modelPosition.xyz,windPoint);
        dir.y = 0.0;
        dir = dir/dis;
        // //
        width = 0.1 * sin(0.3*dis+time) + 0.1;
        modelPosition.xyz = modelPosition.xyz + dir * (xrange) * width;

        vec4 viewPosition = viewMatrix * modelPosition;//视锥坐标
        vec4 projectedPosition = projectionMatrix * viewPosition;//屏幕坐标
        gl_Position = projectedPosition;
    }
    `,
    fragmentShader:
    `
    uniform sampler2D tDuff;
    varying vec2 vUv;
    varying float height;
    varying float width;

    vec3 colorLerp(vec3 color1,vec3 color2,float range){
        return (color1 - color2) * range + color2;
    }

    void main() {
        vec4 tex = texture2D( tDuff, vUv );
        float alp = (tex.r + tex.g + tex.b)/3.0;
        // vec3 gre = tex.rgb * colorLerp(vec3(0.48,0.86,0.29),vec3(0.8,1.0,0.7),height);
        vec3 gre = tex.rgb * colorLerp(vec3(0.78,0.89,0.69),vec3(0.48,0.76,0.29),height+0.1);
        // vec3 gre = tex.rgb * colorLerp(vec3(0.38,0.76,0.19),vec3(0.68,0.89,0.69),height);
        // vec3 gre = tex.rgb * colorLerp(vec3(0.38,0.76,0.19),vec3(0.58,0.89,0.39),height);
        gl_FragColor = vec4( gre , alp*1.0 );
        // gl_FragColor = vec4( 1.0,1.0,1.0,1.0 );
    }
    `,
}