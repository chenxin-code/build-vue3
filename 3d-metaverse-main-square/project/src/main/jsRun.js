const scriptVersion = 162;//脚本版本
importScript("3d-metaverse-main-square/project/src/utils/jsPool.js?v="+scriptVersion);
importScript("3d-metaverse-main-square/project/src/utils/mapAnimation.js?v="+scriptVersion);
importScript("3d-metaverse-main-square/project/src/utils/scene.manager.js?v="+scriptVersion);
importScript("3d-metaverse-main-square/project/src/main/player/player.js?v="+scriptVersion);
importScript("3d-metaverse-main-square/project/src/main/player/netPlayer.js?v="+scriptVersion);
importScript("3d-metaverse-main-square/project/src/main/tools/jsRay.js?v="+scriptVersion);
importScript("3d-metaverse-main-square/project/src/main/netManager.js?v="+scriptVersion);
importScript("3d-metaverse-main-square/project/src/main/tools/rayNavigation.js?v="+scriptVersion);
importScript("3d-metaverse-main-square/project/src/main/player/playerSelect.js?v="+scriptVersion);
// importScript("3d-metaverse-main-square/project/src/trtc/rtcManager.js?v="+scriptVersion);
importScript("3d-metaverse-main-square/project/src/main/tools/jsElement.js?v="+scriptVersion);
importScript("3d-metaverse-main-square/project/plugins/utils/crypto-js.js?v="+scriptVersion);
importScript("3d-metaverse-main-square/project/src/utils/boxPoint.js?v="+scriptVersion);
// importScript("3d-metaverse-main-square/project/src/utils/cookies.js?v="+scriptVersion);
importScript("3d-metaverse-main-square/source/caifu/scripts/baseSpace.js?v="+scriptVersion);

class Run{
    constructor(){
        const scope = this;
        const severListUrl = back_ip()+"/prod-api";
        const priKey1 = "szzhforeignqwert";
        this.loaderManager;//加载组件
        let log = getQueryVariable("log");//编辑日志工具类
        let runProject = window.projectID? window.projectID : getQueryVariable("id");
        this.projectPath = false;//项目路径需要在projectinit后使用
        this.projectData = false;//project.json的数据
        this.sourceData = false;//source.json的数据
        this.playerData = false;//player.json的数据
        let projectDataScene;//加载scene的内容
        let startScene = false;//开始启动的场景
        const sceneMap = new Map();//场景的map缓存
        window.sss = sceneMap;
        let isdev = false;//开发模式还是逛展模式，开发模型不加载人物模型，逛展模式具备人物模型
        let isPreview;//是否预览模式
        let onprogress;//场景加载进度条
        let onrenderStart;//场景加载开始
        let onloadEnd;//场景全部加载结束
        let proAll = 0,proCount = 0;//进度条参数
        let proStart = 0;//加载到该数值直接显示
        let proCurrent = 0;
        let isProgress = false;//是否正在进度条加载
        let isOtherLoading = false;//是否正在加载其他物体
        let isRender = false;
        let taskIndex = 0;//执行加载队列
        const textureActions = [];//动态贴图
        const resCache = {};//动态生成的缓存，用于克隆
        const matCache = {};//材质的缓存
        const texCache = {};//贴图的缓存
        const urlCache = {};//线上资源缓存
        let urlCache2 = false;//墙面资源的缓存
        this.player = false;//角色控制器
        this.playerSelect = false;//角色选择控制器
        this.controls = false;//视角控制器
        this.editorModels = [];//编辑的物体内容
        this.sceneObject;//场景的物体
        this.allScene = {};//所有场景的存储
        this.isMainScene = true;//是否是主场景
        let offset = new THREE.Vector3();//跟随偏移量
        this.floorRay = new MouseRay();//区域射线
        let clickRay = new MouseRay();//点击射线
        let playerRay = new MouseRay();//角色点击射线
        let checkRay = new THREE.Raycaster();//校验射线组件
        let avoidPlayer = false;//是否躲避角色
        let avoidNavigation = new RayNavigation();//躲避角色的寻路组件
        avoidNavigation.isMove = true;
        let record,clickPosX,clickPosY;//鼠标点击校验
        let videoCache = [];//视频缓存
        let clickFirst = false;//用于校验第一次点击，初始化音视频
        const wallDir = 0.3;//距离小于这个数不移动
        const wallSpace = 0.2;//距离墙面距离
        const progressMin = 0.002;//进度条最小速度
        this.op = new Opelement();//元素控制组件
        this.custom_Run = false;//自定义运行
        this.connect = false;//网络连接组件
        this.navigation = new RayNavigation();//寻路组件
        this.process = false;//后处理
        this.trtc = false;//腾讯多人语音
        // this.lastCameraPosition = null; // 上次相机的位置
        this.isiOS = !!navigator.userAgent.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/);//是否是ios
        this.sceneManager = new SceneManager();//场景的管理组件
        this.eventObject = new THREE.Group();//自定义事件的物体
        let rayCheckList;//射线远近校验的数组
        let playerKeep = false;//保留角色
        this.currentPlayerParent = false;//当前场景的角色父物体
        this.limitFloorClick = false;//限制地板点击，为true时是限制，点击地板没反应
        this.playerFixedData;//角色的调整参数
        const uselocal = true;//使用本地资源文件
        const uselocalconfig = true;//使用本地配置文件

        const editorMap = {
            "caifu":"http://43.138.232.115/dh/test/editor/metaverse/"
        };//编辑匹配的地址
        this.getProjectUrl = function(id){
            const temp = uselocal?"":editorMap[id]
            return temp + "3d-metaverse-main-square/source/" + id;
        }

        this.getPreviewPath = function(id){
            return editorMap[id] + "index.html";
        }

        this.getProjectData = function(callback){
            if(scope.projectData == false){
                if(uselocalconfig){
                    // const loader = new THREE.FileLoader();
                    // loader.load(scope.projectPath+"/project.json"+getRailurl(),(t1)=>{
                    //     scope.projectData = JSON.parse(t1);
                    //     callback(scope.projectData);
                    // });
                    loadJsonText(scope.projectPath+"/project.json"+getRailurl(), false, (t1)=>{
                        scope.projectData = JSON.parse(t1);
                        callback(scope.projectData);
                    })
                }else{
                    scope.loadServerData(8,"N",(text)=>{
                        if(text=="{}" || text == false){
                            // const loader = new THREE.FileLoader();
                            // loader.load(scope.projectPath+"/project.json"+getRailurl(),(t1)=>{
                            //     scope.projectData = JSON.parse(t1);
                            //     callback(scope.projectData);
                            // });
                            loadJsonText(scope.projectPath+"/project.json"+getRailurl(), false, (t1)=>{
                              scope.projectData = JSON.parse(t1);
                              callback(scope.projectData);
                            })
                        }else{
                            scope.projectData = JSON.parse(text);
                            callback(scope.projectData);
                        }
                    });
                }
            }else{
                callback(scope.projectData);
            }

        }

        this.getSourceData = function(callback){
            if(scope.sourceData == false){
                if(uselocalconfig){
                    // const loader = new THREE.FileLoader();
                    // loader.load(scope.projectPath+"/source.json"+getRailurl(),(t1)=>{
                    //     scope.sourceData = JSON.parse(t1);
                    //     callback(scope.sourceData);
                    // });
                    loadJsonText(scope.projectPath+"/source.json"+getRailurl(), false, (t1)=>{
                      scope.sourceData = JSON.parse(t1);
                      callback(scope.sourceData);
                    })
                }else{
                    scope.loadServerData(9,"N",(text)=>{
                        if(text=="{}" || text == false){
                            // const loader = new THREE.FileLoader();
                            // loader.load(scope.projectPath+"/source.json"+getRailurl(),(t1)=>{
                            //     scope.sourceData = JSON.parse(t1);
                            //     callback(scope.sourceData);
                            // });
                            loadJsonText(scope.projectPath+"/source.json"+getRailurl(), false, (t1)=>{
                              scope.sourceData = JSON.parse(t1);
                              callback(scope.sourceData);
                            })
                        }else{
                            scope.sourceData = JSON.parse(text);
                            callback(scope.sourceData);
                        }
                    });
                }
            }else{
                callback(scope.sourceData);
            }

        }

