class SceneEffect{
    constructor(sce,xiaoguo,main,isdev){
        const scope = this;
        this.coins = getChild(xiaoguo,"yb");
        this.diban = getChild(xiaoguo,"diban");
        this.weilan = getChild(xiaoguo,"weilan");
        this.guide = getChild(xiaoguo,"guide");
        this.midguide = getChild(xiaoguo,"midflash");
        this.arrow = getChild(xiaoguo,"arrow");
        this.mirrorFloor = getChild(xiaoguo,"mirror");
        this.boli = getChild(xiaoguo,"boli");
        this.midLine = getChild(xiaoguo,"midLine");
        this.maplight = getChild(xiaoguo,"maplight");
        this.mapRot = false;
        this.doorRot = false;
        this.guideMat;
        this.mirror;
        this.mirrorMat;
        this.skipMat;
        const boxCheck = new BoxPoint();//盒子检测
        const point_y = scope.coins.position.y;
        const loader = new THREE.TextureLoader();
        const doorRay = new THREE.Raycaster();//射线组件
        doorRay.far = 3.5;//开门距离
        const doorLeft = new THREE.Vector3(1,0,0);
        const doorRight = new THREE.Vector3(-1,0,0);
        const doorPlayer = new THREE.Vector3();
        const effectParent = new THREE.Group();
        sce.scene.add(effectParent);
        let doorOpen = false;//是否开门
        let doorValue = 0;//门开的程度
        this.pointRay = new MouseRay();//ui的点击射线
        let currentEnter = -1;//当前进入的id
        let gzAction = false;//光柱的效果
        let szrAction = false;//数字人效果
        let szrplane;//数字人的平面
        const szrlook = new THREE.Vector3();//数字人看向的点
        // const mlineMats = [];//mline的材质数组
        let mlineMat = false;
        let amapAction = false;//两侧动画

        function initTrees(callback){
            callback();
            return;
            const matrix = new THREE.Matrix4();
            let mat;
            m_run.loaderManager.loadObject("scene/tree1.json",2,false,(temp)=>{
                const treeParent = getChild(main,"tree1");
                mat = temp.content.material;
                const tree1 = new THREE.InstancedMesh( temp.content.geometry, mat, treeParent.children.length );
                for ( let i = 0; i < tree1.count; i ++ ) {
                    matrix.compose( treeParent.children[i].position, treeParent.children[i].quaternion, treeParent.children[i].scale );
                    tree1.setMatrixAt( i, matrix );
                }
                effectParent.add(tree1);
                // callback();
            });
            m_run.loaderManager.loadObject("scene/tree2.json",1,false,(temp)=>{
                const treeParent = getChild(main,"tree2");
                const tree1 = new THREE.InstancedMesh( temp.content.geometry, mat, treeParent.children.length );
                for ( let i = 0; i < tree1.count; i ++ ) {
                    matrix.compose( treeParent.children[i].position, treeParent.children[i].quaternion, treeParent.children[i].scale );
                    tree1.setMatrixAt( i, matrix );
                }
                effectParent.add(tree1);
                // callback();
            });
            m_run.loaderManager.loadObject("scene/tree3.json",1,false,(temp)=>{
                const treeParent = getChild(main,"tree3");
                const tree1 = new THREE.InstancedMesh( temp.content.geometry, temp.content.material, treeParent.children.length );
                for ( let i = 0; i < tree1.count; i ++ ) {
                    matrix.compose( treeParent.children[i].position, treeParent.children[i].quaternion, treeParent.children[i].scale );
                    tree1.setMatrixAt( i, matrix );
                }
                effectParent.add(tree1);
                callback();
            });
        }

        initTrees(()=>{
            loader.load(m_run.projectPath+"/texture/light.jpg",t2=>{
                t2.encoding = THREE.sRGBEncoding;
                scope.weilan.children[1].material.map = t2;
                scope.weilan.children[1].material.needsUpdate = true;
                // scope.weilan.children[0].material.envMap = m_run.custom_Run.spflash.skyTexture;
                scope.weilan.children[0].material.needsUpdate = true;
                loader.load(m_run.projectPath+"/texture/line4.jpg",t4=>{
                    t4.encoding = THREE.sRGBEncoding;
                    t4.wrapS = t4.wrapT = THREE.RepeatWrapping;
                    // scope.boli.children[0].material.envMap = m_run.custom_Run.spflash.skyTexture;
                    initGuide(t4);
                    // if(!m_run.isiOS) initMirror();
                    // initSkipDoor();
                    // initBox();//初始化进入区域
                    initMaplight(initGX);//初始化灯光图
                });
                // loader.load(m_run.projectPath+"/texture/arrow.png",t4=>{
                //     t4.encoding = THREE.sRGBEncoding;
                //     t4.wrapS = t4.wrapT = THREE.RepeatWrapping;
                //     initArrow(t4);
                // });
                // loader.load(m_run.projectPath+"/texture/xingkong.jpg",temp3=>{
                //     // t3.encoding = THREE.sRGBEncoding;
                //     scope.weilan.children[0].material.envMap = m_run.custom_Run.spflash.skyTexture;
                //     console.log(scope.weilan.children[0].material);
                //     // scope.weilan.children[0].material.needsUpdate = true;
                //     loader.load(m_run.projectPath+"/texture/line3.png",t4=>{
                //         t4.encoding = THREE.sRGBEncoding;
                //         t4.wrapS = t4.wrapT = THREE.RepeatWrapping;
                //         scope.boli.children[0].material.envMap = m_run.custom_Run.spflash.skyTexture;
                //         initGuide(t4);
                //         initMirror();
                //     });
                // });
            });
        });

        function initBox(){
            if(isdev) return;
            const box = getChild(main,"box");
            for (let i = 0; i < box.children.length; i++) {
                boxCheck.analysisBox(box.children[i]);
            }
            boxCheck.onTriggerEnter = enterBox;
            boxCheck.onTriggerExit = exitBox;
            boxCheck.point = m_run.player.user.position;
        }

        function enterBox(obj){
            currentEnter = obj.id;
            const point = getChild(obj,"point");
            if(point){
                if(obj.id==currentEnter){
                    const dir = new THREE.Vector3();
                    point.getWorldPosition(dir);
                    dir.sub(m_run.player.user.position);
                    m_run.controls.lookLevel(dir);
                }
                m_run.player.stopMoveNet(1);
                scope.pointRay.clickObject = point;
            }
            m_run.custom_Run.enterBox(obj);
        }

        function exitBox(obj){
            scope.pointRay.clickObject = false;
            m_run.custom_Run.exitBox(obj);
        }

        function initGuide(tex){
            //scope.guide.visible = true;
            scope.guideMat = new THREE.ShaderMaterial( {
                uniforms: THREE.UniformsUtils.clone( SceneEffect.guideShader.uniforms ),
                fragmentShader: SceneEffect.guideShader.fragmentShader,
                vertexShader: SceneEffect.guideShader.vertexShader,
                side: 2,
                blending:2,
                transparent:true,
                depthWrite:false
            } );

            scope.guideMat.uniforms[ 'mainTex' ].value = tex;
            scope.guide.material = scope.guideMat;
            scope.midguide.material = scope.guideMat;
            let temp = getChild(xiaoguo,"line6");
            temp.material = scope.guideMat;
            scope.guide.visible = true;
            scope.midguide.visible = true;
            scope.guide.renderOrder = 1;
            scope.midguide.renderOrder = 1;
        }
        function initArrow(tex){
            //scope.guide.visible = true;
            scope.guideArrow = new THREE.ShaderMaterial( {
                uniforms: THREE.UniformsUtils.clone( SceneEffect.guideShader.uniforms ),
                fragmentShader: SceneEffect.guideShader.fragmentShader,
                vertexShader: SceneEffect.guideShader.vertexShader,
                side: 2,
                blending:2,
                transparent:true,
                depthWrite:false
            } );
            scope.guideArrow.uniforms[ 'mainTex' ].value = tex;
            scope.arrow.material = scope.guideArrow;
            scope.arrow.material = scope.guideArrow;
            scope.arrow.visible = true;
            scope.arrow.visible = true;
            scope.arrow.renderOrder = 1;
            scope.arrow.renderOrder = 1;
        }

        this.customClick = function(event){
            if(scope.pointRay.clickObject){
                scope.pointRay.raycastOne(event);
                if(scope.pointRay.keep){
                    if(scope.pointRay.keep.object.parent.name=="person"){
                        // m_run.custom_Run.changePerson();
                        window.$go_personal_space();
                    }else{
                        switch (scope.pointRay.keep.object.parent.name) {
                            case "jieqian":
                                if(window.$go_money_borrow){
                                    window.$go_money_borrow();
                                }
                                break;

                            case "zhuanqian":
                                if(window.$get_cash_fin_prod_list){
                                    window.$get_cash_fin_prod_list().then((list)=>{
                                        if(list && list.length>0){
                                            window.$go_money_earn({id:list[0].id});
                                        }else{
                                            console.log("获取不到赚钱列表");
                                        }
                                    }).catch((err)=>{
                                        console.log("接口错误：",err);
                                    });
                                }
                                break;

                            case "zanqian":
                                if(window.$go_money_gather){
                                    window.$go_money_gather();
                                }
                                break;

                            case "shengqian":
                                if(window.$go_money_save){
                                    window.$go_money_save();
                                }
                                break;

                            case "huaqian":
                                if(window.$go_money_spend){
                                    // window.$go_money_spend();
                                    // window.open("https://i.xiu.ccb.com/v3/m/2vfwg2/");
                                    window.$go_money_spend();
                                }
                                break;

                            case "guanqian":
                                if(window.$go_money_manage){
                                    window.$go_money_manage();
                                }
                                break;

                            default:
                                break;
                        }
                        // alert("跳转手机银行界面，id为："+scope.pointRay.keep.object.parent.name);
                    }
                    return false;
                }else{
                    return true;
                }
            }
            return true;
        }

        this.update = function(event){
            const frame = event.delta/1000;
            scope.coins.position.y = point_y + 0.5 * Math.sin(event.time/500);
            scope.coins.rotateY(frame);
            if(scope.guideMat) scope.guideMat.uniforms[ 'time' ].value += event.delta/2000;
            // for (let i = 0; i < mlineMats.length; i++) {
            //     mlineMats[i].uniforms[ 'time' ].value += event.delta/2000;
            // }
            if(mlineMat) mlineMat.uniforms[ 'time' ].value -= event.delta/2000;
            if(scope.skipMat) scope.skipMat.uniforms[ 'time' ].value = event.time/1000;
            scope.midLine.material.map.offset.y -= event.delta/10000;
            boxCheck.update(event);
            if(scope.mapRot) scope.mapRot.rotation+=frame;
            if(scope.doorRot) scope.doorRot.rotation.y+=frame;
            scope.arrow.material.map.offset.y -= frame * 0.3;
            if(szrAction) {
                gzAction.update(event);
                szrAction.update(event);
                // amapAction.update(event);
                szrlook.copy(camera.position);
                szrlook.y = szrplane.position.y;
                szrplane.lookAt(szrlook);
            }
            // scope.mapRot.rotateZ(event.delta/2000);
        }

        function updateDoor(){
            if(isdev) return;
            doorPlayer.copy(m_run.player.user.position);
            doorPlayer.y = 3;
            // console.log(doorPlayer);
            doorRay.set(doorPlayer,doorLeft);
            let list = doorRay.intersectObject(scope.guide);
            if(list.length!=0){
                openDoor(list[0].point);
                return;
            }
            doorRay.set(doorPlayer,doorRight);
            list = doorRay.intersectObject(scope.guide);
            if(list.length!=0){
                openDoor(list[0].point);
                return;
            }
            closeDoor();
        }

        function openDoor(point){
            scope.guideMat.uniforms[ 'point' ].value.copy(point);
            doorOpen = true;
        }

        function closeDoor(){
            doorOpen = false;
        }

        function initMirror(){
            scope.mirrorMat = new THREE.ShaderMaterial( {
                uniforms: THREE.UniformsUtils.clone( SceneEffect.mirrorShader.uniforms ),
                fragmentShader: SceneEffect.mirrorShader.fragmentShader,
                vertexShader: SceneEffect.mirrorShader.vertexShader
            } );
            scope.mirror = new Reflector(new THREE.PlaneGeometry( 1, 1 ),scope.mirrorMat,scope.mirrorFloor,{
                clipBias: 0.003
            });
            scope.mirror.scale.set(150,150,150);
            scope.mirrorFloor.onBeforeRender = function ( renderer, scene, camera ) {
                scope.mirror.updateRender(renderer, scene, camera);
            }
            scope.mirrorMat.uniforms[ 'mainTex' ].value = scope.mirrorFloor.material.map;
            scope.mirrorFloor.material = scope.mirrorMat;
            scope.mirror.rotateX(-Math.PI/2);
            effectParent.add(scope.mirror);
        }

        function initSkipDoor(){
            loader.load(m_run.projectPath+"/texture/door.jpg",t1=>{
                loader.load(m_run.projectPath+"/texture/noice.jpg",t2=>{
                    scope.skipMat = new THREE.ShaderMaterial( {
                        uniforms: THREE.UniformsUtils.clone( SceneEffect.skipShader.uniforms ),
                        fragmentShader: SceneEffect.skipShader.fragmentShader,
                        vertexShader: SceneEffect.skipShader.vertexShader,
                        blending:THREE.AdditiveBlending,
                        transparent:true
                    } );
                    t2.wrapS = t2.wrapT = THREE.RepeatWrapping;
                    scope.skipMat.uniforms[ 'mainTex' ].value = t1;
                    scope.skipMat.uniforms[ 'noiceTex' ].value = t2;
                    const door = new THREE.Mesh(new THREE.PlaneGeometry(1,1),scope.skipMat);
                    effectParent.add(door);
                    door.position.set(-3.677,2.172,-53.129);
                    door.scale.set(11,11,11);
                    door.rotation.z = - 1.67;
                    loader.load(m_run.projectPath+"/texture/back.jpg",t3=>{
                        const backMat = new THREE.ShaderMaterial( {
                            uniforms: THREE.UniformsUtils.clone( SceneEffect.backShader.uniforms ),
                            fragmentShader: SceneEffect.backShader.fragmentShader,
                            vertexShader: SceneEffect.backShader.vertexShader,
                            transparent:true
                        } );
                        backMat.uniforms[ 'mainTex' ].value = t3;
                        const doorBack = new THREE.Mesh(new THREE.PlaneGeometry(1,1),backMat);
                        doorBack.position.set(-3.677,2.172,-53.203);
                        doorBack.scale.set(14.687,14.687,14.687);
                        doorBack.renderOrder = -1;
                        window.uu = doorBack;
                        effectParent.add(doorBack);
                    });
                });
            });
        }

        let mapIndex = 0;
        function initMaplight(callback){
            if(mapIndex>=scope.maplight.children.length) {
                callback();
                return;
            }
            loader.load(m_run.projectPath+"/texture/"+scope.maplight.children[mapIndex].name+".jpg?v=2",map=>{
                const name = scope.maplight.children[mapIndex].name;
                if(name=="midmap"){
                    scope.mapRot = map;
                    map.center.set(0.5,0.5);
                }else if(name=="door"){
                    scope.doorRot = scope.maplight.children[mapIndex];
                    // map.center.set(0.5,0.5);
                }else if(name.startsWith("guang")){
                    map.wrapS = THREE.RepeatWrapping;
                }
                const mat = new THREE.MeshBasicMaterial ( {
                    map:map,
                    blending:2,
                    depthWrite:false
                } );
                map.encoding = THREE.sRGBEncoding;
                scope.maplight.children[mapIndex].material = mat;
                mapIndex++;
                initMaplight(callback);
            });
        }

        //初始化光效
        function initGX(){
            loader.load(m_run.projectPath+"/texture/gz.jpg",map=>{
                map.encoding = THREE.sRGBEncoding;
                const mat = new THREE.MeshBasicMaterial ( {
                    map:map,
                    blending:2,
                } );
                gzAction = new MapAnimation(map,6,6);
                gzAction.init();
                gzAction.play();
                gzAction.setSpeed(0.3);
                gzAction.allCount = 34;
                const gz = getChild(xiaoguo,"gz");
                gz.material=mat;
                gz.visible = true;
                loader.load(m_run.projectPath+"/texture/sides.jpg",map2=>{
                    map2.encoding = THREE.sRGBEncoding;
                    const sides = getChild(xiaoguo,"sides");
                    const mat2 = new THREE.ShaderMaterial( {
                        uniforms: THREE.UniformsUtils.clone( SceneEffect.maplightShader.uniforms ),
                        fragmentShader: SceneEffect.maplightShader.fragmentShader,
                        vertexShader: SceneEffect.maplightShader.vertexShader,
                        blending:2,
                    } );
                    mat2.uniforms["mainTex"].value = map2;
                    sides.material = mat2;
                    loader.load(m_run.projectPath+"/texture/szr2.png",map3=>{
                        map3.encoding = THREE.sRGBEncoding;
                        szrplane = getChild(main,"szr");
                        szrAction = new MapAnimation(map3,5,4);
                        szrAction.init();
                        szrAction.play();
                        szrAction.setSpeed(0.1);
                        szrplane.material.map = map3;
                        szrplane.visible = true;
                        szrplane.material.depthWrite = false;
                        initGX2();
                    });
                });
            });
        }

        function initGX2(callback){
            loader.load(m_run.projectPath+"/texture/line5.jpg",map=>{
                map.encoding = THREE.sRGBEncoding;
                map.wrapS = map.wrapT = THREE.RepeatWrapping;
                const mline = getChild(xiaoguo,"mline");
                mlineMat = new THREE.ShaderMaterial( {
                    uniforms: THREE.UniformsUtils.clone( SceneEffect.guideShader.uniforms ),
                    fragmentShader: SceneEffect.guideShader.fragmentShader,
                    vertexShader: SceneEffect.guideShader.vertexShader,
                    blending:2,
                    side:2,
                    transparent:true,
                    depthWrite:false
                } );
                mlineMat.uniforms[ 'mainTex' ].value = map;
                for (let i = 0; i < mline.children.length; i++) {
                    mline.children[i].material = mlineMat;
                    mline.children[i].renderOrder = 1;
                }
                mline.visible = true;
                // loader.load(m_run.projectPath+"/texture/line7.jpg",map2=>{
                //     const mat = new THREE.MeshBasicMaterial( {
                //         map:map2,
                //         blending:2,
                //         transparent:true,
                //         opacity:0.3,
                //     } );
                //     amapAction = new MapAnimation(map2,6,6);
                //     amapAction.allCount = 33;
                //     amapAction.init();
                //     amapAction.play();
                //     amapAction.setSpeed(0.4);
                //     let tp = getChild(xiaoguo,"amap1");
                //     tp.material = mat;
                //     tp.visible = true;
                //     tp = getChild(xiaoguo,"amap2");
                //     tp.material = mat;
                //     tp.visible = true;
                // });
            });
        }
    }
}

