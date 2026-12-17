class PlayerSelect{
    constructor(player,json1,json2){
        const scope = this;
        let main = player;//选人的角色
        let data = json1;//选人相关的配置数据
        let playerData = json2;//角色相关数据
        let container;//内嵌的3d人物选择div
        let m_renderer = false,m_scene,m_camera;//自身创建渲染器
        let playerPoint,fixPoint;//人物的存储点位
        let last;//上一触碰点
        let targetRot = 0;//拖尾旋转缓存
        let changeMsg = false;//角色的更换信息，用于多人同步信息发送
        this.isRender = false;//是否渲染选择器
        this.playerType = 0;//角色的创建类型
        this.npcData = new Map();//创建假人的位置，需要提供id才会存入

        //初始化选人渲染器
        this.initRenderer = function(id){
            if(m_renderer) return;
            container = document.getElementById(id);
            m_renderer = new THREE.WebGLRenderer( { antialias: true,alpha : true } );
            m_renderer.setPixelRatio( window.devicePixelRatio ); 
		    m_renderer.outputEncoding = THREE.sRGBEncoding;
		    container.appendChild( m_renderer.domElement );
            initScene();
            scope.updateSize();
        }

        this.update = function(event){
            main.update(event);
            playerPoint.rotation.y = playerPoint.rotation.y + (targetRot - playerPoint.rotation.y)* data.rotSpeed;
            m_renderer.render(m_scene,m_camera);
        }

        this.pointerdown = function(event){
            if(scope.isRender===false) return;
            last = event.clientX;
        }

        this.pointermove = function(event){
            if(scope.isRender===false) return;
            targetRot += (event.clientX - last) * data.trailSpeed;
            last = event.clientX;
        }

        //更新屏幕长宽
        this.updateSize = function(){
            m_renderer.setSize(container.clientWidth,container.clientHeight);
            m_camera.aspect = container.clientWidth / container.clientHeight;
            m_camera.updateProjectionMatrix();
        }

        //在选人界面显示
        this.showInSelect = function(){
            if(m_renderer===false) return;
            if(scope.isRender===true) return;
            fixPoint.add(main.main);
            scope.isRender = true;
        }

        //在3D主界面显示
        this.showInScene = function(){
            if(m_renderer===false) return;
            if(scope.isRender===false) return;
            main.mainOrigin();
            scope.isRender = false;
            if(changeMsg!==false){
                if(scope.playerType===0) main.sendSetPlayer(changeMsg);
                else main.sendClothes();
                changeMsg = false;
            }
        }

        //更换角色，该方法只适用基础类型0
        this.changePlayer = function(id,callback){
            if(scope.playerType===0){
                let newMain = false;
                for (let i = 0; i < playerData.basePlayer.length; i++) {
                    if(playerData.basePlayer[i].id===id){
                        newMain = playerData.basePlayer[i];
                        break;
                    }
                }
                if(newMain) {
                    if(main.main.name==newMain.mainPath) return;
                    changeMsg = newMain.mainPath;
                    let oldMain = main.main;
                    main.setPlayerAsy(newMain.mainPath,()=>{
                        if(scope.isRender){
                            main.mainOrigin(oldMain);
                            fixPoint.add(main.main);
                        }
                        if(callback) callback();
                    });
                }
            }
        }

        //更换服装，该方法只适用于类型1
        this.changeDress = function(name,callback){
            if(scope.playerType===1){
                main.wearClothes(name,callback);
                changeMsg = true;
            }
        }

        //创建假人
        this.createNPC = function(sceneName,id,type,callback){
            if(scope.playerType===0){
                let find = playerData.basePlayer.findIndex((p)=>{return p.id==type});
                if(find<0) {
                    if(callback) callback(false);
                    console.log("创建人物失败！失败原因：传入非法角色类型");
                    return;
                }
                find = playerData.basePlayer[find];
                const add = new NetPlayer();
                add.sceneName = sceneName;
                add.loader = m_run.loaderManager;
                add.initAsy(find.playerPath,()=>{
                    add.setPlayerAsy(find.mainPath,()=>{
                        if(id) {
                            add.id = id;
                            scope.npcData.set(id,add);
                        }
                        if(callback) callback(add);
                    });
                });
            }
        }

        function initScene(){
            m_scene = new THREE.Scene();
            m_camera = new THREE.PerspectiveCamera( 50, 1,0.01, 1000 );
            m_scene.add(getChild(scene,"light").clone());
            playerPoint = new THREE.Group();
            m_scene.add(playerPoint);
            fixPoint = new THREE.Group();
            playerPoint.add(fixPoint);
            fixPoint.position.fromArray(data.fixPos);
            m_camera.position.fromArray(data.lookPos);
        }
    }
}