        this.getPlayerData = function(callback){
            if(scope.playerData==false){
                if(uselocalconfig){
                    // const loader = new THREE.FileLoader();
                    // loader.load(scope.projectPath+"/player.json"+getRailurl(),(text)=>{
                    //     scope.playerData = JSON.parse(text);
                    //     callback(scope.playerData);
                    // });
                    loadJsonText(scope.projectPath+"/player.json"+getRailurl(), false, (text)=>{
                      scope.playerData = JSON.parse(text);
                      callback(scope.playerData);
                    })
                }else{
                    // const loader = new THREE.FileLoader();
                    // loader.load(scope.projectPath+"/player.json"+getRailurl(),(text)=>{
                    //     scope.playerData = JSON.parse(text);
                    //     callback(scope.playerData);
                    // });
                    loadJsonText(scope.projectPath+"/player.json"+getRailurl(), false, (text)=>{
                      scope.playerData = JSON.parse(text);
                      callback(scope.playerData);
                    })
                }
            }else{
                callback(scope.playerData);
            }

        }

        this.addProjectData = ()=>{
            const xmlhttp = new XMLHttpRequest();
            xmlhttp.open("POST","http://43.138.232.115/prod-api/pano/foreignApi/add");
            xmlhttp.setRequestHeader("Content-Type", "application/json");
            const jsonData = {};
            jsonData.name = "名称";
            jsonData.description = "你好";
            jsonData.fairId = 1;
            jsonData.temporaryJson = "{}";
            jsonData.formalJson = "{}";
            xmlhttp.send(JSON.stringify(jsonData));
            xmlhttp.onload = function(e){
                const data = JSON.parse(xmlhttp.responseText);
                console.log(data);
            }
        }

        this.saveProjectDate = (id,temporary,formal,callback)=>{
            if(uselocalconfig){
                window.temporary = JSON.parse(temporary);
                console.log(window.temporary);
            }else{
                const xmlhttp = new XMLHttpRequest();
                xmlhttp.open("POST","http://43.138.232.115/prod-api/pano/foreignApi/edit");
                xmlhttp.setRequestHeader("Content-Type", "application/json");
                const jsonData = {};
                jsonData.id = id;
                jsonData.name = "名称";
                jsonData.description = "你好";
                jsonData.fairId = id;
                jsonData.temporaryJson = temporary;
                jsonData.formalJson = formal;
                xmlhttp.send(JSON.stringify(jsonData));
                xmlhttp.onload = function(e){
                    const data = JSON.parse(xmlhttp.responseText);
                    if(data.code==200){
                        if(callback) callback(200);
                    }
                }
            }
        }

        this.loadServerData = (id,tp,callback)=>{
            const xmlhttp = new XMLHttpRequest();
            xmlhttp.open("GET","http://43.138.232.115/prod-api/pano/foreignApi/panoJson?ehallId="+id+"&isformal="+tp);
            xmlhttp.setRequestHeader("Content-Type", "application/json");
            xmlhttp.send(null);
            xmlhttp.onload = function(e){
                const data = JSON.parse(xmlhttp.responseText);
                if(data.code==200){
                    callback(data.data.panoJson);
                }
            }
        }

        this.start = function(){
            if(log) scope.setlog();
            console.log("初始化流程（jsRun.js）：8、开始运行逻辑start");
            scope.run();
            //lhf
            if(window.$projectList && isdev){
                window.$projectList();
            }
            initData();
            // this.custom_Run = new CustomRun(isdev);
        }

        function initData(){
            videoCache = [];
            clickFirst = false;
            window.addEventListener("click",ev=>{
                if(!clickFirst && isRender){
                    clickFirst = true;
                    for (let i = 0; i < videoCache.length; i++) {
                        videoCache[i].play();
                    }
                    videoCache = [];
                }
            });
        }

        this.update = function(event){
            if(log){
                log.update(event);
            }
            if(isProgress){
                progressUpdate(event);
            }
            if(isRender) {
                if(scope.isMainScene){
                    if(scope.custom_Run) scope.custom_Run.update(event);
                    if(scope.playerSelect.isRender){
                        scope.playerSelect.update(event);
                        return;//切换选人
                    }
                    for (let i = 0; i < textureActions.length; i++) {
                        textureActions[i].update(event);
                    }//更新热点
                    if(isdev===false) {
                        scope.updateControls();
                        scope.player.update(event);
                        if(scope.connect) scope.connect.update(event);
                        if(avoidPlayer) updateAvoid(event);
                    }
                    // 控制hotspot朝向
                    // let lastCameraPosition = scope.lastCameraPosition;
                    // let currentCameraPosition = camera && camera.position;
                    // if ((lastCameraPosition && lastCameraPosition.x) !== (currentCameraPosition && currentCameraPosition.x)
                    //     || (lastCameraPosition && lastCameraPosition.y) !== (currentCameraPosition && currentCameraPosition.y)
                    //     || (lastCameraPosition && lastCameraPosition.z) !== (currentCameraPosition && currentCameraPosition.z)
                    // ) {
                    //     scope.lastCameraPosition = { ...currentCameraPosition };
                    //     if (scene && scene.getObjectByName("texture") && scene.getObjectByName("texture").children) {
                    //       scene.getObjectByName("texture").children.forEach((hotspot) => {
                    //         if (!hotspot.userData.facecamera) return;
                    //         hotspot.lookAt(camera.position);
                    //       })
                    //     }
                    // }
                    if(scope.process) scope.process.render();
                    else player.render();
                    if(nextHideCount>0){
                        if(nextHideCount==1){
                            for (let i = 0; i < prepareHides.length; i++) {
                                scope.sceneManager.setActive(prepareHides[i],false);
                            }
                            prepareHides = [];
                        }
                        nextHideCount--;
                    }
                }else{
                    scene.update(event);
                }
            }
        }

        let prepareHides = [],nextHideCount=0;
        //让物体在下一帧失去活性(失活物体不影响射线和位置，用于性能优化)
        this.nextTackInactive = function(obj){
            prepareHides.push(obj);
            nextHideCount = 2;
        }

        this.run = function(){
            console.log("初始化流程（jsRun.js）：9、如果指定了projectId则直接打开项目，否则先初始化加载器，目前是默认打开'caifu'项目");
            if(runProject){
                useDB = true;
                dbName = runProject;
                isdev = false;
                if(window.projectID==false) isPreview = true;
                else isPreview = false;
                scope.loaderManager = new CacheLoader();
                scope.loaderManager.resPath = scope.getProjectUrl(runProject)+"/";
                scope.loaderManager.init(()=>{
                    console.log("初始化流程（jsRun.js）：12、加载器完成初始化，开始跑project");
                    scope.runProjectID(runProject);
                });
            }else{
                useDB = false;
                isdev = true;
                isPreview = false;
                scope.loaderManager = new CacheLoader();
                scope.loaderManager.init();
            }
        }

        this.pointerdown = function(event){
            if(isdev) return;
            if(isRender===false) return;
            if(!(event.target instanceof HTMLCanvasElement)) {
                //校验是否点击UI
                return;
            }
            if(scope.isMainScene === false) {
                if(scene.pointerdown){
                    scene.pointerdown(event);
                }
            }
            record = runTime;
            clickPosX = event.clientX;
            clickPosY = event.clientY;
            scope.playerSelect.pointerdown(event);
        }