SceneEffect.guideShader = {
    uniforms:{
        mainTex:{
            value: null
        },
        time:{
            value: 0
        }
    },
    vertexShader:
    `
    varying vec2 vUv;
    varying vec4 worldPosition;
    void main() {
        vUv = uv;
        worldPosition = modelMatrix * vec4( position, 1.0 );
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
    `,
    fragmentShader:
    `
    uniform sampler2D mainTex;
    uniform float time;
    varying vec2 vUv;
    varying vec4 worldPosition;
    void main() {
        vec2 uv2 = vUv;
        uv2.x = uv2.x - time;
        vec4 tex = texture2D( mainTex, uv2 );
        // float alp = 0.4;
        // if(abs(worldPosition.x - point.x)<2.0){
        //     if(abs(worldPosition.y - point.y)<3.0*doorValue && abs(worldPosition.z - point.z)<2.5*doorValue){
        //         alp = 0.0;
        //     }
        // }
        gl_FragColor = vec4( tex.rgb,1.0 );
    }
    `,
}

SceneEffect.mirrorShader = {
    uniforms:{
        mainTex:{
            value: null
        },
        tDiffuse: {
            value: null
        },
        textureMatrix: {
            value: null
        }
    },
    vertexShader:
    `
    uniform mat4 textureMatrix;
    varying vec2 vUv;
    varying vec4 worldPosition;
    varying vec4 vUv2;
    void main() {
        vUv = uv;
        worldPosition = modelMatrix * vec4( position, 1.0 );
        vec3 wPos = worldPosition.xzy;
        wPos.z = 0.0;
        wPos.y = -wPos.y;
        wPos = wPos/150.0;
        vUv2 = textureMatrix * vec4( wPos, 1.0 );
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
    `,
    fragmentShader:
    `
    uniform sampler2D mainTex;
    uniform sampler2D tDiffuse;
    varying vec2 vUv;
    varying vec4 vUv2;
    varying vec4 worldPosition;
    void main() {
        vec4 base = texture2DProj( tDiffuse, vUv2 );
        vec4 tex = texture2D( mainTex, vUv );
        gl_FragColor = vec4( tex.rgb*0.8 + base.rgb*0.2 ,1.0 );
    }
    `,
}

