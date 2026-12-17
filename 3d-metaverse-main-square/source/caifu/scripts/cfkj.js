class CustomRun_caifu{
    constructor(isdev,version){
        console.log("&&&&&&&& 财富空间脚本", 2, version)
        const scope = this;
        const sirList = [];
        const emoList = {};
        this.spflash;//颜色闪烁
        this.starflash;//星星效果
        this.waterFlash;//水体效果
        this.cubemap;//环境图效果
        this.grassflash;//草动效果
        this.lineFlash;//线动效果
        this.butterfly;//蝴蝶效果
        this.logoflash;
        this.effect;//场景效果
        this.person = false;//个人空间
        this.headshot;//用户的头像信息
        let main;//main物体
        let xiaoguo;//效果物体
        let finish = false;//脚本加载结束
        this.clickObject;//ui点击物体
        this.uiRay = new MouseRay();//ui的点击射线
        this.sceneRay = new MouseRay();//场景的点击射线
        this.skipRay = new MouseRay();//跳转点
        const timeList = [];//隐藏的时间
        const hideList = [];//隐藏的列表
        const hideTime = 5;//隐藏时间
        const sendBody = {};//发送的结构体
        const clickDistance = 4;//点击走过去的距离
        let recommendPlayer = false;//推荐的角色
        let productCall = false;//发送产品时的回调
        const emoData = {
            emo_happy:{
                line:4,
                row:5,
                speed:0.5,
                count:19
            },
            emo_heart:{
                line:2,
                row:1,
                speed:0.1,
                count:0
            },
            emo_like:{
                line:2,
                row:1,
                speed:0.03,
                count:0
            },
            emo_love:{
                line:3,
                row:5,
                speed:0.5,
                count:13
            },
            emo_rocket:{
                line:7,
                row:1,
                speed:0.2,
                count:0
            },
            emo_sad:{
                line:3,
                row:3,
                speed:0.3,
                count:0
            },
            emo_surprise:{
                line:5,
                row:5,
                speed:0.5,
                count:0
            }
        };
        const actionCache = {};//动画的缓存
        let netLimit = true;//限制一次多人连接
        const hellowLimit = [];//限制打招呼
        let playerCount = -1;//更新人数计时器
        const concernList = {};//关注列表
        const concernSize = 390;//关注人数字体大小
        let concernW,concernH;//字体的长宽
        let concernTextObject;//关注的父物体
        let skipPoint;//跳转的父物体
        let clickPoint;
        const concernMatch = {
            jieqian:"borrow",
            zhuanqian:"earn",
            zanqian:"save",
            shengqian:"less",
            huaqian:"spend",
            guanqian:"manage"
        };
        let boxCheck;//盒子检测
        let yhlimit = 1000*60*20;//手机银行的心跳
        let cplimit = false;//是否限制产品推荐
        let lylimit = false;//是否限制留言
        const offlinePlayer = new Map();//离线人员名单
        const offlinePlayerQuit = new Map();//离线人员退出名单
        const offlineIndex = [];//离线人员占据的位置
        const gcmKey = "JXU5NkM2JXU1NkUy";
        let p6id = false;//角色自己的id
        let currentPlayerCount = 1;//当前的人数，包含自己
        let ownScene;//自己的场景组件

        this.sceneEnter = function(sce){
            console.log("&&&&&&&& 财富空间进入场景")
            if(isdev) return;
            // sce.controls.clearSphericalState();
            sce.controls.enabled = true;
            sce.player.net = sce.connect;
            getRoomAndMultiply();
            scope.initControls();
        }

        this.sceneExit = function(sce){
            console.log("&&&&&&&& 财富空间离开场景")
            if(isdev) return;
            lookbeforDistance = -1;
            sce.controls.enabled = false;
            sce.connect.close();
            sce.player.deleteAllPlayer();
            deleteOtherPlayer();
            multiplyStatus = -1;
        }

        //切换个人空间
        this.changePerson = function(showName){
            // if(window.$go_personal_space) window.$go_personal_space();
            if(scope.person){
                scope.person.showName = showName;
                m_run.changeScene("persion",scope.person.mainScene);
            }else{
                scope.person = new PersonScene(new THREE.Scene());
                scope.person.showName = showName;
                scope.person.mainScene.start = scope.person.start;
                scope.person.mainScene.update = scope.person.update;
                scope.person.mainScene.end = scope.person.end;
                scope.person.mainScene.pointerup = scope.person.pointerup;
                m_run.changeScene("persion",scope.person.mainScene);
            }
        }

        //切换主空间
        this.changeMain = function(){
            // if(window.$go_home_space) window.$go_home_space();
            m_run.changeScene("main");
        }

        this.awake = function(){
            console.log("&&&&&&&& 财富空间awake")
            ownScene = m_run.getSceneByName("scene");
            // if(!isdev) m_run.setRender(false);
            main = getChild(ownScene.scene,"main");
            xiaoguo = getChild(getChild(ownScene.scene,"scene"),"xiaoguo");
            loadScrits(()=>{
                loadUIObject(()=>{
                    console.log("&&&&&&&& 初始化特效")
                    initEffect();
                    initspFlash();
                    initstarFlash();
                    //initwaterFlash();
                    initgrassFlash();
                    initLineFlash();
                    initButterfly();
                    initLogoFlash();
                    initCount();
                    initRayClick();
                    if(m_run.isiOS){
                        //降低ios的性能
                        renderer.setPixelRatio( window.devicePixelRatio * 0.7 );
                        player.setFPS(50);
                    }else{
                        renderer.setPixelRatio( window.devicePixelRatio * 0.7 );
                        // player.setFPS(50);
                    }
                    finish = true;
                    scope.startConnect();
                });
            });
            document.addEventListener( 'click', mediaClick);

            // const div1 = document.createElement("div");
            // div1.innerHTML = "你好啊啊";
            // document.body.appendChild(div1);
            // html2canvas(div1,{}).then(canvas=>{
            //     return canvas;
            // });
        }

        function mediaClick(){
            if(window.$setBackgroundMusic){
                window.$setBackgroundMusic(true)
            }
            // document.removeEventListener( 'click', mediaClick);
        }

        this.initName = function(obj,op,isnpc){
            obj.nameSize = 190;
            if(obj.name!==false){
                if(isnpc){
                    obj.userData.online = true;
                }
                obj.setName(obj.name,{getTextMap:op.getTextMapline},obj);
            }
            obj.actionLoop = playerActionLoop;
        }

        function playerActionLoop(player,name){
            if(name!=player.walkAction && name!=player.idleAction){
                player.changeAction(player.idleAction);
            }
        }

        this.replayFunc = function(id,data,player){
            console.log("&&&&&&&& 检测到上线", id)
            let deid = id;
            if(window.$decryptGcm) deid = window.$decryptGcm(data.userData.cryId,gcmKey);
            if(offlinePlayer.has(deid)){
                const add = offlinePlayer.get(deid);
                add.net = player.net;
                add.userData.online = true;
                player.setPlayerData(add,data,false);
                offlinePlayer.delete(deid);
                const find = offlineIndex.findIndex(p=>{return p===deid});
                if(find>=0) offlineIndex[find] = false;
                add.id = id;
                return add;
            }
            if(data.userData.roomates===undefined){
                currentPlayerCount++;
                return false;
            }
            if(offlinePlayer.size===0) {
                currentPlayerCount++;
                return false;
            }
            if(currentPlayerCount<20){
                currentPlayerCount++;
                return false;
            }
            const [fristKey] = offlinePlayer.keys();
            const add = offlinePlayer.get(fristKey);
            add.net = player.net;
            add.userData.online = true;
            player.setPlayerData(add,data,false);
            offlinePlayer.delete(fristKey);
            const find = offlineIndex.findIndex(p=>{return p===deid});
            if(find>=0) offlineIndex[find] = false;
            add.id = id;
            return add;
        }

        this.releasePlayer = function(del,player){
            console.log("&&&&&&&& 检测到下线", del && del.id)
            let skipPos = -1;
            if(offlineIndex.length==0){
                skipPos = 0;
            }else{
                for (let i = 0; i < offlineIndex.length; i++) {
                    if(offlineIndex[i]) continue;
                    else{
                        skipPos = i;
                        break;
                    }
                }
            }
            if(skipPos<0){
                del.user.visible = false;
                del.id = undefined;
                let temp = player.net.onReceive.indexOf(del.eventReceive);
                if(temp>=0) player.net.onReceive.splice(temp,1);
                temp = player.net.onUpdate.indexOf(del.eventUpdate);
                if(temp>=0) player.net.onUpdate.splice(temp,1);
                if(del.click){
                    temp = playerClick.indexOf(del.click);
                    if(temp>=0) playerClick.splice(temp,1);
                }
                currentPlayerCount--;
                quitCache.push(del);
            }else{
                del.stopMove();
                del.changeAction(del.idleAction,true);
                let temp = player.net.onReceive.indexOf(del.eventReceive);
                if(temp>=0) player.net.onReceive.splice(temp,1);
                temp = player.net.onUpdate.indexOf(del.eventUpdate);
                if(temp>=0) player.net.onUpdate.splice(temp,1);
                del.userData.online = false;
                del.setName(del.name,{getTextMap:m_run.op.getTextMapline},del);
                const point = getChild(main,"offline").children[skipPos];
                del.user.position.copy(point.position);
                del.user.quaternion.copy(point.quaternion);
                del.updateUserMatrix();
                if(window.$decryptGcm) {
                    del.id = window.$decryptGcm(del.userData.cryId,gcmKey);
                }
                if(recommendPlayer == del){
                    scope.clickObject.visible = false;
                    recommendPlayer = false;
                }
                offlineIndex[skipPos] = del.id;
                offlinePlayer.set(del.id,del);
                currentPlayerCount--;
            }
        }

        this.fixedPlayerID = function(id){
            // if(localStorage.getItem("characterId")===null){
            let cId = window.storeProxy && window.storeProxy.characterId;
            console.log("&&&&&&&& 获取state的id", cId);
            window.ccbStorage && window.ccbStorage.getItem("characterId")
              .then((res) => { console.log("&&&&&&&& 获取微应用缓存的id", res) })
            if(cId===null){
                return id;
            }
            // const result = parseInt(localStorage.getItem("characterId"));
            const result = parseInt(cId);
            if(isNaN(result)) return 0;
            return result;
        }

        let firstNet = true;//第一次连接
        this.start = function(){
        }

        this.startConnect = function(){
            console.log("&&&&&&&& 开始连接多人Socket")
            if(netLimit){
                netLimit = false;
                return;
            }
            if(!isdev && m_run.connect && m_run.isSceneName("scene")){
                m_run.connect.onerror = networkError;
                m_run.connect.onuserbreak = networkBreak;
                m_run.networkStart();
                firstNet = false;
                playerCount = 10;
            }
        }

        this.networkRestart = function(){
            if(firstNet) return;
            m_run.connect && m_run.connect.changeOffline(false);//重连多人连接
        }

        function networkError(code){
            console.error("connect error", code)
            if(code !== 0 && window.$alertMessage){
                window.$alertMessage("当前访问人数过多，请稍后再试！");
            }
        }

        function networkBreak(code){
            console.error("用户掉线，已进入单人模式！");
            m_run.player.deleteAllPlayer();
            deleteOtherPlayer();
            multiplyStatus = -1;
            // if(window.$alertMessage){
            //     window.$alertMessage("当前访问人数过多，请稍后再试！");
            // }
        }

        let multiplyStatus = -1;//多人模式是状态
        //开启多人
        this.startMultiplayer = function(id,name,icon,islogin){
            if (m_run.op && m_run.player)
                m_run.player.setName(name,{getTextMap:m_run.op.getTextMapline},m_run.player);
            if(multiplyStatus!==-1){
                console.log("&&&&&&&& 已经多人连接了，不再连接！");
                return;
            }
            console.log("&&&&&&&& 开启多人", id, name);
            if(m_run.connect == false){
                console.log("单人模式不进入多人！");
                return;
            }
            if(window.$decryptGcm) {
                p6id = window.$decryptGcm(id,gcmKey);
                m_run.connect.setConfig(CryptoJS.MD5(p6id).toString(),name,id);
            }else{
                m_run.connect.setConfig(id,name);
            }
            m_run.player.userData.online = true;
            m_run.player.setName(name,{getTextMap:m_run.op.getTextMapline},m_run.player);
            if(islogin){
                m_run.player.userData.islogin = true;
            }else{
                m_run.player.userData.islogin = false;
            }
            m_run.player.userData.cryId = id;
            scope.headshot = icon;
            getRoomAndMultiply();
        }

        function getRoomAndMultiply(){
            console.log("&&&&&&&& 开始分房")
            multiplyStatus = 0;
            if(window.$get_room_allocation){
                window.$get_room_allocation().then((data)=>{
                    if(data.roomId){
                        console.log("获取到新的房间id:"+data.roomId);
                        if(m_run.isSceneName("scene") && m_run.connect){
                            m_run.connect.connect.roomName = data.roomId;
                            createOtherPlayer(data.roomates,()=>{
                                console.log("离线角色创建完成！开启多人");
                                scope.startConnect();
                                m_run.player.userData.roomates = data.roomates;
                                multiplyStatus = 1;
                            });
                        }
                    }
                }).catch((err)=>{
                    // console.log("接口调用失败,使用原来的房间id:"+m_run.connect.connect.roomName,err);
                    // multiplyStatus = 1;
                    // scope.startConnect();
                    multiplyStatus = -1;
                    console.log("分房间接口调用失败！进入单人模式，错误参数：",err);
                });
            }else{
                // console.log("接口不存在,使用原来的房间id:"+m_run.connect.connect.roomName);
                // multiplyStatus = 1;
                // scope.startConnect();
                multiplyStatus = -1;
                console.log("分房间接口不存在！进入单人模式");
            }
        }

        const playerRan = [1,2,3];
        let otherCount = 0;
        function createOtherPlayer(list,callback){
            console.log("&&&&&&&& 创建离线模型");
            deleteOtherPlayer();//创建前先删除现有离线人员
            if(list === undefined || list.length==0) {
                if(callback) callback();
                return;
            }
            otherCount = 0;
            const listLen = list.length;
            const offline = getChild(main,"offline");
            currentPlayerCount = list.length;
            for (let i = 0; i < offline.children.length; i++) {
                if(i>=list.length) break;
                if(!m_run.isSceneName("scene")) break;//保护下离线人员的创建
                const point = offline.children[i];
                const playerData = list[i];
                let cstId = playerData.cstId;
                if(p6id==cstId) {
                    otherCount++;
                    if(listLen==otherCount){
                        if(callback) callback();
                        return;
                    }
                    continue;
                }
                // if(window.$decryptGcm) cstId = window.$decryptGcm(playerData.cstId,gcmKey);
                // else cstId = playerData.cstId;
                offlineIndex[i] = cstId;
                if(offlinePlayerQuit.has(cstId)){
                    let npc = offlinePlayerQuit.get(cstId);
                    offlinePlayerQuit.delete(cstId);
                    m_run.sceneManager.setActive(npc.user,true);
                    m_run.sceneManager.setActive(npc.rotGroup,true);
                    npc.user.position.copy(point.position);
                    npc.user.quaternion.copy(point.quaternion);
                    npc.updateUserMatrix();
                    npc.click = getChild(npc.user,"click");
                    if(npc.click) playerClick.push(npc.click);
                    offlinePlayer.set(cstId,npc);
                    otherCount++;
                    if(listLen==otherCount){
                        if(callback) callback();
                    }
                }else{
                    let createIndex = playerRan[Math.floor(Math.random() * playerRan.length)];
                    if(playerData.gender == "M") createIndex+=4;
                    else if(playerData.gender == "") createIndex = 6;
                    m_run.playerSelect.createNPC("scene",false,createIndex,(npc)=>{
                        npc.id = cstId;
                        npc.user.position.copy(point.position);
                        npc.user.quaternion.copy(point.quaternion);
                        npc.updateUserMatrix();
                        npc.click = getChild(npc.user,"click");
                        if(npc.click) playerClick.push(npc.click);
                        // npc.userData.online = playerData.online;
                        npc.userData.online = false;
                        npc.userData.cryId = window.$encryptGcm(cstId, gcmKey);
                        npc.nameSize = 190;
                        let showName = playerData.name;
                        if(showName=="") showName = "用户"+getRandomString(6);
                        npc.setName(showName,{getTextMap:m_run.op.getTextMapline},npc);
                        offlinePlayer.set(cstId,npc);
                        otherCount++;
                        if(listLen==otherCount){
                            if(callback) callback();
                        }
                    });
                }
            }
        }

        function deleteOtherPlayer(){
            for(let i of offlinePlayer.keys()){
                const del = offlinePlayer.get(i);
                offlinePlayerQuit.set(i,del);
                offlinePlayer.delete(i);
                if(del.click){
                    const temp = playerClick.indexOf(del.click);
                    if(temp>=0) playerClick.splice(temp,1);
                }
                m_run.sceneManager.setActive(del.user,false);
                m_run.sceneManager.setActive(del.rotGroup,false);
            }
        }

        //改变多人状态
        this.changeMultiplayer = function(id,name,icon){
            return;
            console.log("&&&&&&&& ui调用要求改变多人状态", id, name)
            if(m_run.connect == false){
                console.log("单人模式不进入多人！");
                return;
            }
            if(m_run.isSceneName("scene")){
                if(multiplyStatus===0){
                    console.log("正在连接中...无法执行changeMultiplayer");
                    return;
                }
                if(multiplyStatus===-1){
                    scope.startMultiplayer(id,name,icon,true);
                    return;
                }
                let deid = id;
                if(window.$decryptGcm) deid = window.$decryptGcm(id,gcmKey);
                if(p6id !== deid){
                    m_run.connect.setConfig(id,name);
                    m_run.player.userData.online = true;
                    m_run.player.setName(name,{getTextMap:m_run.op.getTextMapline},m_run.player);
                    m_run.player.userData.islogin = true;
                    scope.headshot = icon;
                    m_run.connect.changeOffline(false);
                }
            }else{
                m_run.connect.setConfig(id,name);
            }
        }

        this.initControls = function(){
            scope.setControls();
            m_run.controls.dampingFactor = 0.1;
            m_run.player.user.position.x += Math.random() * 14 - 7;
            m_run.player.user.position.z += Math.random() * 14 - 7;
            m_run.player.updateUserMatrix();
        }

        this.playerRayClick = function(player,keep){
            if(player.id==m_run.player.id) {
                m_run.player.stopMoveNet(1);
                return false;
            }
            keep.point.y = m_run.player.user.position.y;
            const dis = keep.point.distanceTo(m_run.player.user.position);
            if(dis<clickDistance+0.2){
                const point = keep.point.clone();
                point.sub(m_run.player.user.position);
                m_run.controls.lookLevel(point);
                //相互看向彼此
                m_run.player.lookPoint(player.user.position);
                player.lookPoint(m_run.player.user.position);
                showrecommend(player);
                player.user.add(scope.clickObject);
                getChild(player.user,"expression").visible = false;
                recommendPlayer = player;
            }else{
                const point = keep.point.clone().sub(m_run.player.user.position);
                point.normalize();
                point.multiplyScalar(dis - clickDistance);
                point.add(m_run.player.user.position);
                m_run.moveToPoint(point,()=>{
                    point.copy(keep.point);
                    point.sub(m_run.player.user.position);
                    m_run.controls.lookLevel(point);
                    //相互看向彼此
                    m_run.player.lookPoint(player.user.position);
                    player.lookPoint(m_run.player.user.position);
                    showrecommend(player);
                    player.user.add(scope.clickObject);
                    getChild(player.user,"expression").visible = false;
                    recommendPlayer = player;
                });
            }
            return false;
        }

        this.customClick = function(event){
            // scope.sceneRay.raycast(event);
            // if(scope.sceneRay.keep){
            //     sceneClick(scope.sceneRay.keep);
            //     return false;
            // }
            // scope.skipRay.raycast(event);
            // if(scope.skipRay.keep){
            //     skipPointClick(scope.skipRay.keep);
            //     return false;
            // }
            // clickCurrent = false;
            if(scope.clickObject.visible){
                scope.uiRay.raycast(event);
                if(scope.uiRay.keep){
                    m_run.raySort(scope.uiRay.keep,()=>{
                        if(scope.uiRay.keep.object.visible){
                            uiClick(scope.uiRay.keep.object);
                        }else if(scope.uiRay.keeps.length>1){
                            uiClick(scope.uiRay.keeps[1].object);
                        }
                        clickCurrent = false;
                    });
                    return true;
                }else{
                    scope.clickObject.visible = false;
                    recommendPlayer = false;
                }
            }

            // 点击到 main/click/[name] 中的触发物体（墙面广告）
            scope.sceneRay.raycast(event);
            if(scope.sceneRay.keep){
                m_run.raySort(scope.sceneRay.keep,()=>{sceneClick(scope.sceneRay.keep);});
                return true;
            }
            // 点击到 main/skip/[name]/box 中的站位box物体（墙面广告前的站位）
            scope.skipRay.raycast(event);
            if(scope.skipRay.keep){
                m_run.raySort(scope.skipRay.keep,()=>{skipPointClick(scope.skipRay.keep);});
                return true;
            }
            clickCurrent = false;
            if(scope.effect) return scope.effect.customClick(event);
            else return true;
        }

        this.onprogress = function(pro){
            if(window.$main_controller){
                window.$main_controller.LoadProgress = Math.round(pro * 100);
            }
        }

        this.setControls = function(){
            m_run.controls.minDistance = 3.761;
            // m_run.controls.maxDistance = 16.2368;
            m_run.controls.maxDistance = 30;
            m_run.controls.minPolarAngle = 1.092;
            m_run.controls.maxPolarAngle = 1.68;
        }

        this.update = function(event){
            // if(scope.spflash) scope.spflash.update(event);
            // if(scope.waterFlash) scope.waterFlash.material.uniforms[ 'time' ].value += event.delta/500;
            // if(scope.starflash) scope.starflash.update(event);
            // if(scope.grassflash) scope.grassflash.update(event);
            // if(scope.lineFlash) scope.lineFlash.update(event);
            // if(scope.butterfly) scope.butterfly.update(event);
            if(finish){
                scope.grassflash.update(event);
                scope.spflash.update(event);
                scope.starflash.update(event);
                scope.butterfly.update(event);
                scope.effect.update(event);
                scope.lineFlash.update(event);
                if(scope.logoflash) scope.logoflash.update(event);
                if(!isdev){
                    updateHide(event);
                    updatePlayer(event);
                    boxCheck.update(event);
                    updateYHlimit(event);
                }
            }
        }

        this.sendEmo = function(name){
            setEmo(m_run.player,name);
            sendBody.m = "emo";
            sendBody.name = name;
            m_run.player.sendCustom(sendBody);
        }

        function setEmo(player,name){
            if(recommendPlayer && recommendPlayer.id==player.id){
                return;
            }
            const show = getChild(player.user,"expression");
            if(emoList.hasOwnProperty(name)){
                if(emoList[name]===false) return;
                show.material.map = emoList[name];
                show.material.needsUpdate = true;
                show.visible = true;
                addHide(show,actionCache[name]);
            }else{
                emoList[name] = false;
                const loader = new THREE.TextureLoader();
                loader.load(m_run.projectPath + '/texture/'+name+".png",tex=>{
                    tex.encoding = THREE.sRGBEncoding;
                    show.material.map = tex;
                    show.material.needsUpdate = true;
                    emoList[name] = tex;
                    show.visible = true;
                    const data = emoData[name];
                    const action = new MapAnimation(tex,data.row,data.line);
                    action.init();
                    action.play();
                    action.setSpeed(data.speed);
                    action.allCount = data.count;
                    actionCache[name] = action;
                    addHide(show,action);
                });
            }
        }

        this.recommendProduct = function(product,argument,callback){
            if(productCall!=false || recommendPlayer==false){
                callback({status:-1});
                return;
            }
            const sendData = {};
            sendData.m = "recommend";
            sendData.product = product;
            sendData.argument = argument;
            sendData.headshot = scope.headshot;
            productCall = callback;
            m_run.player.sendCustomID(recommendPlayer.id,sendData);
        }

        this.updatePlayerCount = function(){
            const xmlhttp = new XMLHttpRequest();
            // const str = encrypt("socket-"+Date.parse(new Date()),"szzhwebsocketzxc");
            const str = window.$encryptGcm("socket-"+Date.parse(new Date()),"szzhwebsocketzxc");
            xmlhttp.open("POST", main_ip() + main_ip_path + "/metaverse/getNumByRoomId");
            const data = {};
            data.roomId = "";
            data.token = str;
            xmlhttp.setRequestHeader("Content-Type", "application/json");
            xmlhttp.send(JSON.stringify(data));
            xmlhttp.onload = function(e){
              try {
                const countData = JSON.parse(xmlhttp.responseText);
                if(countData.code==200){
                    if(window.$setConnectPerson){
                        window.$setConnectPerson(countData.data.userCount);
                    }
                } else if (countData.code === 456) {
                  console.error("请求限流了")
                  window.$alertMessage("当前使用人数过多，请稍后再试！")
                }
              } catch(err) {
                console.error("json解析失败", e, xmlhttp.responseText);
                window.$alertMessage("当前使用人数过多，请稍后再试！");

                // 测试中出错是因为返回的是一个xml页面，尝试解析为xmldom
                try {
                  let dom = new DOMParser().parseFromString(xmlhttp.responseText);
                  console.log("xml内容", dom);
                } catch(ee) {
                  console.error("xml解析也失败了", ee);
                }
              }
            }
            xmlhttp.onerror = function(err) {
              console.error(err, xmlhttp);
            }
        }

        function getAllAdCount(){
            const xmlhttp = new XMLHttpRequest();
            // const str = encrypt("foreign-"+Date.parse(new Date()),"szzhforeignqwert");
            const str = window.$encryptGcm("foreign-"+Date.parse(new Date()),"szzhforeignqwert");
            xmlhttp.open("GET",supplement_ip()+"/dh-internal/mbShare/queryDisplayBoardFocusNum?displayBoardName=all");
            xmlhttp.setRequestHeader("Content-Type", "application/json");
            xmlhttp.setRequestHeader("Accept-token", "Bearer "+str);
            xmlhttp.send(null);
            xmlhttp.onload = function(e){
                const temp = JSON.parse(xmlhttp.responseText);
                if(temp.code==200){
                    setConcern("jieqian",temp.focus.borrow.toString());
                    setConcern("zhuanqian",temp.focus.earn.toString());
                    setConcern("zanqian",temp.focus.save.toString());
                    setConcern("shengqian",temp.focus.less.toString());
                    setConcern("huaqian",temp.focus.spend.toString());
                    setConcern("guanqian",temp.focus.manage.toString());
                }
            }
        }

        function getAdCount(id){
            const id2 = concernMatch[id];
            const xmlhttp = new XMLHttpRequest();
            // const str = encrypt("foreign-"+Date.parse(new Date()),"szzhforeignqwert");
            const str = window.$encryptGcm("foreign-"+Date.parse(new Date()),"szzhforeignqwert");
            xmlhttp.open("GET",supplement_ip()+"/dh-internal/mbShare/queryDisplayBoardFocusNum?displayBoardName="+id2);
            xmlhttp.setRequestHeader("Content-Type", "application/json");
            xmlhttp.setRequestHeader("Accept-token", "Bearer "+str);
            xmlhttp.send(null);
            xmlhttp.onload = function(e){
                const temp = JSON.parse(xmlhttp.responseText);
                if(temp.code==200){
                    setConcern(id,temp.focus[id2].toString());
                }
            }
        }

        function setAdCount(id){
            const id2 = concernMatch[id];
            const xmlhttp = new XMLHttpRequest();
            // const str = encrypt("foreign-"+Date.parse(new Date()),"szzhforeignqwert");
            const str = window.$encryptGcm("foreign-"+Date.parse(new Date()),"szzhforeignqwert");
            xmlhttp.open("GET",supplement_ip()+"/dh-internal/mbShare/increaseDisplayBoardFocusNum?displayBoardName="+id2);
            xmlhttp.setRequestHeader("Content-Type", "application/json");
            xmlhttp.setRequestHeader("Accept-token", "Bearer "+str);
            xmlhttp.send(null);
            xmlhttp.onload = function(e){
                getAdCount(id);
            }
        }

        this.requestLimit = function(){
            //请求限流时触发
            if(window.$alertMessage){
                window.$alertMessage("当前访问人数过多，请稍后再试！");
            }
        }

        function setTQLimit(){
            console.log("&&&&&&&& 获取推荐限制")
            const xmlhttp = new XMLHttpRequest();
            // const str = encrypt("foreign-"+Date.parse(new Date()),"szzhforeignqwert");
            xmlhttp.open("POST",back_ip()+"/prod-api/fair/foreignApi/getDictTypeStatusByTypeOfTypeDict");
            xmlhttp.setRequestHeader("Content-Type", "application/json");
            // xmlhttp.setRequestHeader("Accept-token", "Bearer "+str);
            const jsonData = {};
            jsonData.paramStr = "wealth_space_recieve_share_switch";
            xmlhttp.send(JSON.stringify(jsonData));
            xmlhttp.onload = function(e){
                const data = JSON.parse(xmlhttp.responseText);
                if(data.code==200){
                    if(data.data.status==1){
                        cplimit = false;
                    }else{
                        cplimit = true;
                    }
                }
                // console.log("产品推荐限制返回："+xmlhttp.responseText);
            }

            xmlhttp.onerror = function(e){
                cplimit = false;
            }
        }

        function setLYLimit(){
            console.log("&&&&&&&& 获取留言限制")
            const xmlhttp = new XMLHttpRequest();
            // const str = encrypt("foreign-"+Date.parse(new Date()),"szzhforeignqwert");
            xmlhttp.open("POST",back_ip()+"/prod-api/fair/foreignApi/getDictTypeStatusByTypeOfTypeDict");
            xmlhttp.setRequestHeader("Content-Type", "application/json");
            // xmlhttp.setRequestHeader("Accept-token", "Bearer "+str);
            const jsonData = {};
            jsonData.paramStr = "wealth_space_receive_message_switch";
            xmlhttp.send(JSON.stringify(jsonData));
            xmlhttp.onload = function(e){
                const data = JSON.parse(xmlhttp.responseText);
                if(data.code==200){
                    if(data.data.status==1){
                        lylimit = false;
                    }else{
                        lylimit = true;
                    }
                }
            }

            xmlhttp.onerror = function(e){
                lylimit = false;
            }
        }

        function ReceiveRecommend(obj,data){
            console.log("&&&&&&&& 收到别人给我推荐产品", obj.id)
            // if(localStorage.getItem("acceptpromoteproduct")==="0"){
            //     const sendData = {};
            //     sendData.m = "recommendCall";
            //     sendData.status = 0;
            //     m_run.player.sendCustomID(obj.id,sendData);
            //     return;
            // }
            if(window.$alertPromote){
                window.$alertPromote(obj.name, data.product, data.argument,data.headshot);
            }
            const sendData = {};
            sendData.m = "recommendCall";
            sendData.status = 1;
            m_run.player.sendCustomID(obj.id,sendData);
        }

        function addHide(obj,action){
            let index = -1;
            let sameindex = -1;
            for (let i = 0; i < timeList.length; i++) {
                if(timeList[i]<0){
                    index = i;
                }else{
                    if(obj.id===hideList[i].object.id){
                        sameindex = i;
                        break;
                    }
                }
            }
            if(sameindex>=0) index = sameindex;
            if(index<0) {
                timeList.push(hideTime);
                const add = {};
                add.object = obj;
                add.action = action;
                hideList.push(add);
            }else{
                timeList[index] = hideTime;
                hideList[index].object = obj;
                hideList[index].action = action;
            }
        }

        function updateHide(event){
            for (let i = 0; i < timeList.length; i++) {
                if(timeList[i]<0) {
                    continue;
                }
                timeList[i] -= event.delta/1000;
                if(timeList[i]<0){
                    hideList[i].object.visible = false;
                }else{
                    hideList[i].action.update(event);
                }
            }
        }

        function updateYHlimit(event){
            if(yhlimit<0){
                yhlimit = 1000 * 60 * 20;
                // 连上了才能update
                if(this.multiplyStatus === 1 && window.$update_room_info_serv){
                    window.$update_room_info_serv().then(()=>{
                        console.log("update_room_info_serv调用成功！");
                    }).catch(()=>{
                        console.log("update_room_info_serv调用失败！");
                    });
                }
            }else{
                yhlimit -= event.delta;
            }
        }

        function updatePlayer(event){
            if(playerCount<0) return;
            playerCount+=event.delta/1000;
            if(playerCount>10){
                playerCount = 0;
                scope.updatePlayerCount();
            }
        }

        function loadUIObject(callback){
            console.log("&&&&&&&& 加载头顶的ui物体")
            m_run.loaderManager.loadObject("scene/click.json",8,false,(temp)=>{
                scope.clickObject = temp.content;
                scope.clickObject.visible = false;
                scope.uiRay.clickObjects.push(scope.clickObject.children[0]);
                scope.uiRay.clickObjects.push(scope.clickObject.children[1]);
                scope.uiRay.clickObjects.push(scope.clickObject.children[2]);
                scope.uiRay.clickObjects.push(scope.clickObject.children[3]);
                // scene.add(scope.clickObject);
                setTQLimit();
                setLYLimit();
                callback();
            });
        }

        function showrecommend(player){
            if(player.userData.online){
                if(cplimit == false && player.userData && player.userData.islogin == true){
                    scope.clickObject.children[1].visible = true;
                    scope.clickObject.children[1].position.y = 0.880;
                    scope.clickObject.children[0].position.y = 2.124;
                }else{
                    scope.clickObject.children[1].visible = false;
                    scope.clickObject.children[1].position.y = 10;
                    scope.clickObject.children[0].position.y = 0.7;
                }
                scope.clickObject.children[0].visible = true;
                scope.clickObject.children[2].visible = false;
                scope.clickObject.children[2].position.y = 10;
                scope.clickObject.visible = true;
            }else{
                if(lylimit) scope.clickObject.visible = false;
                else{
                    scope.clickObject.children[0].visible = false;
                    scope.clickObject.children[1].visible = false;
                    scope.clickObject.children[0].position.y = 10;
                    scope.clickObject.children[1].position.y = 10;
                    scope.clickObject.children[2].position.y = 0.7;
                    scope.clickObject.children[2].visible = true;
                    scope.clickObject.visible = true;
                }
            }
        }

        function uiClick(uiObj){
            console.log("&&&&&&&& 点击到头顶ui")
            if(uiObj.name === "recommend"){
                if(recommendPlayer==false){
                    return;
                }
                console.log("&&&&&&&& 推荐产品p6客户号原号", recommendPlayer.userData.cryId);
                if(window.$promoteProductToOther && window.$decryptGcm)
                  window.$promoteProductToOther(window.$decryptGcm(recommendPlayer.userData.cryId,gcmKey));
            }else if(uiObj.name === "hellow"){
                if(recommendPlayer==false){
                    return;
                }
                const sendData = {};
                sendData.m = "hellow";
                sendData.headshot = scope.headshot;
                console.log("&&&&&&&& 打招呼", recommendPlayer.userData.cryId)
                sayHellow(m_run.player,recommendPlayer);
                m_run.player.sendCustomID(recommendPlayer.id,sendData);
            }else if(uiObj.name === "message"){
                if(recommendPlayer==false){
                    return;
                }
                console.log("&&&&&&&& 留言p6客户号原号", recommendPlayer.userData.cryId);
                if(window.$leaveMessageToOther && window.$decryptGcm)
                  window.$leaveMessageToOther(window.$decryptGcm(recommendPlayer.userData.cryId,gcmKey));
            }
        }

        function sayHellow(from,to){
            from.lookPoint(to.user.position);
            from.changeAction("Greeting");
        }

        function receiveHellow(obj,data){
            console.log("&&&&&&&& 收到别人给我打招呼", obj.id)
            sayHellow(obj,m_run.player);
            if(window.$getExpression) window.$getExpression(obj.name+"向您打招呼",data.headshot);
            if(hellowLimit.includes(obj.id)){
                return;
            }
            hellowLimit.push(obj.id);
            const dir = obj.user.position.clone();
            dir.sub(m_run.player.user.position);
            m_run.controls.lookLevel(dir);
        }

        this.receive = function(obj,data){
            switch (data.m) {
                case "emo":
                    setEmo(obj,data.name);
                    break;

                case "recommend":
                    ReceiveRecommend(obj,data);
                    break;

                case "recommendCall":
                    if(productCall) {
                        productCall({status:data.status,name:obj.name,id:obj.userData.cryId});
                        productCall = false;
                    }
                    break;

                case "hellow":
                    receiveHellow(obj,data);
                    break;

                default:
                    break;
            }
        }

        function initspFlash(){
            scope.spflash = new SphereFlash(xiaoguo);
            // const mid = getChild(main,"mid");
            // let temp = new THREE.Mesh(new THREE.SphereGeometry(1,20,20),scope.spflash.material);
            // temp.position.copy(mid.position);
            // temp.scale.set(10,10,10);
            // scene.add(temp);
            scope.spflash.skyend = ()=>{
                // scope.cubemap = new CubemapEnv();
                // scope.starflash.pointsObject.visible = false;
                // scope.cubemap.update();
                // scope.starflash.pointsObject.visible = true;
            }
        }

        function initstarFlash(){
            scope.starflash = new StarFlash(ownScene);
            scope.starflash.lx = getChild(main,"starflash");
            scope.starflash.init(new THREE.Vector3(0,50,0),8.5,150,100);
        }

        function initwaterFlash() {
            m_run.loaderManager.loadObject("scene/water.json",2,false,(temp)=>{
                scope.waterFlash = new window.Water(new THREE.PlaneGeometry(100,100),{
                    waterNormals: new THREE.TextureLoader().load(m_run.projectPath + '/texture/waternormals.jpg', function ( texture ) {
                        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
                    } ),
                    sunDirection: new THREE.Vector3(1,1,1),
                    eye: new THREE.Vector3(1.466,253.710,170.494),
                    sunColor: 0x7F7F7F,
                    waterColor: 0xd9ecff,
                    distortionScale: 3.7,
                });
                scope.waterFlash.material.uniforms[ 'size' ].value = 8;
                scope.waterFlash.position.z=-100;
                // scene.add(scope.waterFlash);//展示水体
                const add = temp.content;
                for (let i = 0; i < add.children.length; i++) {
                    add.children[i].material = scope.waterFlash.material;
                }
                ownScene.scene.add(add);
            });

        }

        function initgrassFlash() {
            scope.grassflash = new GrassFlash(ownScene,getChild(main,"grass"));
        }

        function initLineFlash() {
            scope.lineFlash = new LineFlash(getChild(xiaoguo,"water"));
        }

        function initButterfly(){
            scope.butterfly = new Butterfly(ownScene,getChild(main,"butterfly"));
        }

        function initEffect(){
            scope.effect = new SceneEffect(ownScene,xiaoguo,main,isdev);
        }

        function initLogoFlash(){
            const logo = getChild(xiaoguo,"logo");
            if(logo && logo.children[0]) scope.logoflash = new LogoFlash(logo.children[0]);
        }

        function initCount(){
            concernTextObject = getChild(getChild(main,"count"),"text");
            concernW = concernTextObject.children[0].scale.x * 1024;
            concernH = concernTextObject.children[0].scale.y * 1024;
            getAllAdCount();
            // for (let i = 0; i < concernTextObject.children.length; i++) {
            //     getAdCount(concernTextObject.children[i].name);
            // }
            // kk = new THREE.CanvasTexture(textStyle("2334211215",290,1024*temp1.scale.x,1024*temp1.scale.y));
            // temp1.material.map = kk;
            // console.log(1024*temp1.scale.y);
        }

        function initRayClick(){
            boxCheck = new BoxPoint();
            clickPoint = getChild(main,"click");
            skipPoint = getChild(main,"skip");
            scope.sceneRay.clickObjects.push(getChild(main,"szr"));
            for (let i = 0; i < clickPoint.children.length; i++) {
                scope.sceneRay.clickObjects.push(clickPoint.children[i]);
            }

            for (let i = 0; i < skipPoint.children.length; i++) {
                const box = getChild(skipPoint.children[i],"box");
                boxCheck.analysisBox(box);
                scope.skipRay.clickObjects.push(box);
            }
            boxCheck.onTriggerEnter = scope.enterBox;
            boxCheck.onTriggerExit = scope.exitBox;
            boxCheck.point = m_run.player.user.position;
        }

        this.enterBox = function(obj){
            // m_run.player.stopMoveNet(1);
            skipCurrent = obj.parent.name;
            if(skipCurrent!=="person" && skipCurrent!=="zuo" && skipCurrent!=="you"){
                setAdCount(skipCurrent);
                if(window.$showCustomerTag) window.$showCustomerTag();
            }
        }

        this.exitBox = function(obj){
            skipCurrent = false;
            if(obj.parent.name!=="person" && skipCurrent!=="zuo" && skipCurrent!=="you"){
                if(window.$closeCustomerTag) window.$closeCustomerTag();
            }

            // 离开盒子时还原镜头
            // m_run.controls.reset();
            // m_run.controls.resetSpherical();
            if(lookbeforDistance>0){
                m_run.controls.lookDistance(lookbeforDistance);
                lookbeforDistance = -1;
            }
        }

        let clickCurrent = false; // 当前点击的跳转（路径为 main/click/[name] 的节点，即墙上的广告）
        let skipCurrent = false; // 当前进入的跳转（路径为 main/skip/[name]/box 的节点，即站位上的碰撞盒子）
        // 点击场景（射线交汇的第一个物体 main/click/[name]）
        function sceneClick(keep){
            const name = keep.object.name;
            // 数字人
            if(name == "szr"){
                if(window.$openCustomerView) window.$openCustomerView();
                return;
            }
            let find = getChild(skipPoint,name); // 路径为 main/skip/[name] 的节点（同名）
            if(find){
                if(skipCurrent===name){ // 已经在同名站位上，则触发广告
                    switch (skipCurrent) {
                        case "person":
                            // m_run.custom_Run.changePerson();
                            if(window.$go_personal_space){
                                window.$go_personal_space();
                            }
                            break;

                        case "jieqian":
                            if(window.$go_money_borrow){
                                window.$go_money_borrow();
                            }
                            break;

                        case "zhuanqian":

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
                }else{
                    moveSkipPoint(keep,name); // 否则移动到广告前的站位上
                }
            }else{
              if (name === "zq1" || name === "zq2" || name === "zq3" || name === "zq4") {
                // 赚钱广告牌上的子节点4个
                if(skipCurrent=="zhuanqian"){
                    // switch (skipPoint,name) {
                    switch (name) {
                        case "zq1":
                            skipZQ(0);
                            break;

                        case "zq2":
                            skipZQ(1);
                            break;

                        case "zq3":
                            skipZQ(2);
                            break;

                        case "zq4":
                            skipZQ(3);
                            break;

                        default:
                            break;
                    }
                }else{
                    moveSkipPoint(keep,"zhuanqian");
                }
              } else if (name === "zuo1" || name === "zuo2" || name === "zuo3") {
                // 左侧高空广告牌3个
                if (skipCurrent=="zuo") {
                  switch (name) {
                      case "zuo1":
                        window.$show_zone_select_dialog();
                        break;
                      case "zuo2":
                        window.$show_zone_select_dialog();
                        break;
                      case "zuo3":
                        window.$show_zone_select_dialog();
                        break;
                      default:
                          break;
                    }
                } else {
                  moveSkipPoint(keep, "zuo");
                }
              } else if (name === "you1" || name === "you2" || name === "you3") {
                // 右侧高空广告牌3个
                if (skipCurrent=="you") {
                  switch (name) {
                      case "you1":
                        window.$show_zone_select_dialog();
                        break;
                      case "you2":
                        window.$show_zone_select_dialog();
                        break;
                      case "you3":
                        window.$show_zone_select_dialog();
                        break;
                      default:
                          break;
                    }
                } else {
                  moveSkipPoint(keep, "you");
                }
              }
            }
        }

        // 点击站位box
        function skipPointClick(keep){
            if(clickCurrent===keep.object.parent.name) return;
            moveSkipPoint(keep,keep.object.parent.name);
        }


        let lookbeforDistance = -1;
        function moveSkipPoint(keep,name){

            let ignoredistance = name === "person";
            let ignorehorizontal = false;
            let ignorevertical = name === "person";
            let ignorestate = name === "person";

            let distance = 26;
            let ang = 1.8;

            if (name === "zuo" || name === "you") {
                distance = 13;
                ang = 1.2;
            }

            let find = false;

            let click = getChild(clickPoint,name);
            let target = click.position.clone();

            if(clickCurrent===name){
                find = getChild(skipPoint,name);
                if(find){
                    const point = find.position.clone();
                    point.y = m_run.player.user.position.y;

                    // 进入的时候缓存相机的坐标
                    if (!ignorestate)
                      m_run.controls.saveSphericalState();

                    m_run.player.moveFirstNet(point);
                    point.copy(keep.object.position);
                    point.y = m_run.player.user.position.y;
                    m_run.player.lookPointFirst(point);
                    target.sub(m_run.player.user.position);
                    m_run.updateControls();
                    // m_run.controls.update();
                    if (!ignorehorizontal)
                        m_run.controls.lookLevel(target);
                    if (!ignorevertical)
                        m_run.controls.lookVertical(ang);
                    if (!ignoredistance){
                        lookbeforDistance = m_run.controls.getTargetDistance();
                        m_run.controls.lookDistance(distance);
                    }

                    // setTimeout(() => {
                    //   if (!ignorehorizontal)
                    //     m_run.controls.lookLevel(target);
                    //   if (!ignorevertical)
                    //     m_run.controls.lookVertical(ang);
                    //   if (!ignoredistance)
                    //     m_run.controls.lookDistance(distance);
                    // }, 100);
                }
            }else{
                clickCurrent=name;
                find = getChild(skipPoint,name);
                if(find){
                    const point = find.position.clone();
                    point.y = m_run.player.user.position.y;
                    m_run.moveToPoint(point,()=>{
                        // 进入的时候缓存相机的坐标
                        if (!ignorestate)
                          m_run.controls.saveSphericalState();

                        // find = getChild(clickPoint,name);
                        // point.copy(find.position);
                        target.y = m_run.player.user.position.y;
                        m_run.player.lookPoint(target);
                        target.sub(m_run.player.user.position);
                      if (!ignorehorizontal)
                        m_run.controls.lookLevel(target);
                      if (!ignorevertical)
                        m_run.controls.lookVertical(ang);
                        if (!ignoredistance){
                            lookbeforDistance = m_run.controls.getTargetDistance();
                            m_run.controls.lookDistance(distance);
                        }
                    });
                }
            }
        }

        let zqList = false;
        function skipZQ(index){
            // 新增subKind字段 2 周周 3 月月 4 季季
            if(index===1){
                if(window.$go_page){
                    // 触发埋点
                    if (window.activeTrackSpot) window.activeTrackSpot("earn");
                    window.$go_page({funcId:"07011044",param:"PRCT_CDE=JXJXZDCY7D0803001"});
                }
                return;
            }
            if(window.$get_cash_fin_prod_list){
                if(zqList===false){
                    window.$get_cash_fin_prod_list().then((list)=>{
                        if(list && list.length>0){
                            zqList = list;
                            window.$go_money_earn({id:list[index].id});
                        }else{
                            console.log("获取不到赚钱列表");
                        }
                    }).catch((err)=>{
                        console.log("接口错误：",err);
                    });
                }else{
                    window.$go_money_earn({id:zqList[index].id});
                }
            }
        }

        function setConcern(name,count){
            if(concernList.hasOwnProperty(name)){
                const ctx = concernList[name].ctx;
                ctx.clearRect(0,0,concernW,concernH);
                ctx.fillStyle = '#ffffff';
                ctx.fillText("已有", 0,concernH/2);
                ctx.fillStyle = '#FFDC1A';
                ctx.fillText(count, concernSize*2.1,concernH/2);
                ctx.fillStyle = '#ffffff';
                ctx.fillText("人关注此产品", concernSize * (0.58*count.length+2.28),concernH/2);
                concernList[name].map.needsUpdate = true;
            }else{
                const canvas = document.createElement('canvas');
                m_run.op.div.appendChild(canvas);
                canvas.width = concernW;
                canvas.height = concernH;
                const ctx = canvas.getContext('2d');
                ctx.font = concernSize+'px " bold';
                ctx.fillStyle = '#ffffff';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.fillText("已有", 0,concernH/2);
                ctx.fillStyle = '#FFDC1A';
                ctx.fillText(count, concernSize*2.1,concernH/2);
                ctx.fillStyle = '#ffffff';
                ctx.fillText("人关注此产品", concernSize * (0.58*count.length+2.28),concernH/2);
                const map = new THREE.CanvasTexture(canvas);
                const add = {};
                add.ctx = ctx;
                add.map = map;
                getChild(concernTextObject,name).material.map = map;
                getChild(concernTextObject,name).material.needsUpdate = true;
                concernList[name] = add;
            }
        }

        function loadScrits(callback){
            console.log("&&&&&&&& 加载特效文件")
            sirList.push(m_run.projectPath+"/scripts/sphereFlash.js?v="+version);
            sirList.push(m_run.projectPath+"/scripts/sphereSky.js?v="+version);
            sirList.push(m_run.projectPath+"/scripts/starFlash.js?v="+version);
            // sirList.push(m_run.projectPath+"/scripts/Water.js?v="+version);
            sirList.push(m_run.projectPath+"/scripts/grassFlash.js?v="+version);
            sirList.push(m_run.projectPath+"/scripts/logoFlash.js?v="+version);
            sirList.push(m_run.projectPath+"/scripts/lineFlash.js?v="+version);
            sirList.push(m_run.projectPath+"/scripts/butterfly.js?v="+version);
            // sirList.push(m_run.projectPath+"/scripts/cubemap.js?v="+version);
            sirList.push(m_run.projectPath+"/scripts/sceneEffect.js?v="+version);
            sirList.push(m_run.projectPath+"/scripts/Reflector.js?v="+version);
            sirList.push(m_run.projectPath+"/scripts/person.js?v="+version);
            sirList.push("3d-metaverse-main-square/project/src/utils/boxPoint.js?v="+version);
            loopScrit(callback);
        }

        function loopScrit(callback){
            if(sirList.length==0){
                if(callback) callback();
                return;
            }
            createScript(sirList.pop(),()=>{
                loopScrit(callback);
            });
        }
    }
}

window["cfkj"] = CustomRun_caifu;