        this.pointerup = function(event){
            if(isdev) return;
            if(isRender===false) return;
            if(!(event.target instanceof HTMLCanvasElement)) {
                //校验是否点击UI
                return;
            }
            if(runTime-record<200 && (Math.abs(clickPosX-event.clientX)+Math.abs(clickPosY-event.clientY))<8){
                if(scope.isMainScene === false) {
                    if(scene.pointerup){
                        scene.pointerup(event);
                    }
                    return;
                }
                rayCheckList = [];
                if(scope.custom_Run && scope.custom_Run.customClick){
                    if(scope.custom_Run.customClick(event)){
                        mainRay(event);
                    }
                }else{
                    mainRay(event);
                }
            }
        }

        //设置是否渲染
        this.setRender = function(visible){
            isRender = visible;
        }

        function mainRay(event){
            playerRay.raycast(event);
            let result = true;
            if(playerRay.keep){
                scope.raySort(playerRay.keep,()=>{playerRayClick(playerRay.keep);});
            }
            if(result){
                clickRay.raycast(event);
                if(clickRay.keep){
                    scope.raySort(clickRay.keep,()=>{objectClick(clickRay.keep);});
                }
                if(rayCheckList.length>0){
                    let min = rayCheckList[0].check.distance;
                    result = 0;
                    for (let i = 1; i < rayCheckList.length; i++) {
                        if(min>rayCheckList[i].check.distance){
                            min = rayCheckList[i].check.distance;
                            result = i;
                        }
                    }
                    rayCheckList[result].carry();
                }else{
                    if(!scope.limitFloorClick){
                        scope.floorRay.raycast(event);
                        if(scope.floorRay.keep){
                            floorClick(scope.floorRay.keep);
                        }
                    }
                }
            }
        }

        this.raySort = function(ray,callback){
            rayCheckList.push({check:ray,carry:callback})
        }

        this.pointermove = function(event){
            if(isdev) return;
            if(isRender===false) return;
            if(!(event.target instanceof HTMLCanvasElement)) {
                //校验是否点击UI
                return;
            }
            scope.playerSelect.pointermove(event);
        }

        this.changeScene = function(sceneName,sceneBody){
            let nextScene;
            if(scope.allScene.hasOwnProperty(sceneName)) {
                nextScene = scope.allScene[sceneName];
            }
            else {
                scope.allScene[sceneName] = sceneBody;
                nextScene = sceneBody;
            }
            if(scene.end) scene.end(nextScene);
            if(sceneName=="main") scope.isMainScene = true;
            else scope.isMainScene = false;
            scene = nextScene;
            player.setScene(scene);
            if(scene.start) scene.start();
        }

        function objectClick(keep){
            if(window.$clickHotSpot){
                // const result = {};
                // result.id = false;
                // result.onclick = keep.object.userData.onclick;
                window.$clickHotSpot({onclick:keep.object.userData.onclick});
            }
        }

        function playerRayClick(keep){
            if(scope.custom_Run && scope.custom_Run.playerRayClick){
                return scope.custom_Run.playerRayClick(keep.object.parent.userData.main,keep);
            }
            return false;
        }

        function floorClick(keep){
            keep.point.y = scope.player.user.position.y;
            if(keep.point.distanceTo(scope.player.user.position)>wallDir){
                if(keep.object.name.startsWith("wall")){
                    rayNormal(scope.floorRay.keep);
                    keep.point.add(keep.face.normal.multiplyScalar(wallSpace));
                    scope.player.movePathNet(scope.navigation.getPath(scope.player.user.position,keep.point));
                }else if(scope.checkRayPoint(keep.point,scope.player.user.position,scope.floorRay.clickObjects)===false){
                    scope.player.movePathNet(scope.navigation.getPath(scope.player.user.position,keep.point));
                }
            }
        }

        //移动到某点，寻路算法
        this.moveToPoint = function(point,callback){
            scope.player.movePathNet(scope.navigation.getPath(scope.player.user.position,point),callback);
        }

        //校验两点之间是否触发障碍物
        this.checkRayPoint = function(point1,point2,bs){
            let temp = point1.clone().sub(point2);
            checkRay.far = temp.length();
            temp = temp.divideScalar(checkRay.far);
            checkRay.set(point2,temp);
            const intersects = checkRay.intersectObjects(bs);
            if(intersects.length===0) return false;
            return true;
        }

        function getRailurl(){
            // if(!isPreview) return "";
            return "?v=" + scriptVersion;
            // return "?id=" + uniqueID();
        }

        this.runProjectScene = function(sceneName,pro,renderStart,end,pms){
            console.log("初始化流程（jsRun.js）：34、根据场景名字切换场景")
            if(!runProject){
                console.log("项目id不存在！！无法执行runProjectScene");
                return;
            }
            if(startScene===sceneName){
                console.log("已经是本场景，不进行切换");
                return;
            }
            if(isProgress || isOtherLoading){
                console.log("场景未加载完成无法切换！请等待场景加载完毕");
                return;
            }
            console.log("初始化流程（jsRun.js）：35、尝试从缓存中获取对应名字的场景，将当前的customRun退出sceneExit，并进入sceneEnter指定场景的customRun；如果没有则创建一个，跑runProjectID（13）")
            if(sceneMap.size===0){
                scope.currentPlayerParent = new THREE.Group();
                scope.currentPlayerParent.name = "playerParent";
                scene.add(scope.currentPlayerParent);
                startScene = sceneName;
                scope.runProjectID(runProject,pro,renderStart,()=>{
                    saveSceneData(sceneName);
                    if(scope.custom_Run) scope.custom_Run.pms = pms;
                    if(end) end();
                });
            }else{
                if(sceneMap.has(sceneName)){
                    if(scope.custom_Run && scope.custom_Run.sceneExit){
                        scope.custom_Run.sceneExit(sceneMap.get(startScene));
                    }
                    setSceneData(sceneName);
                    startScene = sceneName;
                    projectDataScene = scope.projectData[startScene];
                    if(playerKeep){
                        scope.player.stopMoveAction();
                        scope.currentPlayerParent.add(scope.player.user);
                        scope.currentPlayerParent.add(scope.player.rotGroup);
                        cameraStart(projectDataScene.camera);
                        scope.player.fixedPlayer();
                        resetPlayerMatrix();
                    }
                    offset.copy(scope.controls.target);
                    if(scope.custom_Run){
                        scope.custom_Run.pms = pms;
                        if(scope.custom_Run.sceneEnter){
                            scope.custom_Run.sceneEnter(sceneMap.get(startScene));
                        }
                    }
                    if(renderStart) renderStart();
                    if(end) end();
                }else{
                    if(scope.custom_Run && scope.custom_Run.sceneExit){
                        scope.custom_Run.sceneExit(sceneMap.get(startScene));
                    }
                    initSceneData(sceneName);
                    scope.currentPlayerParent = new THREE.Group();
                    scope.currentPlayerParent.name = "playerParent";
                    scene.add(scope.currentPlayerParent);
                    startScene = sceneName;
                    scope.runProjectID(runProject,pro,renderStart,()=>{
                        saveSceneData(sceneName);
                        if(scope.custom_Run) scope.custom_Run.pms = pms;
                        if(end) end();
                    });
                }
            }
        }

        this.isSceneName = function(name){
            return startScene===name;
        }

        this.getSceneByName = function(name){
            if(sceneMap.has(name)) return sceneMap.get(name);
            return false;
        }

        this.getSceneName = function(){
            return startScene;
        }

        function saveSceneData(sceneName){
            if(sceneMap.has(sceneName)) return sceneMap.get(sceneName);
            const add = {};
            add.scene = scene;
            add.camera = camera;
            add.custom_Run = scope.custom_Run;
            add.player = scope.player;
            add.connect = scope.connect;
            add.playerSelect = scope.playerSelect;
            add.controls = scope.controls;
            add.editorModels = scope.editorModels;
            add.sceneObject = scope.sceneObject;
            add.allScene = scope.allScene;
            add.floorRay = scope.floorRay;//区域射线
            add.clickRay = clickRay;//点击射线
            add.playerRay = playerRay;//角色点击射线
            add.checkRay = checkRay;//校验射线组件
            add.avoidNavigation = avoidNavigation;
            add.videoCache = videoCache;
            add.navigation = scope.navigation;//寻路组件
            add.process = scope.process;//后处理
            add.currentPlayerParent = scope.currentPlayerParent;
            add.playerFixedData = scope.playerFixedData;
            // add.sceneManager = scope.sceneManager;//场景的管理组件
            sceneMap.set(sceneName,add);
            return add;
        }