SceneEffect.skipShader = {
    uniforms:{
        mainTex:{
            value: null
        },
        noiceTex:{
            value: null
        },
        time:{
            value: 0
        }
    },
    vertexShader:
    `
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4( position, 1.0 );
    }
    `,
    fragmentShader:
    `
    uniform sampler2D mainTex;
    uniform sampler2D noiceTex;
    uniform float time;
    varying vec2 vUv;
    void main() {
        vec2 uv2 = vUv;
        uv2.x += time * 0.05;
        vec4 noice = texture2D( noiceTex, uv2 );
        uv2 = vUv;
        uv2.x = uv2.x + 0.01*(noice.r-0.5);
        uv2.y = uv2.y + 0.01*(noice.r-0.5);
        vec4 tex = texture2D( mainTex, uv2 );
        gl_FragColor = vec4( tex.rgb * vec3(0.0,0.88,1.0) ,1.0 );
    }
    `,
}

SceneEffect.backShader = {
    uniforms:{
        mainTex:{
            value: null
        }
    },
    vertexShader:
    `
    varying vec2 vUv;
    varying vec3 localPosition;
    void main() {
        vUv = uv;
        localPosition = position;
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4( position, 1.0 );
    }
    `,
    fragmentShader:
    `
    uniform sampler2D mainTex;
    uniform sampler2D noiceTex;
    uniform float time;
    varying vec2 vUv;
    varying vec3 localPosition;
    void main() {
        vec2 uv2 = vUv;
        float dis = localPosition.x * localPosition.x + localPosition.y * localPosition.y;
        float alp = 0.0;
        if(dis<0.05) alp = 1.0;
        else if(dis<0.2) alp = 1.0 - 6.666 * (dis - 0.05);
        else alp = 0.0;
        vec4 tex = texture2D( mainTex, uv2 );
        gl_FragColor = vec4( tex.rgb ,alp );
    }
    `,
}

SceneEffect.maplightShader = {
    uniforms:{
        mainTex:{
            value: null
        }
    },
    vertexShader:
    `
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4( position, 1.0 );
    }
    `,
    fragmentShader:
    `
    uniform sampler2D mainTex;
    varying vec2 vUv;
    void main() {
        vec4 tex = texture2D( mainTex, vUv );
        gl_FragColor = vec4( tex.rgb ,1.0 );
    }
    `,
}
