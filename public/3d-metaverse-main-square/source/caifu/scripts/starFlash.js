class StarFlash{
    constructor(sce){
        const scope = this;
        let starCount = -1;//星星的数量
        const geometry = new THREE.BufferGeometry();//数据网格
        let positions;//星星的点位
		let colors;//星星的颜色
        let particlesData = [];//星星运动的数据
        const color = new THREE.Vector3();
        const starPoint = new THREE.Vector3();//星星的中心点
        const normalColor = new THREE.Vector3(0.8,0.8,0.8);
        const lightColor = new THREE.Vector3(0,0.8,1);
        let starRange;//星星的运动范围
        this.material;//材质
        this.pointsObject;//点位的总物体
        this.lx;//流星的物体
        let lxShow,lxPoints;//流星的显示物体
        let lxMap;//流星的贴图
        let lxcount = -1;//流星的计数器
        const lxRange = new THREE.Vector2(-0.7,0.8);//流星的运动范围
        const speed = 0.0005;

        this.init = function(point,pointSize,range,count){
            if(count<0) return;
            starCount = count;
            starPoint.copy(point);
            positions = new Float32Array( count * 3 );
            colors = new Float32Array( count * 3 );
            starRange = range/2;
            for ( let i = 0; i < count; i ++ ) {

                // positions

                const x = Math.random() * range - starRange + point.x;
                const y = Math.random() * range - starRange + point.y;
                const z = Math.random() * range - starRange + point.z;

                positions[i*3] = x;
                positions[i*3+1] = y;
                positions[i*3+2] = z;

                // colors

                // const vx = ( x / n ) + 0.5;
                // const vy = ( y / n ) + 0.5;
                // const vz = ( z / n ) + 0.5;

                // color.setRGB( 1, 1, 0 );

                colors[i*3] = normalColor.x;
                colors[i*3+1] = normalColor.y;
                colors[i*3+2] = normalColor.z;

                particlesData.push( {
                    velocity: new THREE.Vector3( - 1 + Math.random() * 2, - 1 + Math.random() * 2, - 1 + Math.random() * 2 ),
                    time: -Math.random() * 6 
                } );
            }

            geometry.setAttribute( 'position', new THREE.BufferAttribute( positions, 3 ).setUsage( THREE.DynamicDrawUsage ) );
			geometry.setAttribute( 'color', new THREE.BufferAttribute( colors, 3 ).setUsage( THREE.DynamicDrawUsage ) );

            scope.material = new THREE.PointsMaterial( { 
                size: pointSize,
                vertexColors: true,
                transparent: true,
                sizeAttenuation: false,
                blending:THREE.CustomBlending,
                blendSrc:THREE.OneFactor,
                blendDst:THREE.OneMinusSrcColorFactor,
                blendEquation:THREE.AddEquation
            } );
            scope.pointsObject = new THREE.Points( geometry, scope.material );
			sce.scene.add( scope.pointsObject );
            scope.pointsObject.visible = false;
            scope.pointsObject.renderOrder = 2;
            lxShow = getChild(scope.lx,"star");
            lxPoints = getChild(scope.lx,"points");
            loadTexture();
        }

        this.update = function(event){
            for (let i = 0; i < particlesData.length; i++) {
                const particleData = particlesData[i];
                positions[i*3]+=(particleData.velocity.x*event.delta*speed);
                positions[i*3+1]+=(particleData.velocity.y*event.delta*speed);
                positions[i*3+2]+=(particleData.velocity.z*event.delta*speed);
                // if ( positions[ i * 3 ] < starPoint.x - starRange || positions[ i * 3 ] > starPoint.x + starRange )
                //     particleData.velocity.x = - particleData.velocity.x;

                // if ( positions[ i * 3 + 1 ] < starPoint.y - starRange || positions[ i * 3 + 1 ] > starPoint.y + starRange )
                //     particleData.velocity.y = - particleData.velocity.y;

                // if ( positions[ i * 3 + 2 ] < starPoint.z - starRange || positions[ i * 3 + 2 ] > starPoint.z + starRange )
                //     particleData.velocity.z = - particleData.velocity.z;

                if(positions[ i * 3 ] < starPoint.x - starRange){
                    positions[ i * 3 ] = starPoint.x - starRange;
                    particleData.velocity.x = Math.abs(particleData.velocity.x);
                }else if(positions[ i * 3 ] > starPoint.x + starRange){
                    positions[ i * 3 ] = starPoint.x + starRange;
                    particleData.velocity.x = -Math.abs(particleData.velocity.x);
                }

                if(positions[ i * 3 + 1 ] < starPoint.y - starRange){
                    positions[ i * 3 + 1 ] = starPoint.y - starRange;
                    particleData.velocity.y = Math.abs(particleData.velocity.y);
                }else if(positions[ i * 3 + 1 ] > starPoint.y + starRange){
                    positions[ i * 3 + 1 ] = starPoint.y + starRange
                    particleData.velocity.y = -Math.abs(particleData.velocity.y);
                }

                if(positions[ i * 3 + 2 ] < starPoint.z - starRange){
                    positions[ i * 3 + 2 ] = starPoint.z - starRange;
                    particleData.velocity.z = Math.abs(particleData.velocity.z);
                }else if(positions[ i * 3 + 2 ] > starPoint.z + starRange){
                    positions[ i * 3 + 2 ] =starPoint.z + starRange;
                    particleData.velocity.z = -Math.abs(particleData.velocity.z);
                }

                // const ctemp = new THREE.Vector3();
                if(particleData.time<0) {
                    particleData.time+=event.delta/1000;
                }else{
                    particleData.time+=event.delta/1000;
                    if(particleData.time<1){
                        color.copy(normalColor);
                        color.lerpVectors(normalColor,lightColor,particleData.time);
                        colors[i*3] = color.x;
                        colors[i*3+1] = color.y;
                        colors[i*3+2] = color.z;
                    }else if(particleData.time<4){
                        //停止
                    }else if(particleData.time<5){
                        color.copy(lightColor);
                        color.lerpVectors(lightColor,normalColor,particleData.time - 4);
                        colors[i*3] = color.x;
                        colors[i*3+1] = color.y;
                        colors[i*3+2] = color.z;
                    }else{
                        particleData.time = -6;
                    }
                }
            }
            geometry.attributes.position.needsUpdate = true;
            geometry.attributes.color.needsUpdate = true;
            updateLX(event);
        }

        function updateLX(event){
            if(lxMap){
                if(lxcount<0) lxcount+=event.delta/1000;
                else if(lxcount<1){
                    lxMap.offset.y = (lxRange.y - lxRange.x) * lxcount + lxRange.x;
                    lxcount+=event.delta/2000;
                }else {
                    lxcount = -2;
                    const r = Math.floor(Math.random()*lxPoints.children.length);
                    lxShow.position.copy(lxPoints.children[r].position);
                    lxShow.quaternion.copy(lxPoints.children[r].quaternion);
                }
            }
        }

        function loadTexture(){
            const loader=new THREE.TextureLoader();
            loader.load(m_run.projectPath+"/texture/star.jpg",t1=>{
                scope.material.map = t1;
                scope.material.alphaMap = t1;
                scope.material.needsUpdate = true;
                scope.pointsObject.visible = true;
                lxShow.visible = false;
                loader.load(m_run.projectPath+"/texture/lx.jpg",t2=>{
                    lxMap = t2;
                    lxMap.encoding = THREE.sRGBEncoding;
                    const mat = new THREE.MeshBasicMaterial ( {
                        map:lxMap,
                        blending:2,
                        depthWrite:false,
                    } );
                    lxMap.offset.y = lxRange.x;
                    lxShow.material = mat;
                    lxShow.renderOrder = 1;
                    window.yy = lxShow;//需要删除
                    lxShow.visible = true;
                });
            });
        }
    }
}