        function setSceneData(sceneName){
            if(!sceneMap.has(sceneName)) return;
            const add = sceneMap.get(sceneName);
            camera = add.camera;
            scene = add.scene;
            player.setScene(scene);
            player.setCamera(camera);
            scope.custom_Run = add.custom_Run;
            scope.player = add.player;
            scope.connect = add.connect;
            scope.playerSelect = add.playerSelect;
            scope.controls = add.controls;
            scope.editorModels = add.editorModels;
            scope.sceneObject = add.sceneObject;
            scope.allScene = add.allScene;
            scope.floorRay = add.floorRay;//区域射线
            clickRay = add.clickRay;//点击射线
            playerRay = add.playerRay;//角色点击射线
            checkRay = add.checkRay;//校验射线组件
            avoidNavigation = add.avoidNavigation;
            videoCache = add.videoCache;
            scope.navigation = add.navigation;//寻路组件
            scope.process = add.process;//后处理
            scope.currentPlayerParent = add.currentPlayerParent;
            scope.playerFixedData = add.playerFixedData;
            // scope.sceneManager = add.sceneManager;//场景的管理组件
        }

        function initSceneData(sceneName){
            camera = camera.clone();
            scene = new THREE.Scene();
            player.setScene(scene);
            player.setCamera(camera);
            scope.custom_Run = false;
            if(!playerKeep) scope.player = false;
            scope.connect = false;
            scope.playerSelect = false;
            scope.controls = false;
            scope.editorModels = [];
            scope.sceneObject = undefined;
            scope.allScene = {};
            scope.floorRay = new MouseRay();//区域射线
            clickRay = new MouseRay();//点击射线
            playerRay = new MouseRay();//角色点击射线
            checkRay = new THREE.Raycaster()//校验射线组件
            avoidNavigation = new RayNavigation();
            avoidNavigation.isMove = true;
            videoCache = [];
            scope.navigation = new RayNavigation();//寻路组件
            scope.process = false;//后处理
            scope.playerFixedData = false;
            // scope.sceneManager = new SceneManager();//场景的管理组件
        }

        this.runProjectID = function(id,pro,renderStart,end){
            // isRender = false;
            runProject = id;
            onprogress = pro;
            onrenderStart = renderStart;
            onloadEnd = end;
            urlCache2 = false;
            if(scope.currentPlayerParent==false){
                scope.currentPlayerParent = new THREE.Group();
                scope.currentPlayerParent.name = "playerParent";
                scene.add(scope.currentPlayerParent);
            }
            console.log("初始化流程（jsRun.js）：13、读取project.json");
            // scope.projectPath = "3d-metaverse-main-square/source/"+id;
            scope.projectPath = scope.getProjectUrl(id);
            scope.getProjectData((text1)=>{
            // loader.load(scope.projectPath+"/project.json"+getRailurl(),(text1)=>{
                console.log("初始化流程（jsRun.js）：14、根据场景名，从project.json中读取对应场景的数据，没有就默认'scene'");
                if(startScene){
                    projectDataScene = scope.projectData[startScene];
                }else{
                    // if(scope.projectData.metadata.startScene){
                    //     startScene = scope.projectData.metadata.startScene;
                    //     projectDataScene = scope.projectData[startScene];
                    // }else{
                    //     startScene = "scene";
                    //     projectDataScene = scope.projectData[startScene];
                    // }

                    // NOTE: 暂时改成根据路由决定
                    if (/CreditZone/i.test(window.location.hash)) {
                      startScene = "creditScene"
                    } else if (/CarZone/i.test(window.location.hash)) {
                      startScene = "carScene"
                    } else if (/MyZone/i.test(window.location.hash)) {
                      startScene = "person"
                    } else {
                      startScene = "scene"
                    }
                    projectDataScene = scope.projectData[startScene];

                }
                playerKeep = scope.projectData.metadata.playerKeep;
                player.setFPS(scope.projectData.metadata.fps);
                cameraStart(projectDataScene.camera);
                console.log("初始化流程（jsRun.js）：15、若支持在线，则实例化一个NetManager备用，若场景有独立脚本驱动，则加载脚本");
                if(scope.projectData.setting.online){
                    scope.connect = new NetManager();
                }
                if(projectDataScene.customScript){
                    if(window[projectDataScene.customScript]==undefined){
                        // const customDom = document.createElement('script');
                        // customDom.type = 'text/javascript';
                        // customDom.src = scope.projectPath + "/scripts/"+projectDataScene.customScript+".js?v="+scriptVersion;
                        // document.body.appendChild(customDom);
                        // customDom.onload = ()=>{
                        //     console.log("初始化流程（jsRun.js）：16、实例化独立脚本，赋值到全局custom_Run");
                        //     scope.custom_Run = new window[projectDataScene.customScript](isdev,scriptVersion);
                        //     if(!pro) onprogress = scope.custom_Run.onprogress;
                        //     loadSourceData();
                        // };
                        importScript(scope.projectPath + "/scripts/"+projectDataScene.customScript+".js?v="+scriptVersion, ()=>{
                              console.log("初始化流程（jsRun.js）：16、实例化独立脚本，赋值到全局custom_Run");
                              scope.custom_Run = new window[projectDataScene.customScript](isdev,scriptVersion);
                              if(!pro) onprogress = scope.custom_Run.onprogress;
                              loadSourceData();
                          })
                    }else{
                        scope.custom_Run = new window[projectDataScene.customScript](isdev,scriptVersion);
                        if(!pro) onprogress = scope.custom_Run.onprogress;
                        loadSourceData();
                    }
                }
                // loadSourceData();
            });
        }

        this.getCurrentProjectData = function(){
            return projectDataScene;
        }

        function loadSourceData(){
            console.log("初始化流程（jsRun.js）：17、读取资源配置文件source.json");
            scope.getSourceData((text2)=>{
                console.log("初始化流程（jsRun.js）：18、读取用户配置文件player.json");
                scope.getPlayerData((text3)=>{
                    playerRay.clickObjects = playerClick;
                    avoidNavigation.blocks = playerClick;
                    if(projectDataScene.player.fixedData){
                        scope.playerFixedData = projectDataScene.player.fixedData;
                    }
                    console.log("初始化流程（jsRun.js）：19、根据用户配置实例化用户对象，如果用户类型是0，则创建netPlayer，否则为netClothes");
                    if(scope.player==false || !playerKeep){
                        if(projectDataScene.player.type===0){
                            scope.player = new NetPlayer(scope.connect);
                        }else{
                            scope.player = new NetClothes(scope.connect);
                        }
                        scope.player.loader = scope.loaderManager;
                        scope.player.setPlayType(0);
                        if(projectDataScene.player.moveSpeed){
                            scope.player.speed = projectDataScene.player.moveSpeed;
                        }
                    }else{
                        scope.player.net = scope.connect;
                        scope.player.setPlayType(0);
                    }
                    // scope.navigation = new RayNavigation();
                    console.log("初始化流程（jsRun.js）：20、实例化选人对象，在ui点开时候渲染选人场景");
                    scope.playerSelect = new PlayerSelect(scope.player,projectDataScene.playerSelect,scope.playerData);
                    SceneStart(projectDataScene);
                });
            });
        }

