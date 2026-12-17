class baseSpace{
    constructor(isdev,version){
        this.isdev = isdev;
        this.version = version;
        this.sirList = [];
        this.cplimit = false;//是否限制产品推荐
        this.lylimit = false;//是否限制留言
        this.clickObject;//ui点击物体
        this.uiRay = new MouseRay();//ui的点击射线

        this.ownScene;//自己的场景
        this.ownSceneName = m_run.getSceneName();//自己场景的名称
        this.main;//场景内的main物体
        this.finish = false;//脚本加载结束
        this.netLimit = true;//限制一次多人连接
        this.firstNet = true;//第一次连接
        this.playerCount = -1;//更新人数计时器
        this.multiplyStatus = -1;//多人模式是状态
        this.p6id = false;//角色自己的p6客户号
        this.headshot;//用户的头像信息

        this.offlinePlayer = new Map();//离线人员名单
        this.offlinePlayerQuit = new Map();//离线人员退出名单
        this.offlineIndex = [];//离线人员占据的位置
        this.currentPlayerCount = 1;//当前的人数，包含自己
        this.currentPlayerCountLimit = 20;//当前离线人员限制的人数
        this.otherCount = 0;//创建离线人员时的计数器
        this.playerRan = [1,2,3];//随机的索引值

        this.clickDistance = 4;//点击走过去的距离
        this.emoList = {};//表情列表

        this.sceneRay = new MouseRay();//场景的点击射线
        this.skipRay = new MouseRay();//跳转点的点击射线
        this.clickListenerRay = new MouseRay();//点击监听的点击射线
        this.boxCheck;//盒子检测
        this.skipPoint;//跳转的父物体
        this.clickPoint;
        this.clickListeners; // 点击监听列表
        this.recommendPlayer = false;//推荐的角色

        this.timeList = [];//隐藏的时间
        this.hideList = [];//隐藏的列表
        this.hideTime = 5;//隐藏时间
        this.yhlimit = 1000*60*20;//手机银行的心跳

        this.skipCurrent = false; // 当前进入的跳转（路径为 main/skip/[name]/box 的节点，即站位上的碰撞盒子）
        this.lookbeforDistance = -1;
        this.zqList = false;//跳转赚钱的列表

        this.emoData = {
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
        this.actionCache = {};//动画的缓存
        this.hellowLimit = [];//限制打招呼
        this.productCall = false;//发送产品时的回调
    }

    sceneEnter(sce){
        console.log("&&&&&&&& 财富空间进入场景")
        if(this.isdev) return;
        // sce.controls.clearSphericalState();
        sce.controls.enabled = true;
        sce.player.net = sce.connect;
        this.getRoomAndMultiply();
        this.initControls();
        this.afterSceneEnter();
    }

    sceneExit(sce){
        console.log("&&&&&&&& 财富空间离开场景")
        if(this.isdev) return;
        this.lookbeforDistance = -1;
        sce.controls.enabled = false;
        sce.connect.close();
        sce.player.deleteAllPlayer();
        this.deleteOtherPlayer();
        this.multiplyStatus = -1;
    }

    awake(){
        this.ownScene = m_run.getSceneByName(this.ownSceneName);
        // if(!isdev) m_run.setRender(false);
        this.main = getChild(this.ownScene.scene,"main");
        this.loadScrits(()=>{
            this.loadUIObject(()=>{
                console.log("&&&&&&&& 初始化特效");
                if(m_run.isiOS){
                    //降低ios的性能
                    renderer.setPixelRatio( window.devicePixelRatio * 0.7 );
                    player.setFPS(50);
                }else{
                    renderer.setPixelRatio( window.devicePixelRatio * 0.7 );
                    // player.setFPS(50);
                }
                this.initEffect();
                this.initRayClick();
                this.startConnect();
                this.spaceInit();
            });
        });
    }

    start(){

    }

    update(event){
        if(this.finish){
            if(!this.isdev){
                this.updateHide(event);
                this.updatePlayer(event);
                this.boxCheck.update(event);
                this.updateYHlimit(event);
                this.updateSceneAnimate(event);
            }
        }
    }

    receive(obj,data){
        switch (data.m) {
            case "emo":
                this.setEmo(obj,data.name);
                break;

            case "recommend":
                this.ReceiveRecommend(obj,data);
                break;

            case "recommendCall":
                if(this.productCall) {
                    this.productCall({status:data.status,name:obj.name,id:obj.userData.cryId});
                    this.productCall = false;
                }
                break;

            case "hellow":
                this.receiveHellow(obj,data);
                break;

            default:
                break;
        }
    }

    updateHide(event){
        for (let i = 0; i < this.timeList.length; i++) {
            if(this.timeList[i]<0) {
                continue;
            }
            this.timeList[i] -= event.delta/1000;
            if(this.timeList[i]<0){
                this.hideList[i].object.visible = false;
            }else{
                this.hideList[i].action.update(event);
            }
        }
    }

    updatePlayer(event){
        if(this.playerCount<0) return;
        this.playerCount+=event.delta/1000;
        if(this.playerCount>10){
            this.playerCount = 0;
            this.updatePlayerCount();
        }
    }

    updatePlayerCount(){
        const xmlhttp = new XMLHttpRequest();
        // const str = encrypt("socket-"+Date.parse(new Date()),"szzhwebsocketzxc");
        const str = window.$encryptGcm("socket-"+Date.parse(new Date()),"szzhwebsocketzxc");
        xmlhttp.open("POST", main_ip() + main_ip_path + "/metaverse/getNumByRoomId");
        const data = {};
        data.roomId = "";
        data.token = str;
        xmlhttp.setRequestHeader("Content-Type", "application/json");
        xmlhttp.send(JSON.stringify(data));
        xmlhttp.onload = (e)=>{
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
        xmlhttp.onerror = (err)=> {
          console.error(err, xmlhttp);
        }
    }

    updateYHlimit(event){
        if(this.yhlimit<0){
            this.yhlimit = 1000 * 60 * 20;
            // 连上了才能update
            if(this.multiplyStatus === 1 && window.$update_room_info_serv){
                window.$update_room_info_serv().then(()=>{
                    console.log("update_room_info_serv调用成功！");
                }).catch(()=>{
                    console.log("update_room_info_serv调用失败！");
                });
            }
        }else{
            this.yhlimit -= event.delta;
        }
    }

    // 场景动画更新
    updateSceneAnimate(event) {
    }

    initName(obj,op,isnpc){
        obj.nameSize = 190;
        if(obj.name!==false){
            if(isnpc){
                obj.userData.online = true;
            }
            this.playerSetName(obj,obj.name,op);
        }
        obj.actionLoop = this.playerActionLoop;
    }

    playerSetName(obj,name,op){
        obj.setName(name,{getTextMap:op.getTextMapline},obj);
    }

    playerActionLoop(player,name){
        if(name!=player.walkAction && name!=player.idleAction){
            player.changeAction(player.idleAction);
        }
    }

    loadScrits(callback){
        callback();
    }

    loopScrit(callback){
        if(this.sirList.length==0){
            if(callback) callback();
            return;
        }
        createScript(this.sirList.pop(),()=>{
            this.loopScrit(callback);
        });
    }

    initEffect(){
    }

    initRayClick(){
        this.boxCheck = new BoxPoint();
        this.boxCheck.onTriggerEnter =(obj)=>{this.enterBox(obj)};
        this.boxCheck.onTriggerExit = (obj)=>{this.exitBox(obj)};
        this.boxCheck.point = this.ownScene.player.user.position;
        if(!this.main) return;
        this.clickPoint = getChild(this.main,"click");
        this.skipPoint = getChild(this.main,"skip");
        let temp = getChild(this.main,"szr");
        if(temp) {
            this.sceneRay.clickObjects.push(temp);
        }

        if(this.clickPoint){
            for (let i = 0; i < this.clickPoint.children.length; i++) {
                this.sceneRay.clickObjects.push(this.clickPoint.children[i]);
            }
        }

        if(this.skipPoint){
            for (let i = 0; i < this.skipPoint.children.length; i++) {
                const box = getChild(this.skipPoint.children[i],"box");
                this.boxCheck.analysisBox(box);
                this.skipRay.clickObjects.push(box);
            }
        }
    }

    // 子空间自己的初始化（首次进入调用）
    spaceInit() {
      this.afterSceneEnter();
    }

    // 进入后（首次初始化后，以及enterScene后调用，像播放背景音乐这种每次都要调用的可以放在这里）
    afterSceneEnter() {}

    enterBox(obj){
        this.skipCurrent = obj.parent.name;
    }

    exitBox(obj){
        this.skipCurrent = false;
        if(this.lookbeforDistance>0){
            this.ownScene.controls.lookDistance(this.lookbeforDistance);
            this.lookbeforDistance = -1;
        }
    }

    loadUIObject(callback){
        console.log("&&&&&&&& 加载头顶的ui物体")
        m_run.loaderManager.loadObject("scene/click.json",8,false,(temp)=>{
            this.clickObject = temp.content;
            this.clickObject.visible = false;
            this.uiRay.clickObjects.push(this.clickObject.children[0]);
            this.uiRay.clickObjects.push(this.clickObject.children[1]);
            this.uiRay.clickObjects.push(this.clickObject.children[2]);
            this.uiRay.clickObjects.push(this.clickObject.children[3]);
            // scene.add(this.clickObject);
            this.setTQLimit();
            this.setLYLimit();
            callback();
        });
    }

    setTQLimit(){
        const xmlhttp = new XMLHttpRequest();
        // const str = encrypt("foreign-"+Date.parse(new Date()),"szzhforeignqwert");
        xmlhttp.open("POST",back_ip()+"/prod-api/fair/foreignApi/getDictTypeStatusByTypeOfTypeDict");
        xmlhttp.setRequestHeader("Content-Type", "application/json");
        // xmlhttp.setRequestHeader("Accept-token", "Bearer "+str);
        const jsonData = {};
        jsonData.paramStr = "wealth_space_recieve_share_switch";
        xmlhttp.send(JSON.stringify(jsonData));
        xmlhttp.onload = (e)=>{
            const data = JSON.parse(xmlhttp.responseText);
            if(data.code==200){
                if(data.data.status==1){
                    this.cplimit = false;
                }else{
                    this.cplimit = true;
                }
            }
            // console.log("产品推荐限制返回："+xmlhttp.responseText);
        }

        xmlhttp.onerror = (e)=>{
            this.cplimit = false;
        }
    }

    setLYLimit(){
        const xmlhttp = new XMLHttpRequest();
        // const str = encrypt("foreign-"+Date.parse(new Date()),"szzhforeignqwert");
        xmlhttp.open("POST",back_ip()+"/prod-api/fair/foreignApi/getDictTypeStatusByTypeOfTypeDict");
        xmlhttp.setRequestHeader("Content-Type", "application/json");
        // xmlhttp.setRequestHeader("Accept-token", "Bearer "+str);
        const jsonData = {};
        jsonData.paramStr = "wealth_space_receive_message_switch";
        xmlhttp.send(JSON.stringify(jsonData));
        xmlhttp.onload = (e)=>{
            const data = JSON.parse(xmlhttp.responseText);
            if(data.code==200){
                if(data.data.status==1){
                    this.lylimit = false;
                }else{
                    this.lylimit = true;
                }
            }
        }

        xmlhttp.onerror = (e)=>{
            this.lylimit = false;
        }
    }

    startConnect(){
        if(this.netLimit){
            this.netLimit = false;
            return;
        }
        if(!this.isdev && this.ownScene.connect){
            console.log("&&&&&&&& 开始连接多人Socket");
            this.ownScene.connect.onerror = (code)=>{this.networkError(code)};
            this.ownScene.connect.onuserbreak = ()=>{this.networkBreak()};
            m_run.networkStart();
            this.firstNet = false;
            this.playerCount = 10;
        }
    }

    startMultiplayer(id,name,icon,islogin){
        if (m_run.player && m_run.op)
            this.playerSetName(m_run.player, name, m_run.op);
        if(this.multiplyStatus!==-1){
            console.log("&&&&&&&& 已经多人连接了，不再连接！");
            return;
        }
        if(m_run.connect == false){
            console.log("单人模式不进入多人！");
            return;
        }
        console.log("&&&&&&&& 开启多人", id, name);
        this.p6id = this.getP6(id);
        if(this.p6id){
            m_run.connect.setConfig(CryptoJS.MD5(this.p6id).toString(),name,id);
        }else{
            m_run.connect.setConfig(id,name);
        }
        m_run.player.userData.online = true;
        this.playerSetName(m_run.player,name,m_run.op);
        if(islogin){
            m_run.player.userData.islogin = true;
        }else{
            m_run.player.userData.islogin = false;
        }
        m_run.player.userData.cryId = id;
        this.headshot = icon;
        this.getRoomAndMultiply();
    }

    //改变多人状态
    changeMultiplayer(id,name,icon){
    }

    getRoomAndMultiply(){
        console.log("&&&&&&&& 开始分房");
        this.multiplyStatus = 0;
        const self = this;
        if(window.$get_room_allocation){
            window.$get_room_allocation().then((data)=>{
                if(data.roomId){
                    console.log("获取到新的房间id:"+data.roomId);
                    if(m_run.connect){
                        m_run.connect.connect.roomName = this.formatRoomId(data.roomId);
                        self.createOtherPlayer(data.roomates,()=>{
                            console.log("离线角色创建完成！开启多人");
                            self.startConnect();
                            m_run.player.userData.roomates = data.roomates;
                            self.multiplyStatus = 1;
                        });
                    }
                }
            }).catch((err)=>{
              if (window.$env && window.$env.VUE_APP_DEBUG_WEBSOCKET_USE_FAKE_ACCOUNT) {
                console.log("接口调用失败,使用原来的房间id:"+m_run.connect.connect.roomName,err);
                self.multiplyStatus = 1;
                self.startConnect();
              } else {
                self.multiplyStatus = -1;
                console.log("分房间接口调用失败！进入单人模式，错误参数：",err);
              }
            });
        }else{
            if (window.$env && window.$env.VUE_APP_DEBUG_WEBSOCKET_USE_FAKE_ACCOUNT) {
              console.log("接口不存在,使用原来的房间id:"+m_run.connect.connect.roomName);
              self.multiplyStatus = 1;
              self.startConnect();
            } else {
              self.multiplyStatus = -1;
              console.log("分房间接口不存在！进入单人模式");
            }
        }
    }


    testCreate(){
      let list = [];
      list.push({gender:"M",name:"lzm",cstId:1111});
      list.push({gender:"M",name:"lzm2",cstId:222});
      list.push({gender:"M",name:"lzm3",cstId:2222});
      this.createOtherPlayer(list);
    }

    createOtherPlayer(list,callback){
        console.log("&&&&&&&& 创建离线模型");
        if(list === undefined || list.length==0) {
            if(callback) callback();
            return;
        }
        this.deleteOtherPlayer();//创建前先清除掉之前的离线人员
        const listLen = Math.min(list.length,this.currentPlayerCountLimit);
        const offline = getChild(this.main,"offline");
        this.currentPlayerCount = listLen;
        this.otherCount = 0;
        this.loopOtherPlayer(list,offline,callback);
    }

    loopOtherPlayer(list,offline,callback){
        if(this.otherCount>=this.currentPlayerCount){
            if(callback) callback();
            return;
        }
        if(!m_run.isSceneName(this.ownSceneName)) return;//保护下离线人员的创建
        const point = offline.children[this.otherCount];
        const playerData = list[this.otherCount];
        const cstId = playerData.cstId;
        if(this.p6id==cstId) {
            this.otherCount++;
            this.loopOtherPlayer(list,offline,callback);
            return;
        }
        this.offlineIndex[this.otherCount] = cstId;
        if(this.offlinePlayerQuit.has(cstId)){
            const npc = this.offlinePlayerQuit.get(cstId);
            this.offlinePlayerQuit.delete(cstId);
            m_run.sceneManager.setActive(npc.user,true);
            m_run.sceneManager.setActive(npc.rotGroup,true);
            npc.user.position.copy(point.position);
            npc.user.quaternion.copy(point.quaternion);
            npc.updateUserMatrix();
            // let showName = playerData.name;
            // if(showName=="") showName = "用户"+getRandomString(6);
            // npc.setName(showName,{getTextMap:m_run.op.getTextMapline},npc);
            npc.click = getChild(npc.user,"click");
            if(npc.click) playerClick.push(npc.click);
            this.offlinePlayer.set(cstId,npc);
            this.otherCount++;
            this.loopOtherPlayer(list,offline,callback);
        }else{
            let createIndex = this.playerRan[Math.floor(Math.random() * this.playerRan.length)];
            if(playerData.gender == "M") createIndex+=4;
            else if(playerData.gender == "") createIndex = 6;
            m_run.playerSelect.createNPC(this.ownSceneName,false,createIndex,(npc)=>{
                npc.id = cstId;
                npc.user.position.copy(point.position);
                npc.user.quaternion.copy(point.quaternion);
                npc.updateUserMatrix();
                npc.click = getChild(npc.user,"click");
                if(npc.click) playerClick.push(npc.click);
                // npc.userData.online = playerData.online;
                npc.userData.online = false;
                npc.userData.cryId = this.cryP6(cstId);
                npc.nameSize = 190;
                let showName = playerData.name;
                if(showName=="") showName = "用户"+getRandomString(6);
                this.playerSetName(npc,showName,m_run.op);
                this.offlinePlayer.set(cstId,npc);
                this.otherCount++;
                this.onInSpaceNpcCreated(npc);
                this.loopOtherPlayer(list,offline,callback);
            });
        }
    }

    replayFunc(id,data,player){
        console.log("&&&&&&&& 检测到上线", id)
        let deid = this.getP6(data.userData.cryId);
        if(deid===false) deid = id;
        if(this.offlinePlayer.has(deid)){
            const add = this.offlinePlayer.get(deid);
            add.net = player.net;
            add.userData.online = true;
            player.setPlayerData(add,data,false);
            this.offlinePlayer.delete(deid);
            const find = this.offlineIndex.findIndex(p=>{return p===deid});
            if(find>=0) this.offlineIndex[find] = false;
            add.id = id;
            return add;
        }
        if(data.userData.roomates===undefined){
            this.currentPlayerCount++;
            return false;
        }
        if(this.offlinePlayer.size===0) {
            this.currentPlayerCount++;
            return false;
        }
        if(this.currentPlayerCount<this.currentPlayerCountLimit){
            this.currentPlayerCount++;
            return false;
        }
        const [fristKey] = this.offlinePlayer.keys();
        const add = this.offlinePlayer.get(fristKey);
        add.net = player.net;
        add.userData.online = true;
        player.setPlayerData(add,data,false);
        this.offlinePlayer.delete(fristKey);
        const find = this.offlineIndex.findIndex(p=>{return p===fristKey});
        if(find>=0) this.offlineIndex[find] = false;
        add.id = id;
        return add;
    }

    releasePlayer(del,player){
        console.log("&&&&&&&& 检测到下线", del && del.id)
        let skipPos = -1;
        if(this.offlineIndex.length==0){
            skipPos = 0;
        }else{
            for (let i = 0; i < this.offlineIndex.length; i++) {
                if(this.offlineIndex[i]) continue;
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
            this.currentPlayerCount--;
            quitCache.push(del);
        }else{
            del.stopMove();
            del.changeAction(del.idleAction,true);
            let temp = player.net.onReceive.indexOf(del.eventReceive);
            if(temp>=0) player.net.onReceive.splice(temp,1);
            temp = player.net.onUpdate.indexOf(del.eventUpdate);
            if(temp>=0) player.net.onUpdate.splice(temp,1);
            del.userData.online = false;
            this.playerSetName(del,del.name,m_run.op);
            const point = getChild(this.main,"offline").children[skipPos];
            del.user.position.copy(point.position);
            del.user.quaternion.copy(point.quaternion);
            del.updateUserMatrix();
            const tp = this.getP6(del.userData.cryId);
            if(tp) del.id = tp;
            if(this.recommendPlayer == del){
                this.clickObject.visible = false;
                this.recommendPlayer = false;
            }
            this.offlineIndex[skipPos] = del.id;
            this.offlinePlayer.set(del.id,del);
            this.currentPlayerCount--;
        }
    }

    getP6(cryId){
        if(window.$decryptGcm) {
          try{
            const result = window.$decryptGcm(cryId,"JXU5NkM2JXU1NkUy");
            return result;
          }catch{
            return false;
          }
        }
        else return false;
    }

    cryP6(cstId){
        if(window.$encryptGcm) return window.$encryptGcm(cstId,"JXU5NkM2JXU1NkUy");
        else return false;
    }

    // 处理空间内创建的角色（空间外创建的要用方法onPlayerShow）
    onInSpaceNpcCreated(npc) {}

    // 处理roomId，因为分房总是分到同一个房间，但是服务端需要区分各个空间，所以要加上标识
    formatRoomId(roomId) {
      return roomId;
    }

    //调整刚开始加载角色时的角色人物
    fixedPlayerID(id){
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

    networkError(code){
        console.error("connect error", code)
        // Author: 徐宇翔
        // Version: 20240426
        // Description: 关闭信用卡空间进入后多人连接莫名报错导致的提示
        // Date: 2024/04/17
        if(code !== 0 && window.$alertMessage){
            window.$alertMessage("当前访问人数过多，请稍后再试！");
        }
    }

    networkBreak(){
        console.error("用户掉线，已进入单人模式！");
        this.ownScene.player.deleteAllPlayer();
        this.deleteOtherPlayer();
        this.multiplyStatus = -1;
        // if(window.$alertMessage){
        //     window.$alertMessage("当前访问人数过多，请稍后再试！");
        // }
    }

    deleteOtherPlayer(){
        for(let i of this.offlinePlayer.keys()){
            const del = this.offlinePlayer.get(i);
            this.offlinePlayerQuit.set(i,del);
            this.offlinePlayer.delete(i);
            if(del.click){
                const temp = playerClick.indexOf(del.click);
                if(temp>=0) playerClick.splice(temp,1);
            }
            m_run.sceneManager.setActive(del.user,false);
            m_run.sceneManager.setActive(del.rotGroup,false);
        }
    }

    playerRayClick(player,keep){
        if(player.id==m_run.player.id) {
            m_run.player.stopMoveNet(1);
            return false;
        }
        keep.point.y = m_run.player.user.position.y;
        const dis = keep.point.distanceTo(m_run.player.user.position);
        if(dis<this.clickDistance+0.2){
            const point = keep.point.clone();
            point.sub(m_run.player.user.position);
            m_run.controls.lookLevel(point);
            //相互看向彼此
            m_run.player.lookPoint(player.user.position);
            player.lookPoint(m_run.player.user.position);
            this.showrecommend(player);
            player.user.add(this.clickObject);
            getChild(player.user,"expression").visible = false;
            this.recommendPlayer = player;
        }else{
            const point = keep.point.clone().sub(m_run.player.user.position);
            point.normalize();
            point.multiplyScalar(dis - this.clickDistance);
            point.add(m_run.player.user.position);
            m_run.moveToPoint(point,()=>{
                point.copy(keep.point);
                point.sub(m_run.player.user.position);
                m_run.controls.lookLevel(point);
                //相互看向彼此
                m_run.player.lookPoint(player.user.position);
                player.lookPoint(m_run.player.user.position);
                this.showrecommend(player);
                player.user.add(this.clickObject);
                getChild(player.user,"expression").visible = false;
                this.recommendPlayer = player;
            });
        }
        return false;
    }

    customClick(event){
        if(this.clickObject.visible){
            this.uiRay.raycast(event);
            if(this.uiRay.keep){
                m_run.raySort(this.uiRay.keep,()=>{
                    if(this.uiRay.keep.object.visible){
                        this.uiClick(this.uiRay.keep.object);
                    }else if(this.uiRay.keeps.length>1){
                        this.uiClick(this.uiRay.keeps[1].object);
                    }
                    this.clickCurrent = false;
                });
                return true;
            }else{
                this.clickObject.visible = false;
                this.recommendPlayer = false;
            }
        }

        // 点击到 main/click/[name] 中的触发物体（墙面广告）
        this.sceneRay.raycast(event);
        if(this.sceneRay.keep){
            m_run.raySort(this.sceneRay.keep,()=>{this.sceneClick(this.sceneRay.keep);});
            return true;
        }
        // 点击到 main/skip/[name]/box 中的站位box物体（墙面广告前的站位）
        this.skipRay.raycast(event);
        if(this.skipRay.keep){
            m_run.raySort(this.skipRay.keep,()=>{this.skipPointClick(this.skipRay.keep);});
            return true;
        }
        // 点击到监听的物体列表
        this.clickListenerRay.raycast(event);
        if(this.clickListenerRay.keep) {
            const self = this;
            const clickObj = this.clickListenerRay.keep.object;
            m_run.raySort(clickObj, () => {
              const list = self.clickListeners;
              if (!(list instanceof Array)) return;
              const listener = list.find((l) => l.obj === clickObj);
              if (!listener) return;
              const callback = listener.callback;
              if (typeof callback !== "function") return;
              callback(clickObj);
            });
            return true;
        }

        this.clickCurrent = false;
        return true;
        // if(this.effect) return this.effect.customClick(event);
        // else return true;
    }

    uiClick(uiObj){
        console.log("&&&&&&&& 点击到头顶ui")
        if(uiObj.name === "recommend"){
            if(this.recommendPlayer==false){
                return;
            }
            console.log("&&&&&&&& 推荐产品p6客户号原号", this.recommendPlayer.userData.cryId);
            if(window.$promoteProductToOther)
              window.$promoteProductToOther(this.getP6(this.recommendPlayer.userData.cryId));
        }else if(uiObj.name === "hellow"){
            if(this.recommendPlayer==false){
                return;
            }
            const sendData = {};
            sendData.m = "hellow";
            sendData.headshot = this.headshot;
            console.log("&&&&&&&& 打招呼", this.recommendPlayer.userData.cryId)
            this.sayHellow(m_run.player,this.recommendPlayer);
            m_run.player.sendCustomID(this.recommendPlayer.id,sendData);
        }else if(uiObj.name === "message"){
            if(this.recommendPlayer==false){
                return;
            }
            console.log("&&&&&&&& 留言p6客户号原号", this.recommendPlayer.userData.cryId);
            if(window.$leaveMessageToOther)
              window.$leaveMessageToOther(this.getP6(this.recommendPlayer.userData.cryId));
        }
    }

    sayHellow(from,to){
        from.lookPoint(to.user.position);
        from.changeAction("Greeting");
    }

    showrecommend(player){
        if(player.userData.online){
            if(this.cplimit == false && player.userData && player.userData.islogin == true){
                this.clickObject.children[1].visible = true;
                this.clickObject.children[1].position.y = 0.880;
                this.clickObject.children[0].position.y = 2.124;
            }else{
                this.clickObject.children[1].visible = false;
                this.clickObject.children[1].position.y = 10;
                this.clickObject.children[0].position.y = 0.7;
            }
            this.clickObject.children[0].visible = true;
            this.clickObject.children[2].visible = false;
            this.clickObject.children[2].position.y = 10;
            this.clickObject.visible = true;
        }else{
            if(this.lylimit) this.clickObject.visible = false;
            else{
                this.clickObject.children[0].visible = false;
                this.clickObject.children[1].visible = false;
                this.clickObject.children[0].position.y = 10;
                this.clickObject.children[1].position.y = 10;
                this.clickObject.children[2].position.y = 0.7;
                this.clickObject.children[2].visible = true;
                this.clickObject.visible = true;
            }
        }
    }

    sendEmo(name){
        this.setEmo(m_run.player,name);
        const sendBody = {};
        sendBody.m = "emo";
        sendBody.name = name;
        m_run.player.sendCustom(sendBody);
    }

    setEmo(player,name){
        if(this.recommendPlayer && this.recommendPlayer.id==player.id){
            return;
        }
        const show = getChild(player.user,"expression");
        if(this.emoList.hasOwnProperty(name)){
            if(this.emoList[name]===false) return;
            show.material.map = this.emoList[name];
            show.material.needsUpdate = true;
            show.visible = true;
            this.addHide(show,this.actionCache[name]);
        }else{
            this.emoList[name] = false;
            const loader = new THREE.TextureLoader();
            loader.load(m_run.projectPath + '/texture/'+name+".png",tex=>{
                tex.encoding = THREE.sRGBEncoding;
                show.material.map = tex;
                show.material.needsUpdate = true;
                this.emoList[name] = tex;
                show.visible = true;
                const data = this.emoData[name];
                const action = new MapAnimation(tex,data.row,data.line);
                action.init();
                action.play();
                action.setSpeed(data.speed);
                action.allCount = data.count;
                this.actionCache[name] = action;
                this.addHide(show,action);
            });
        }
    }

    addHide(obj,action){
        let index = -1;
        let sameindex = -1;
        for (let i = 0; i < this.timeList.length; i++) {
            if(this.timeList[i]<0){
                index = i;
            }else{
                if(obj.id===this.hideList[i].object.id){
                    sameindex = i;
                    break;
                }
            }
        }
        if(sameindex>=0) index = sameindex;
        if(index<0) {
            this.timeList.push(this.hideTime);
            const add = {};
            add.object = obj;
            add.action = action;
            this.hideList.push(add);
        }else{
            this.timeList[index] = this.hideTime;
            this.hideList[index].object = obj;
            this.hideList[index].action = action;
        }
    }

    receiveHellow(obj,data){
        console.log("&&&&&&&& 收到别人给我打招呼", obj.id)
        this.sayHellow(obj,m_run.player);
        if(window.$getExpression) window.$getExpression(obj.name+"向您打招呼",data.headshot);
        if(this.hellowLimit.includes(obj.id)){
            return;
        }
        this.hellowLimit.push(obj.id);
        const dir = obj.user.position.clone();
        dir.sub(m_run.player.user.position);
        m_run.controls.lookLevel(dir);
    }

    recommendProduct(product,argument,callback){
        if(this.productCall!=false || this.recommendPlayer==false){
            callback({status:-1});
            return;
        }
        const sendData = {};
        sendData.m = "recommend";
        sendData.product = product;
        sendData.argument = argument;
        sendData.headshot = this.headshot;
        this.productCall = callback;
        m_run.player.sendCustomID(this.recommendPlayer.id,sendData);
    }

    ReceiveRecommend(obj,data){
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

    //初始化控制器时执行
    initControls(){
    }

    //点击场景内物体触发
    sceneClick(keep){
    }

    //点击跳跃点位触发
    skipPointClick(keep){
    }

    //加载时会执行
    onprogress(pro){
    }

    //触发限流时执行
    requestLimit(){
    }

    // 读取天空盒子
    loadSkyBox(path) {
      return new Promise((resolve, reject) => {
        const urls = [
          path + "r.jpg", path + "l.jpg",
          path + "u.jpg", path + "d.jpg",
          path + "f.jpg", path + "b.jpg"
        ];
        new THREE.CubeTextureLoader().load(urls, (map) => {
            map.encoding = THREE.sRGBEncoding;
            resolve(map);
        }, undefined, (err) => {
            console.error(err);
            reject(err);
        });
      })
    }

    // 读取贴图
    loadTexture(path) {
      return new Promise((resolve, reject) => {
        new THREE.TextureLoader().load(path, (map) => {
          map.encoding = THREE.sRGBEncoding;
          resolve(map);
        }, undefined, (err) => {
          console.error(err);
          reject(err);
        })
      });
    }

    // 读取场景
    loadScene(path, ver = 1) {
      return new Promise((resolve, reject) => {
        m_run.loaderManager.loadObject(path, ver, false, (obj) => {
          if (obj.finish)
            resolve(obj.content);
          else
            reject(obj);
        }, undefined, (err) => {
          console.error(err);
          reject(err);
        })
      });
    }

    /* #region 物体点击监听器 */
    // 给物体添加点击事件
    addClickListener(obj, callback) {
      let listenerList = this.clickListeners;
      if (!(listenerList instanceof Array)) {
        this.clickListeners = [];
        listenerList = this.clickListeners;
      }
      for(let i=0; i<listenerList.length; i++) {
        let clicker = listenerList[i];
        if (clicker.obj === obj) {
          listenerList.splice(i, 1);
          break;
        }
      }
      listenerList.push({ obj, callback });

      let castObjList = this.clickListenerRay.clickObjects;
      if (!(castObjList instanceof Array)) {
        this.clickListenerRay.clickObjects = [];
        castObjList = this.clickListenerRay.clickObjects;
      }
      for(let i=0; i<castObjList.length; i++) {
        let castObj = castObjList[i];
        if (castObj === obj) {
          castObjList.splice(i, 1);
          break;
        }
      }
      castObjList.push(obj);
    }

    // 给物体移除点击事件
    removeClickListener(obj) {
      let listenerList = this.clickListeners;
      if (listenerList instanceof Array) {
        for(let i=listenerList.length-1; i>=0; i--) {
          let clicker = listenerList[i];
          if (clicker.obj === obj) {
            listenerList.splice(i, 1);
            break;
          } else if (obj === "all") {
            listenerList.splice(i, 1);
          }
        }
      }
      let castObjList = this.clickListenerRay.clickObjects;
      if (castObjList instanceof Array) {
        for(let i=castObjList.length-1; i>=0; i--) {
          let castObj = castObjList[i];
          if (castObj === obj) {
            castObjList.splice(i, 1);
            break;
          } else if (obj === "all") {
            castObjList.splice(i, 1);
          }
        }
      }
    }
    /* #endregion */

}