        this.runProjectIDCache = function(id,pro,end){
            isRender = false;
            runProject = id;
            onprogress = pro;
            urlCache2 = false;
            scope.projectPath = scope.getProjectUrl(id);
            scope.getProjectData((text1)=>{
                player.setFPS(scope.projectData.metadata.fps);
                scope.getSourceData((text2)=>{
                    scope.sourceData = JSON.parse(text2);
                    scope.getPlayerData((text3)=>{
                        scope.playerData = JSON.parse(text3);
                        clickRay.camera = camera;
                        clickRay.clickObjects = [];
                        scope.floorRay.camera = camera;
                        scope.floorRay.clickObjects = [];
                        scope.navigation.blocks = [];
                        rayWallInit();
                        SceneEnd(end);
                    });
                });
            });
        }

        //获取展厅的资源列表
        this.getSourceList = function(callback){
            if(urlCache2!==false){
                if(callback) callback(urlCache2);
                return;
            }
            const data = {
                // dataScope : encrypt("foreign-" + Date.parse(new Date()),priKey1),
                dataScope : window.$encryptGcm("foreign-" + Date.parse(new Date()),priKey1),
                fairId : scope.projectData.metadata.id
            }
            const request = new XMLHttpRequest();
            request.open("POST",severListUrl+"/fair/foreignApi/wallInfoList");
            request.setRequestHeader("Content-Type","application/json");
            request.send(JSON.stringify(data));
            request.onerror = (e)=>{
                if(callback) callback(false);
            }
            request.onload = (e)=>{
                const temp = JSON.parse(request.responseText);
                if(temp.code==200){
                    urlCache2 = [];
                    for (let i = 0; i < temp.rows.length; i++) {
                        const add = {};
                        const temp2 = temp.rows[i];
                        add.id = temp2.id;
                        add.name = temp2.name;
                        add.embedType = temp2.embedType;
                        add.resourceUrl = temp2.embedUrl;
                        add.updateTime = getTimeCode(temp2.updateTime);
                        urlCache2.push(add);
                    }
                    if(callback) callback(urlCache2);
                }else if(temp.code==456){
                    console.error("请求限流了")
                    if(m_run.custom_Run.requestLimit){
                        m_run.custom_Run.requestLimit();
                    }
                }
            }
            // request.onreadystatechange = (e)=>{
            //     console.log(request.readyState);
            //     if(request.readyState == 4 || request.readyState == 200){
            //         const temp = JSON.parse(request.responseText);
            //         if(temp.code==200){
            //             urlCache2 = [];
            //             for (let i = 0; i < temp.rows.length; i++) {
            //                 const add = {};
            //                 const temp2 = temp.rows[i];
            //                 add.id = temp2.id;
            //                 add.name = temp2.name;
            //                 add.embedType = temp2.embedType;
            //                 add.resourceUrl = temp2.embedUrl;
            //                 add.updateTime = getTimeCode(temp2.updateTime);
            //                 urlCache2.push(add);
            //             }
            //             if(callback) callback(urlCache2);
            //         }
            //     }
            // }
        }

        function getTimeCode(str){
            if(str==null) return 0;
            // console.log(str);
            // let result = 0;
            // for (let i = 0; i < str.length; i++) {
            //     result += str.charCodeAt(i);
            // }
            return encodeURIComponent(str);
        }

        //获取远程资源的url
        this.getSourceUrl = function(id,callback){
            if(urlCache.hasOwnProperty(id)){
                if(callback) callback(urlCache[id]);
                return;
            }
            const pms = {
                type:"GET",
                httpUrl:back_ip()+"/prod-api/pano/embed/getInfo/"+id
            };
            httpRequest(pms,(data)=>{
                const temp = JSON.parse(data);
                if(temp.code==200){
                    const temp1 = {};
                    temp1.id = id;
                    temp1.embedType = temp.data.embedType;
                    temp1.name = temp.data.name;
                    if(temp1.embedType==2 || temp1.embedType==5){//只使用视频和图片热点
                        const temp2 = temp.data.embedMaterList[0];
                        temp1.resourceUrl = temp2.resourceUrl;
                        temp1.videoCover = temp2.videoCover;
                    }
                    urlCache[id] = temp1;
                    if(callback) callback(temp1);
                }else{
                    if(callback) callback(false);
                    console.log("接口返回错误!",err);
                }
            },false,(err)=>{
                if(callback) callback(false);
                console.log("接口请求异常："+ err);
            });
        }

        //添加url缓存，一般编辑模式使用
        this.addUrlCache = function(id,add){
            urlCache[id] = add;
        }

        //添加贴图动画
        this.addtexAction = function(tex,callback){
            if(runProject){
                const loader = new THREE.TextureLoader();
                const tepath = scope.getProjectUrl(runProject) + "/" + tex.path;
                loader.load(tepath,(map)=>{
                    map.encoding = THREE.sRGBEncoding;
                    const act = new MapAnimation(map,tex.row,tex.line);
                    act.id = tex.id;
                    act.init();
                    act.setSpeed(0.5);
                    act.play();
                    textureActions.push(act);
                    if(callback) callback(act);
                });
            }
        }

        //获取材质
        this.getMaterial = function(id,callback){
            if(matCache.hasOwnProperty(id)){
                if(callback){
                    if(matCache[id].loading){
                        matCache[id].onend.push(callback);
                    }else{
                        callback(matCache[id]);
                    }
                }
                return;
            }
            const mat = {};
            mat.loading = true;
            mat.onend = [];
            mat.error = 0;
            let find = projectDataScene.materials.findIndex(p=>{return p.id===id});
            if(find<0){
                mat.error = 1;
                mat.loading = false;
                if(callback) callback(mat);
                return;
            }
            const data = projectDataScene.materials[find];
            mat.resid = data.resid;
            if(callback) mat.onend.push(callback);
            matCache[id] = mat;
            scope.getTexture(data.mapType,data.resid,tex=>{
                if(tex.error===1){
                    mat.error = 1;
                    mat.loading = false;
                    for (let i = 0; i < mat.onend.length; i++) {
                        mat.onend[i](mat);
                    }
                }else{
                    if(data.type===0) mat.material = new THREE.MeshBasicMaterial();
                    else if(data.type===1) mat.material = new THREE.SpriteMaterial();
                    if(data.mapType===2){
                        mat.video = tex.video;
                        //videoCache.push(mat.video);
                        // mat.video.play();
                    }
                    if(data.transparent!==undefined){
                        mat.material.transparent = data.transparent;
                    }
                    mat.material.map = tex.texture;
                    mat.loading = false;
                    for (let i = 0; i < mat.onend.length; i++) {
                        mat.onend[i](mat);
                    }
                }
            });
        }

        //删除图片的缓存，一般编辑状态下使用
        this.deleteTexture = function(id){
            if(texCache.hasOwnProperty(id)){
                delete texCache[id];
            }
        }

        //获取贴图
        this.getTexture = function(type,id,callback){
            if(texCache.hasOwnProperty(id)){
                if(callback){
                    if(texCache[id].loading){
                        texCache[id].onend.push(callback);
                    }else{
                        callback(texCache[id]);
                    }
                }
                return;
            }
            const tex = {};
            tex.loading = true;
            tex.onend = [];
            tex.error = 0;
            if(id===""){
                tex.loading = false;
                tex.texture = null;
                if(callback) callback(tex);
                return;
            }
            if(callback) tex.onend.push(callback);
            texCache[id] = tex;
            let find = -1;
            if(type===0){
                find = scope.sourceData.texture.findIndex(p=>{return p.id===id});
                if(find<0 || scope.sourceData.texture[find].isImport==true){
                    scope.getSourceList(list=>{
                        if(list==false || list.length==0){
                            tex.error=1;
                            tex.loading = false;
                            for (let i = 0; i < tex.onend.length; i++) {
                                tex.onend[i](tex);
                            }
                        }else{
                            find = list.findIndex(p=>{return p.id==id});
                            if(find<0){
                                tex.error=1;
                                tex.loading = false;
                                for (let i = 0; i < tex.onend.length; i++) {
                                    tex.onend[i](tex);
                                }
                            }else{
                                const loader = new THREE.TextureLoader();
                                loader.load(list[find].resourceUrl+"?code="+list[find].updateTime,map=>{
                                    map.encoding = THREE.sRGBEncoding;
                                    tex.texture = map;
                                    tex.loading = false;
                                    for (let i = 0; i < tex.onend.length; i++) {
                                        tex.onend[i](tex);
                                    }
                                }, undefined,(err) => {
                                    console.error(err);
                                    tex.error=1;
                                    tex.loading = false;
                                    for (let i = 0; i < tex.onend.length; i++) {
                                        tex.onend[i](tex);
                                    }
                                });
                            }
                        }
                    });
                }else{
                    const loader = new THREE.TextureLoader();
                    let tp = scope.sourceData.texture[find].path;
                    tp = scope.getProjectUrl(runProject) + "/" + tp;
                    loader.load(tp,map=>{
                        map.encoding = THREE.sRGBEncoding;
                        tex.texture = map;
                        tex.loading = false;
                        for (let i = 0; i < tex.onend.length; i++) {
                            tex.onend[i](tex);
                        }
                    },undefined,(err)=>{
                        console.error(err);
                        tex.error=1;
                        tex.loading = false;
                        for (let i = 0; i < tex.onend.length; i++) {
                            tex.onend[i](tex);
                        }
                    });
                }
            }else if(type===1){
                find = scope.sourceData.actions.findIndex(p=>{return p.id===id});
                if(find<0){
                    tex.error=1;
                    tex.loading = false;
                    for (let i = 0; i < tex.onend.length; i++) {
                        tex.onend[i](tex);
                    }
                }else{
                    scope.addtexAction(scope.sourceData.actions[find],act=>{
                        tex.texture = act.map;
                        tex.loading = false;
                        for (let i = 0; i < tex.onend.length; i++) {
                            tex.onend[i](tex);
                        }
                    });
                }
            }else if(type===2){
                find = scope.sourceData.video.findIndex(p=>{return p.id===id});
                if(find<0){
                    find = scope.sourceData.url.findIndex(p=>{return p.id===id});
                    if(find<0){
                        tex.error=1;
                        tex.loading = false;
                        for (let i = 0; i < tex.onend.length; i++) {
                            tex.onend[i](tex);
                        }
                    }else{
                        scope.getSourceUrl(id,json=>{
                            if(json===false){
                                tex.error=1;
                                tex.loading = false;
                                for (let i = 0; i < tex.onend.length; i++) {
                                    tex.onend[i](tex);
                                }
                            }else{
                                const videoDiv = scope.op.getvideoMap(json.resourceUrl);
                                const map = new THREE.VideoTexture(videoDiv);
                                tex.video = videoDiv;
                                map.encoding = THREE.sRGBEncoding;
                                tex.texture = map;
                                videoCache.push(tex.video);
                                //tex.video.play();
                                tex.loading = false;
                                for (let i = 0; i < tex.onend.length; i++) {
                                    tex.onend[i](tex);
                                }
                            }
                        });
                    }
                }else{
                    const videoData = scope.sourceData.video[find];
                    let tp = videoData.path;
                    tp = scope.getProjectUrl(runProject) + "/" + tp;
                    const videoDiv = scope.op.getvideoMap(tp);
                    const map = new THREE.VideoTexture(videoDiv);
                    tex.video = videoDiv;
                    map.encoding = THREE.sRGBEncoding;
                    tex.texture = map;
                    videoCache.push(tex.video);
                    //tex.video.play();
                    tex.loading = false;
                    for (let i = 0; i < tex.onend.length; i++) {
                        tex.onend[i](tex);
                    }
                }
            }
        }

        function cameraStart(data){
            camera.fov = data.fov;
            camera.near = data.near;
            camera.far = data.far;
            camera.updateProjectionMatrix();
            const matr = new THREE.Matrix4();
            matr.fromArray(data.matrix);
            camera.position.setFromMatrixPosition(matr);
            camera.quaternion.setFromRotationMatrix(matr);
        }

        function SceneStart(data){
            console.log("初始化流程（jsRun.js）：21、数据就位，开始加载场景资源");
            proCount = 0;
            proAll = data.st_objects.length;
            proStart = data.st_objects.length+1;
            if(data.model.length>0){
                proAll += data.model.length;
            }
            if(data.editor && data.editor.length>0){
                proAll += 1;
            }
            if(data.sky) {
                proAll += 1;
            }
            if(data.hotspot.length>0){
                proAll += 1;
            }
            if(data.texture.length>0){
                proAll += 1;
            }
            if(isdev===false){
                proAll += 1;
            }
            if(data.environment){
                proAll += 1;
            }
            // proStart = proAll;
            isProgress = true;
            stload(data);
        }

        //添加模型到场景，mod传入配置的数据
        this.addModel = function(mod,callback){
            let ver = mod.version?mod.version:1;
            scope.loaderManager.loadObject(mod.path,ver,false,(temp)=>{
                if(callback) callback(temp.content);
            });
        }

        function stload(data){
          console.log("初始化流程（jsRun.js）：22、加载静态资源模型");
            for (let i = 0; i < data.st_objects.length; i++) {
                const temp = getModel(data.st_objects[i]);
                if(temp){
                    scope.addModel(temp,temp1=>{
                        scene.add(temp1);
                        proCount++;
                        if(proCount>=data.st_objects.length) {
                            stloadEnd(data);
                        }
                    });
                }else{
                    proCount++;
                    if(proCount>=data.st_objects.length) {
                        stloadEnd(data);
                    }
                }
            }
        }

        function stloadEnd(data){
            console.log("初始化流程（jsRun.js）：23、将场景中需要接收射线检测的物体加入到列表中，加载用户模型");
            rayWallInit();
            // SceneEnd(onrenderStart);
            loadPlayer(data);
            //loadEditor(scope.sceneObject,data,end);
        }

        function resetPlayerMatrix(){
            if(projectDataScene.player.matrix){
                const matr = new THREE.Matrix4();
                matr.fromArray(projectDataScene.player.matrix);
                scope.player.user.position.setFromMatrixPosition(matr);
                scope.player.user.quaternion.setFromRotationMatrix(matr);
                scope.player.user.scale.setFromMatrixScale(matr);
                scope.player.updateUserMatrix();
            }
        }

        function loadPlayer(data){
            console.log("初始化流程（jsRun.js）：24、加载用户模型，如果配置为保留用户，则直接使用上一个场景的用户模型，否则创建一个");
            if(isdev){
                loadEditor(data);
                return;
            }
            if(playerKeep && scope.player.user!=false){
                scope.player.stopMoveAction();
                scope.currentPlayerParent.add(scope.player.user);
                scope.currentPlayerParent.add(scope.player.rotGroup);
                scope.player.fixedPlayer();
                resetPlayerMatrix();
                initControls();
                proCount++;
                loadEditor(data);
                return;
            }
            scope.playerSelect.playerType = data.player.type;
            if(projectDataScene.player.name==="id"){
                scope.player.setName(scope.player.id,scope.op);
            }else if(projectDataScene.player.name==="custom"){
                scope.custom_Run.initName(scope.player,scope.op);
            }
            if(data.player.type===0){
                let newPlayer;
                let fixID = data.player.playerIndex;
                if(scope.custom_Run.fixedPlayerID) fixID = scope.custom_Run.fixedPlayerID(data.player.playerIndex);
                for (let i = 0; i < scope.playerData.basePlayer.length; i++) {
                    if(scope.playerData.basePlayer[i].id===fixID){
                        newPlayer = scope.playerData.basePlayer[i];
                        break;
                    }
                }
                playerVersion = newPlayer.version;
                scope.player.initAsy(newPlayer.playerPath,()=>{
                    resetPlayerMatrix();
                    camera.lookAt(scope.player.user.position);
                    //角色本身的点击
                    // scope.player.click = getChild(scope.player.user,"click");
                    // if(scope.player.click) playerClick.push(scope.player.click);
                    initControls();
                    scope.player.setPlayerAsy(newPlayer.mainPath,()=>{
                        proCount++;
                        loadEditor(data);
                    });
                });
            }else{
                let newPlayer;
                let fixID = data.player.playerIndex;
                if(scope.custom_Run.fixedPlayerID) fixID = scope.custom_Run.fixedPlayerID(data.player.playerIndex);
                for (let i = 0; i < scope.playerData.dressPlayer.length; i++) {
                    if(scope.playerData.dressPlayer[i].id===fixID){
                        newPlayer = scope.playerData.dressPlayer[i];
                        break;
                    }
                }
                playerVersion = newPlayer.version;
                let playerConfig = {};
                for (let i = 0; i < newPlayer.clothes.length; i++) {
                    playerConfig[newPlayer.clothes[i].id] = newPlayer.clothes[i];
                }
                scope.player.config = playerConfig;
                scope.player.initAsy(newPlayer.playerPath,()=>{
                    resetPlayerMatrix();
                    camera.lookAt(scope.player.user.position);
                    //角色本身的点击
                    // scope.player.click = getChild(scope.player.user,"click");
                    // if(scope.player.click) playerClick.push(scope.player.click);
                    initControls();
                    scope.player.setPlayerAsy(newPlayer.mainPath,()=>{
                        scope.player.wearClothes(data.player.startDress,()=>{
                            proCount++;
                            loadEditor(data);
                        });
                    });
                });
            }
        }

        function rayWallInit(){
            // TODO: 现在模型这边给的寻路节点不叫scene，暂时处理为，先获取region，再获取region的parent
            // scope.sceneObject = getChild(scene,"scene");
            // const temp1 = getChild(getChild(scene,"scene"),"region");
            const temp1 = getChildDeep(scene, "region");
            scope.sceneObject = temp1 ? temp1.parent : null;

            let find = getChild(scope.sceneObject,"floor");
            if(find) addMeshTolist(scope.floorRay.clickObjects,find);
            find = getChild(temp1,"floor");
            if(find) addMeshTolist(scope.floorRay.clickObjects,find);
            find = getChild(scope.sceneObject,"wall");
            if(find) addMeshTolist(scope.floorRay.clickObjects,find);
            find = getChild(temp1,"wall");
            if(find) addMeshTolist(scope.floorRay.clickObjects,find);
            find = getChild(scope.sceneObject,"blocks");
            if(find) addMeshTolist(scope.navigation.blocks,find);
        }

        function addMeshTolist(list,obj){
            if(obj.isMesh) list.push(obj);
            else{
                obj.traverse(temp=>{
                    if(temp.isMesh) list.push(temp);
                });
            }
        }

        function loadEditor(data){
            console.log("初始化流程（jsRun.js）：25、加载编辑器资源（目前是用来加载额外资源）");
            scope.editorModels = [];
            let find = getChild(scope.sceneObject,"editor");
            if(find) addMeshTolist(scope.editorModels,find);
            find = getChild(getChild(scope.sceneObject,"region"),"editor");
            if(find) addMeshTolist(scope.editorModels,find);
            if(data.editor && data.editor.length===0){
                const sce = saveSceneData(startScene);
                sce.proCount = proCount;
                loadModel(sce,data);
                SceneEnd(onrenderStart);
                return;
            }
            const sce =  saveSceneData(startScene);
            sce.taskIndex = 0;
            sce.proCount = proCount;
            loopeditor(sce,data);
            SceneEnd(onrenderStart);
        }

        function loopeditor(sce,data){
            if(sce.taskIndex>=data.editor.length){
                console.log("初始化流程（jsRun.js）：26、加载模型");
                sce.proCount++;
                loadModel(sce,data);
                return;
            }
            const ed = data.editor[sce.taskIndex];
            let find = sce.editorModels.findIndex(p=>{return p.name===ed.id});
            if(find<0){
                sce.taskIndex++;
                loopeditor(sce,data);
            }else{
                if(ed.resid){
                    scope.getTexture(ed.mapType,ed.resid,tex=>{
                        if(tex.error===0){
                            sce.editorModels[find].material.map = tex.texture;
                            sce.editorModels[find].material.needsUpdate = true;
                        }
                        fillEditor(sce,sce.editorModels[find],ed);
                        sce.taskIndex++;
                        loopeditor(sce,data);
                    });
                }else{
                    sce.taskIndex++;
                    loopeditor(sce,data);
                }
            }
        }

        function loadModel(sce,data){
            if(data.model.length===0){
                console.log("初始化流程（jsRun.js）：27、加载天空盒子");
                loadsky(sce,data);
                return;
            }
            sce.modelParent = new THREE.Group();
            sce.modelParent.name = "model";
            sce.scene.add(sce.modelParent);
            sce.taskIndex = 0;
            loopmodel(sce,data);
        }

        function loopmodel(sce,data){
            if(sce.taskIndex>=data.model.length){
                loadsky(sce,data);
                return;
            }
            const mod = data.model[sce.taskIndex];
            let find = scope.sourceData.objects.findIndex(p=>{return p.id===mod.matid});
            if(find<0){
                sce.taskIndex++;
                sce.proCount++;
                loopmodel(sce,data);
            }else{
                if(resCache.hasOwnProperty(mod.matid)){
                    fillModel(sce,resCache[mod.matid].clone(),mod);
                    sce.taskIndex++;
                    sce.proCount++;
                    loopmodel(sce,data);
                }else{
                    const temp = getModel(mod.matid);
                    if(temp){
                        scope.addModel(temp,temp1=>{
                            fillModel(sce,temp1,mod);
                            sce.taskIndex++;
                            sce.proCount++;
                            loopmodel(sce,data);
                        });
                    }else{
                        sce.taskIndex++;
                        sce.proCount++;
                        loopmodel(sce,data);
                    }
                }
            }
        }

        function loadsky(sce,data){
            console.log("初始化流程（jsRun.js）：28、加载热点");
            if(data.sky) {
                scope.loaderManager.loadSky(data.sky,(map)=>{
                    sce.scene.background = map;
                    sce.proCount++;
                    loadhotspot(sce,data);
                });
            }else{
                loadhotspot(sce,data);
            }
        }

        function loadhotspot(sce,data){
            if(data.hotspot.length===0){
                console.log("初始化流程（jsRun.js）：29、加载贴图");
                loadtexture(sce,data);
                return;
            }
            sce.hotspotParent = new THREE.Group();
            sce.hotspotParent.name = "hotspot";
            sce.scene.add(sce.hotspotParent);
            sce.taskIndex = 0;
            loophotspot(sce,data);
        }

        function loophotspot(sce,data){
            if(sce.taskIndex>=data.hotspot.length){
                sce.proCount++;
                loadtexture(sce,data);
                return;
            }
            const pot = data.hotspot[sce.taskIndex];
            if(resCache.hasOwnProperty(pot.matid)){
                fillSprite(sce,resCache[pot.matid].clone(),pot);
                sce.taskIndex++;
                loophotspot(sce,data);
            }else{
                scope.getMaterial(pot.matid,mat=>{
                    if(mat.error===0){
                        const sprite = new THREE.Sprite(mat.material);
                        resCache[pot.matid] = sprite;
                        fillSprite(sce,sprite,pot);
                    }
                    sce.taskIndex++;
                    loophotspot(sce,data);
                });
            }
        }

        function loadtexture(sce,data){
            if(data.texture.length===0){
                console.log("初始化流程（jsRun.js）：30、加载环境对象");
                loadEnvironment(sce,data);
                return;
            }
            sce.textureParent = new THREE.Group();
            sce.textureParent.name = "texture";
            sce.scene.add(sce.textureParent);
            sce.taskIndex = 0;
            looptexture(sce,data);
        }

        function looptexture(sce,data){
            if(sce.taskIndex>=data.texture.length){
                sce.proCount++;
                loadEnvironment(sce,data);
                return;
            }
            const texData = data.texture[sce.taskIndex];
            if(resCache.hasOwnProperty(texData.matid)){
                fillTexture(resCache[texData.matid].clone(),texData);
                sce.taskIndex++;
                looptexture(sce,data);
            }else{
                scope.getMaterial(texData.matid,mat=>{
                    if(mat.error===0){
                        const tex = new THREE.Mesh(new THREE.PlaneGeometry(texData.width,texData.height),mat.material);
                        resCache[texData.matid] = tex;
                        fillTexture(sce,tex,texData);
                    }
                    sce.taskIndex++;
                    looptexture(sce,data);
                });
            }
        }

        function loadEnvironment(sce,data){
            if(data.environment){
                if(data.environment=="room"){
                    const env = new RoomEnvironment();
				    const pmremGenerator = new THREE.PMREMGenerator( renderer );
				    sce.scene.environment = pmremGenerator.fromScene( env ).texture;
                }else{
                    const rgbloader = new RGBELoader();
                    rgbloader.load(data.environment,tex=>{
                        sce.scene.environment = tex;
                        sce.scene.environment.mapping = THREE.EquirectangularReflectionMapping;
                        // renderer.toneMapping = THREE.ACESFilmicToneMapping;
                        // renderer.toneMappingExposure = 0.85;
                        sce.proCount++;
                        // AsyLoadEnd(onloadEnd);
                    });
                }
            }else{
                // AsyLoadEnd(onloadEnd);
            }
        }

        function fillSprite(sce,sprite,pot){
            sprite.name = pot.id;
            sprite.userData.onclick = pot.onclick;
            if(pot.onclick!==false){
                sce.clickRay.clickObjects.push(sprite);
            }
            sprite.userData.matid = pot.matid;
            sprite.userData.name = pot.name;
            sprite.userData.type = sce.hotspotParent.name;
            sprite.position.fromArray(pot.position);
            sprite.scale.fromArray(pot.scale);
            sce.hotspotParent.add(sprite);
        }

        function fillTexture(sce,tex,pot){
            tex.name = pot.id;
            tex.userData.onclick = pot.onclick;
            if(pot.onclick!==false){
                clickRay.clickObjects.push(tex);
            }
            tex.userData.matid = pot.matid;
            tex.userData.name = pot.name;
            tex.userData.facecamera = pot.facecamera;
            tex.userData.type = sce.textureParent.name;
            tex.position.fromArray(pot.position);
            tex.rotation.fromArray(pot.rotation);
            tex.scale.fromArray(pot.scale);
            sce.textureParent.add(tex);
        }

        function fillModel(sce,obj,mod){
            obj.name = mod.id;
            const temp = getChild(obj,"click");
            if(temp){
                temp.userData.onclick = mod.onclick;
                if(mod.onclick!==false){
                    clickRay.clickObjects.push(temp);
                }
                temp.userData.matid = mod.matid;
                temp.userData.name = mod.name;
                temp.userData.type = sce.modelParent.name;
            }else{
                obj.userData.onclick = mod.onclick;
                if(mod.onclick!==false){
                    clickRay.clickObjects.push(obj);
                }
                obj.userData.matid = mod.matid;
                obj.userData.name = mod.name;
                obj.userData.type = sce.modelParent.name;
            }
            obj.position.fromArray(mod.position);
            obj.rotation.fromArray(mod.rotation);
            obj.scale.fromArray(mod.scale);
            sce.modelParent.add(obj);
        }

        function fillEditor(sce,obj,ed){
            obj.userData.name = ed.name;
            obj.userData.onclick = ed.onclick;
            obj.userData.type = "editor";
            if(ed.onclick!==false){
                sce.clickRay.clickObjects.push(obj);
            }
        }



        function AsyLoadEnd(end){
            console.log("初始化流程（jsRun.js）：32、如果有独立脚本则调用start，否则直接开启多人连接和腾讯语音trtc");
            //SceneEnd(end);
            isOtherLoading = false;
            if(end) end();
            if(scope.custom_Run){
                scope.custom_Run.start();
            }else{
                if(!isdev && scope.connect){
                    scope.connect.setConfig(scope.connect.id,scope.connect.id);
                    scope.networkStart();
                }
            }
        }

        this.networkStart = function(){
            console.log("初始化流程（jsRun.js）：33、开启多人连接和腾讯语音trtc");
            if(scope.connect) scope.connect.start();
            if(scope.projectData.metadata.trtc){
                scope.trtc = new RtcManager();
                scope.trtc.init(scope.player.id);
                scope.trtc.join();
            }
        }

        function initControls(){
            if(scope.projectData.metadata.avoid){
                playerRay.rayCustom.far = scope.projectData.metadata.avoid;
                getChild(scope.player.user,"click").getWorldPosition(avoidpoint);
                avoidPlayer = true;
            }
            scope.controls = new OrbitControls(camera,renderer.domElement);
            scope.controls.enableDamping = true;
            scope.controls.rotateSpeed = 0.8;
            scope.controls.target = scope.player.user.position;//居中视角等于人物头顶
            offset.copy(scope.controls.target);
            if(scope.custom_Run && scope.custom_Run.initControls) scope.custom_Run.initControls();
        }

        //动态移动控制视角
        this.updateControls = function(){
            if(scope.controls===false) return;
            if(!scope.controls.enabled) return;
            scope.controls.moveOffset.copy(scope.controls.target.clone().sub(offset));
            offset.copy(scope.controls.target);
            scope.controls.update();
        }

        let avoidlimit = 0;//躲避的算法次数
        let avoidpoint = new THREE.Vector3();//躲避射线的发射点
        const playerForward = new THREE.Vector3();
        function updateAvoid(event){
            if(scope.player.isMove){
                if(avoidlimit>0) avoidlimit--;
                else{
                    avoidlimit = 4;
                    scope.player.user.getWorldDirection(playerForward);
                    avoidpoint.x = scope.player.user.position.x;
                    avoidpoint.z = scope.player.user.position.z;
                    if(playerRay.raycastC(avoidpoint,playerForward)){
                        playerForward.copy(scope.player.path[scope.player.pathIndex]);
                        playerForward.y = avoidpoint.y;
                        const pathList = avoidNavigation.getPath(avoidpoint,playerForward.clone());
                        if(scope.player.pathIndex+1<scope.player.path.length){
                            for (let i = scope.player.pathIndex+1; i < scope.player.path.length; i++) {
                                pathList.push(scope.player.path[i]);
                            }
                        }
                        scope.player.movePathNet(pathList,scope.player.moveCallback);
                    }
                }
            }
        }

        function SceneEnd(end){
            console.log("初始化流程（jsRun.js）：31、加载结束（？），如果有独立脚本，则独立脚本awake");
            isProgress = false;
            if(!scope.isiOS && scope.projectData.metadata.process){
                scope.process = new ProcessManager();
            }
            isOtherLoading = true;
            // isRender = true;
            scope.setRender(scope.projectData.metadata.startRender?true:false);
            if(onprogress) onprogress(1);
            if(end) end();
            if(scope.custom_Run) scope.custom_Run.awake();
            scope.allScene["main"] = scene;
            AsyLoadEnd(onloadEnd);
        }

        function getModel(id){
            if(scope.sourceData && scope.sourceData.objects){
                for (let i = 0; i < scope.sourceData.objects.length; i++) {
                    if(scope.sourceData.objects[i].id===id){
                        return scope.sourceData.objects[i];
                    }
                }
                return false;
            }
            return false;
        }

        function progressUpdate(event){
            if(onprogress){
                // if(proCurrent<proCount){
                //     if(proCount-proCurrent>1) proCurrent = proCount-1;
                //     else proCurrent += (proCount-proCurrent) * 0.4;
                //     onprogress(proCurrent/proStart);
                // }
                if(proCurrent<proStart){
                    if(proCount-proCurrent>1) proCurrent = proCount-1;
                    else proCurrent += event.delta*progressMin;
                    if(proCurrent<proStart) onprogress(proCurrent/proStart);
                    else onprogress(0.99);
                }
            }
        }

        this.setlog = function(){
            //日志模式
            log = new Editor(true);
            log.init();
        }
    }
}
