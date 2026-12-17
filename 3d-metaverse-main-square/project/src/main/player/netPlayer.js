const netCache = {};//所有除主角外其他角色的缓存
const quitCache = [];//退出的角色缓存
const playerClick = [];//角色的点击
/*是否在idle的时候转移骨骼(转移骨骼有利于渲染的优化);
注意设置为true是在改变user的坐标和角度的时候必须执行updateUserMatrix方法*/
const changeBoneOnIdle = true;

//多人角色类，徐引入player.js的内容
class NetPlayer extends BasePlayer{
    constructor(net){
        super();
        this.isloadEnd = false;//是否加载完成，异步执行时有效
        if(net) this.net = net;
        else this.net = false;//网络组件
        this.playType = -1;//角色类型，0:主角本身；1:其他玩家
        this.walkAction = "Walking";//走路动画
        this.idleAction = "Idle";//停止动画
        this.currentActionName = this.idleAction;//当前的角色动画名称
        this.playSendData = {};//角色创建的数据
        this.eventReceive;//接收的事件
        this.eventUpdate;//每帧的事件
        this.click;//角色的点击碰撞物体
        this.actionEnd;//动画结束时执行
        this.actionLoop;//动画结束时执行
        this.moveCallback;//移动结束的事件
        this.userData = {};//补充参数，会在create的时候传递给所有人
        this.hasbone = true;
        this.boneNextTack = false;//至少渲染一帧
        this.ceateScene = false;//场景人物时候的场景
    }

    setPlayType(type){
        this.playType = type;
        if(this.net===false) return;
        if(type===0){
            this.id = this.net.id;
            this.connectCount = -1;//重连计时器
            this.net.onSuccess.push(()=>{this.sendCreate()});
            this.net.onClose.push(()=>{this.playerClose()});
            this.net.onQuit.push((id)=>{this.playerQuit(id)});
            this.net.onReSuccess.push(()=>{
                this.sendCreate();
                this.connectList = [];
                this.connectCount = 0;
            });
            this.net.onUpdate.push((evt)=>{this.connectUpdate(evt)});
        }else{
            this.eventUpdate = (evt)=>{this.update(evt)};
            this.net.onUpdate.push(this.eventUpdate);
        }
        this.eventReceive = (id,data)=>{this.netReceive(id,data)};
        this.net.onReceive.push(this.eventReceive);
    }

    initAsy(name,callback){
        if(this.playSendData.userName === name){
            if (callback) callback();
            return;
        }
        this.playSendData.userName = name;
        super.initAsy(name,callback);
    }

    setPlayer(name,main,animator){
        super.setPlayer(name,main,animator);
        this.fixedPlayer();
    }

    setPlayerAsy(name,callback){
        if(this.playSendData.mainName === name){
            this.fixedPlayer();
            if (callback) callback();
            return;
        }
        this.playSendData.mainName = name;
        //写在这里不会错位
        if(this.boneMap.has(name)) m_run.sceneManager.setActive(this.boneMap.get(name),true);
        super.setPlayerAsy(name,()=>{
            if(callback) callback();
            this.isloadEnd = true;
        });
    }

    fixedPlayer(){
        if(m_run.playerFixedData){
            for (let i = 0; i < m_run.playerFixedData.length; i++) {
                const objData = m_run.playerFixedData[i];
                const obj = getChildPath(this[objData.type],objData.path);
                if(obj){
                    for (let j = 0; j < objData.attributes.length; j++) {
                        const attribute = objData.attributes[j];
                        if(Array.isArray(attribute.value)){
                            obj[attribute.key].fromArray(attribute.value);
                        }else{
                            obj[attribute.key] = attribute.value;
                        }
                    }
                }
            }
        }
    }

    setBoneStart(name){
        if(this.bone===false){
            this.bone = this.findBone(this.main);
            this.boneMap.set(name,this.bone);
        }else{
            if(this.hasbone){
                m_run.sceneManager.setActive(this.bone,false);
            }
            if(this.boneMap.has(name)) {
              this.bone = this.boneMap.get(name);
              // m_run.sceneManager.setActive(this.bone,true);
            }
            else {
              this.bone = this.findBone(this.main);
              this.boneMap.set(name,this.bone);
            }
        }
        this.hasbone = true;
        this.boneNextTack = false;
    }

    connectUpdate(event){
        if(this.connectCount<0) return;
        if(this.connectCount<5000){
            this.connectCount+=event.delta;
        }else{
            this.connectCount = -1;
            const list = Object.values(netCache);//清除不在线的人
            for (let i = 0; i < list.length; i++) {
                if(!this.connectList.includes(list[i].id)){
                    list[i].ownQuit();
                }
            }
        }
    }

    setMainScale(x,y,z){
        super.setMainScale(x,y,z);
        this.updateUserMatrix();
    }

    setPlayerOnshow(){
        if(m_run.custom_Run.onPlayerShow){
            m_run.custom_Run.onPlayerShow(this);
        }
    }

    setPlayerNet(name,callback){
        this.setPlayerAsy(name,callback);
        this.sendSetPlayer(name);
    }

    changeAction(actionName,first = false){
        if(actionName==this.currentActionName){
            return;
        }
        this.currentActionName = actionName;
        if(actionName!=this.walkAction && actionName!=this.idleAction){
            this.stopMove();
        }
        super.changeAction(actionName,first);
    }

    onActionEnd(){
        if(this.actionEnd) this.actionEnd(this,this.currentActionName);
    }

    onActionLoop(){
        if(this.actionLoop) this.actionLoop(this,this.currentActionName);
    }

    update(event){
        if(this.user == false) return;
        if(this.mixer) {
            if(this.nextAction!==false && this.stopcount<this.changeActionTime){
                this.stopcount+=event.delta;
                let add = this.stopcount/this.changeActionTime;
                if(add>1) {
                    add = 1;
                    this.nextAction.weight = 1;
                    this.currentAction.weight = 0;
                    this.currentAction.paused = true;
                    this.currentAction = this.nextAction;
                    this.nextAction = false;
                }else{
                    this.nextAction.weight = add;
                    this.currentAction.weight = 1 - add;
                }
            }
            if(changeBoneOnIdle){
                // if(this.currentActionName==this.idleAction && this.nextAction == false){
                //     if(this.hasbone){
                //         this.mixer.update(event.delta/1000);
                //         if(this.boneNextTack){
                //             m_run.sceneManager.setActive(this.bone,false);
                //             this.hasbone = false;
                //         }else{
                //             this.boneNextTack = true;
                //         }
                //     }
                // }else{
                //     if(!this.hasbone){
                //         m_run.sceneManager.setActive(this.bone,true);
                //         this.boneNextTack = false;//让失去焦点的情况也能保留一帧
                //         this.hasbone = true;
                //     }
                //     this.mixer.update(event.delta/1000);
                // }
                if(this.checkActionFinish()){
                    if(this.hasbone){
                        this.mixer.update(event.delta/1000);
                        if(this.boneNextTack){
                            m_run.sceneManager.setActive(this.bone,false);
                            this.hasbone = false;
                        }else{
                            this.boneNextTack = true;
                        }
                    }
                }else{
                    if(!this.hasbone){
                        m_run.sceneManager.setActive(this.bone,true);
                        this.boneNextTack = false;//让失去焦点的情况也能保留一帧
                        this.hasbone = true;
                    }
                    this.mixer.update(event.delta/1000);
                }
            }else{
                this.mixer.update(event.delta/1000);
            }
        }
        this.rotPoint(event);
    }

    checkActionFinish(){
        if(this.currentAction==false) return false;
        if(this.nextAction != false) return false;
        if(isNaN(this.currentAction.time)) return true;
        if(this.currentAction.loop==THREE.LoopOnce && this.currentAction.time>=this.currentAction.duration) return true;
        return false;
    }

    rotPoint(event){
        if(this.isRot){
            this.rotCount += event.delta;
            if(this.rotCount<this.rotTime){
                this.user.quaternion.copy(this.rotStart.clone().slerp(this.rotGroup.quaternion,this.rotCount/this.rotTime));
                this.updateUserMatrix();
            }else{
                this.user.quaternion.copy(this.rotGroup.quaternion);
                this.updateUserMatrix();
                this.isRot = false;
                if(this.rotEnd) this.rotEnd();
            }
        }
    }

    lookPointFirst(pos){
        if(this.user===false) return;
        if(pos){
            this.rotGroup.position.copy(this.user.position);
            this.rotGroup.lookAt(pos.x,pos.y,pos.z);
            this.user.quaternion.copy(this.rotGroup.quaternion);
            this.updateUserMatrix();
        }
    }

    updateUserMatrix(){
        if(!this.hasbone){
            m_run.sceneManager.setActive(this.bone,true);
            this.hasbone = true;
        }
        this.boneNextTack = false;
    }

    playerSkinClone(data){
        m_run.sceneManager.setActive(data.bone,true);
        // const result = this.loader.skinClone(data.object);
        return this.loader.skinClone(data.object);
    }

    playActionNet(name){
        this.changeAction(name);
        this.sendAction(name);
    }

    stopMoveAction(){
        this.stopMove();
        this.changeAction(this.idleAction);
    }

    stopMoveNet(action){
        if(action==1){
            this.stopMoveAction();
        }else{
            this.stopMove();
        }
        this.sendStopMove(action);
    }

    playerQuit(id){
        if(netCache.hasOwnProperty(id)){
            const del = netCache[id];
            delete netCache[id];
            this.releasePlayer(del);
        }
    }

    ownQuit(){
        this.playerQuit(this.id);
    }

    playerClose(){
        const list = Object.values(netCache);
        for (let i = 0; i < list.length; i++) {
            list[i].ownQuit();
        }
    }

    releasePlayer(del){
        console.log(">>>>>>>> 释放player被调用")
        if(m_run.custom_Run && m_run.custom_Run.releasePlayer){
            console.log(">>>>>>>> 子空间的释放player被调用")
            m_run.custom_Run.releasePlayer(del,this);
        }else{
            console.log(">>>>>>>> 主空间的释放player被调用")
            deletePlayer(del);
        }
    }

    deleteAllPlayer(){
        const list = Object.keys(netCache);
        for (let i = 0; i < list.length; i++) {
            const del = netCache[list[i]];
            delete netCache[list[i]];
            this.deletePlayer(del);
        }
    }

    deletePlayer(del){
        del.user.visible = false;
        del.id = undefined;
        let temp = this.net.onReceive.indexOf(del.eventReceive);
        if(temp>=0) this.net.onReceive.splice(temp,1);
        temp = this.net.onUpdate.indexOf(del.eventUpdate);
        if(temp>=0) this.net.onUpdate.splice(temp,1);
        if(del.click){
            temp = playerClick.indexOf(del.click);
            if(temp>=0) playerClick.splice(temp,1);
        }
        quitCache.push(del);
    }

    netReceive(id,data){
        if(this.playType===0){
             switch (data.func) {
                case "create":
                    console.log("多人逻辑（netPlayer.js）：收到需要创建角色消息", id, data.name);
                    this.createPlayer(id,data);
                    this.sendCreate(true);
                    break;

                case "keep":
                  console.log("多人逻辑（netPlayer.js）：收到需要保留角色消息", id, data.name);
                    this.createPlayer(id,data);
                    if(this.connectList) this.connectList.push(id);
                    break;

                default:
                    break;
             }
        }else if(this.id === id){
            switch (data.func) {
                case "movePath":
                    const path = [];
                    for (let i = 0; i < data.path.length; i++) {
                        path[i] = new THREE.Vector3();
                        path[i].fromArray(data.path[i]);
                    }
                    this.movePath(path);
                    this.updateUserMatrix();
                    break;

                case "moveFirst":
                    const point = new THREE.Vector3();
                    point.fromArray(data.point);
                    this.moveFirst(point);
                    break;

                case "setPlayer":
                    this.setPlayerAsy(data.mainName);
                    break;

                case "playAction":
                    this.changeAction(data.actionName);
                    this.actions[data.actionName].time = 0;
                    break;

                case "stopMove":
                    if(data.action==1){
                        this.stopMoveAction();
                    }else{
                        this.stopMove();
                    }
                    break;

                case "custom":
                    if(m_run.custom_Run) m_run.custom_Run.receive(this,data);
                    break;

                default:
                    break;
             }
             this.playerSyn(id,data);
        }
    }

    playerSyn(id,data){}

    createPlayer(id,data){
        if(netCache.hasOwnProperty(id)){
            console.log("角色已创建，不再创建");
            return;
        }
        console.log("多人逻辑（netPlayer.js）：创建网络用户", id);
        let add = false;
        if(m_run.custom_Run && m_run.custom_Run.replayFunc){
            add = m_run.custom_Run.replayFunc(id,data,this);
        }
        if(add === false){
            add = new NetPlayer(this.net);
            add.id = id;
            add.loader = this.loader;
            add.initAsy(data.userName,()=>{
                this.setPlayerData(add,data,true);
            });
        }
        add.actionEnd = this.actionEnd;
        add.actionLoop = this.actionLoop;
        add.setPlayType(1);
        add.ceateScene = m_run.getSceneName();
        netCache[id] = add;
        // if(netCache.hasOwnProperty(id)) {
        //     const add = netCache[id];
        //     if(m_run.isSceneName("scene")){
        //         add.user.position.fromArray(data.position);
        //         add.user.quaternion.fromArray(data.quaternion);
        //         add.updateUserMatrix();
        //         add.setPlayerAsy(data.mainName,()=>{
        //             add.setMainScale(data.mainScale[0],data.mainScale[1],data.mainScale[2]);
        //             add.setPlayerOnshow();
        //         });
        //         return;
        //     }
        // }
        // if(m_run.isSceneName("scene") && quitCache.length>0){
        //     const add = quitCache.pop();
        //     add.id = id;
        //     this.setPlayerData(add,data,true);
        //     this.net.onUpdate.push(add.eventUpdate);
        //     this.net.onReceive.push(add.eventReceive);
        //     add.user.visible = true;
        //     netCache[id] = add;
        // }else{
        //     let add = false;
        //     if(m_run.custom_Run && m_run.custom_Run.replayFunc){
        //         add = m_run.custom_Run.replayFunc(id,data,this);
        //     }
        //     if(add === false){
        //         add = new NetPlayer(this.net);
        //         add.id = id;
        //         add.loader = this.loader;
        //         add.initAsy(data.userName,()=>{
        //             this.setPlayerData(add,data,true);
        //         });
        //     }
        //     add.actionEnd = this.actionEnd;
        //     add.actionLoop = this.actionLoop;
        //     add.setPlayType(1);
        //     add.ceateScene = m_run.getSceneName();
        //     netCache[id] = add;
        // }
    }

    setPlayerData(add,data,isnpc){
        if(data.name === false) add.setName(false);
        else {
            if(m_run.projectData.scene.player.name==="auto"){
                add.setName(data.name,m_run.op);
            }else if(m_run.projectData.scene.player.name==="custom"){
                add.name = data.name;
                m_run.custom_Run.initName(add,m_run.op,isnpc);
            }else{
                add.setName(false);
            }
        }
        add.speed = data.speed;
        add.userData = data.userData;
        add.user.position.fromArray(data.position);
        add.user.quaternion.fromArray(data.quaternion);
        add.updateUserMatrix();
        if(isnpc){
            add.click = getChild(add.user,"click");
            if(add.click) playerClick.push(add.click);
        }
        add.setPlayerAsy(data.mainName,()=>{
            add.setMainScale(data.mainScale[0],data.mainScale[1],data.mainScale[2]);
            add.setPlayerOnshow();
        });
    }

    moveFirst(point) {
        if(this.user===false) return;
        super.moveFirst(point);
        this.changeAction(this.idleAction,true);
        this.updateUserMatrix();
    }

    moveFirstNet(point) {
        if(this.user===false) return;
        super.moveFirst(point);
        this.changeAction(this.idleAction,true);
        this.sendMoveFirst(point);
        this.updateUserMatrix();
    }

    movePath(path,callback){
        this.moveCallback = callback;
        this.changeAction(this.walkAction,true);
        super.movePath(path,()=>{
            this.changeAction(this.idleAction);
            if(callback) callback();
        });
    }

    movePathNet(path,callback){
        this.movePath(path,callback);
        this.sendMovePath(path);
    }

    sendCreate(iskeep = false){
        if(this.net===false) return;
        if(this.playType!==0) return;
        const temp = {};
        temp.func = iskeep?"keep":"create";
        temp.name = this.name;
        temp.userName = this.playSendData.userName;
        temp.mainName = this.playSendData.mainName;
        temp.position = this.user.position.toArray();
        temp.quaternion = this.user.quaternion.toArray();
        temp.mainScale = this.main.scale.toArray();
        temp.speed = this.speed;
        temp.userData = this.userData;
        this.sendCreatePms(temp);
        this.net.sendMessageType("R",1,JSON.stringify(temp));
    }

    sendCreatePms(pms){}

    sendMovePath(path){
        if(this.net===false) return;
        if(this.playType!==0) return;
        const temp = {};
        temp.func = "movePath";
        temp.path = [];
        for (let i = 0; i < path.length; i++) {
            temp.path.push(path[i].toArray());
        }
        this.net.sendMessage(JSON.stringify(temp));
    }

    sendMoveFirst(point){
        if(this.net===false) return;
        if(this.playType!==0) return;
        const temp = {};
        temp.func = "moveFirst";
        temp.point = point.toArray();
        this.net.sendMessage(JSON.stringify(temp));
    }

    sendSetPlayer(name){
        if(this.net===false) return;
        if(this.playType!==0) return;
        const temp = {};
        temp.func = "setPlayer";
        temp.mainName = name;
        this.net.sendMessage(JSON.stringify(temp));
    }

    sendChangePlayer(){
        if(this.net===false) return;
        if(this.playType!==0) return;
        const temp = {};
        temp.func = "setPlayer";
        temp.mainName = this.playSendData.mainName;
        this.net.sendMessage(JSON.stringify(temp));
    }

    sendAction(name){
        if(this.net===false) return;
        if(this.playType!==0) return;
        const temp = {};
        temp.func = "playAction";
        temp.actionName = name;
        this.net.sendMessage(JSON.stringify(temp));
    }

    sendStopMove(action){
        if(this.net===false) return;
        if(this.playType!==0) return;
        const temp = {};
        temp.func = "stopMove";
        temp.action = action;
        this.net.sendMessage(JSON.stringify(temp));
    }

    sendCustom(data){
        if(this.net===false) return;
        if(this.playType!==0) return;
        data.func = "custom";
        this.net.sendMessage(JSON.stringify(data));
    }

    sendCustomID(id,data){
        if(this.net===false) return;
        if(this.playType!==0) return;
        data.func = "custom";
        this.net.sendMessageID(id,JSON.stringify(data));
    }
}

class NetClothes extends NetPlayer{
    constructor(net){
        super(net);
        this.clothesParent = false;//衣服存储的父类
        this.gender = 0;//角色性别，0为女，1位男
        this.cache = {};//衣服的缓存
        this.config = false;//所有衣服的数据
        this.bone = false;//骨骼物体，衣服匹配时需要
        this.place = {};//穿戴的部位
        this.fixed = {};//固定的部件，没有部件的更换
        this.placeChange ={};//更换的部件，比place提前，用于网络交互
        this.useCache = false;//不使用setplayerAsy的缓存
    }

    setPlayer(name,main,animator){
        super.setPlayer(name,main,animator);
        this.clothesParent = getChild(this.main,'clothes');
        if(this.clothesParent===null) this.clothesParent = this.main;
        if(this.bone===false){
            for (let i = 0; i < this.main.children.length; i++) {
                if(this.main.children[i].isBone){
                    this.bone = this.main.children[i];
                    break;
                }
            }
            if(this.bone===false) console.error("骨骼bone未找着！！！");
        }
    }

    //获取衣服
    getClothes(name,callback){
        if(this.cache.hasOwnProperty(name)) {
            this.setCurrent(name,true);
            if(callback) callback(this.cache[name]);
            return;
        }
        let obj = getChild(this.clothesParent,name);
        if(obj!==null){
            this.cache[name] = obj;
            this.setCurrent(name,true);
            if(callback) callback(obj);
            return;
        }
        if(this.loader===false) {
            console.error("未添加加载器loader,请添加！");
            return;
        }
        if(!this.config.hasOwnProperty(name)){
            console.error("配置文件中不存在name的数据！");
            return;
        }
        if(this.bone===false){
            console.error("骨骼bone未找到，请绑定！");
            return;
        }
        this.setCurrent(name,true);
        if(clothesCache.hasOwnProperty(name)){
            obj = clothesCache[name].clone();
            rebindBone(this.bone,obj);
            obj.name = name;
            this.clothesParent.add(obj);
            this.cache[name] = obj;
            obj.visible = false;
            if(callback) callback(obj);
        }else{
            this.loader.loadObject(this.config[name].path,playerVersion,()=>{
                window.skeletonObject = this.bone;
            },(temp)=>{
                window.skeletonObject = false;
                obj = temp.content;
                obj.name = name;
                this.clothesParent.add(obj);
                this.cache[name] = obj;
                obj.visible = false;
                clothesCache[name] = obj;
                if(callback) callback(obj);
            });
        }
    }

    createPlayer(id,data){
        console.log("多人逻辑（netPlayer.js）：创建网络衣服", id)
        if(netCache.hasOwnProperty(id)) return;
        if(quitCache.length===0){
            const add = new NetClothes(this.net);
            add.id = id;
            add.loader = this.loader;
            add.config = this.config;
            add.setPlayType(1);
            add.speed = data.speed;
            add.initAsy(data.userName,()=>{
                add.user.position.fromArray(data.position);
                add.setPlayerAsy(data.mainName,()=>{
                    add.wearClothes(data.clothes);
                });
            });
            netCache[id] = add;
        }else{
            const add = quitCache.pop();
            add.isQuit = false;
            add.useCache = true;
            add.id = id;
            this.net.onUpdate.push(add.eventUpdate);
            this.net.onReceive.push(add.eventReceive);
            add.speed = data.speed;
            add.user.position.fromArray(data.position);
            add.user.visible = true;
            add.setPlayerAsy(data.mainName,()=>{
                add.wearClothes(data.clothes);
            });
            netCache[id] = add;
        }
        this.sendCreate();
    }

    releasePlayer(del){
        super.releasePlayer(del);
        del.isQuit = true;
        let list = Object.keys(del.fixed);
        let find;
        for (let i = 0; i < list.length; i++) {
            if(del.fixed[list[i]]!==false){
                find = getChild(del.clothesParent,list[i]);
                if(find!==null) find.visible = false;
            }
        }
        list = Object.keys(del.placeChange);
        for (let i = 0; i < list.length; i++) {
            if(del.placeChange[list[i]]!==false) {
                find = getChild(del.clothesParent,del.placeChange[list[i]]);
                if(find!==null) find.visible = false;
            }
        }
        del.place = {};
        del.fixed = {};
        del.placeChange = {};
        quitCache.push(del);
    }

    //设置当前的服饰状态
    setCurrent(name,status){
        const temp = this.config[name].place;
        if(temp===undefined) this.fixed[name] = status;
        else this.placeChange[temp] = name;
    }

    //穿戴衣服
    wearClothes(name,callback){
        let list;
        const wear = [];
        if(Array.isArray(name)) list = name;
        else list = name.split(',');
        let finish = list.length;
        for (let i = 0; i < list.length; i++) {
            this.getClothes(list[i],(obj)=>{
                wear[i] = obj;
                finish--;
                if(finish===0 && this.isQuit===false){
                    for (let j = 0; j < wear.length; j++) {
                        this.showClothes(wear[j]);
                    }
                    if(callback) callback();
                }
            });
        }
    }

    //脱去某部位的服饰
    stripPlace(place){
        if(this.place.hasOwnProperty(place)){
            this.place[place].visible = false;
            this.place[place] = false;
            this.placeChange[place] = false;
        }
    }

    //显示更换的衣服
    showClothes(clothes){
        const temp = this.config[clothes.name].place;
        if(temp===undefined) {
            if(this.fixed.hasOwnProperty(clothes.name)){
                clothes.visible = true;
            }
        }
        else{
            if(this.placeChange.hasOwnProperty(temp)){
                if(this.place.hasOwnProperty(temp)){
                    this.place[temp].visible = false;
                    this.place[temp] = clothes;
                    this.place[temp].visible = true;
                }else{
                    this.place[temp] = clothes;
                    this.place[temp].visible = true;
                }
            }
        }
    }

    SynClothes(id,data){
        for (let i = 0; i < data.hide.length; i++) {
            this.stripPlace(data.hide[i]);
        }
        this.wearClothes(data.show);
    }

    playerSyn(id,data){
        switch (data.func) {
            case "clothes":
                this.SynClothes(id,data);
                break;

            default:
                break;
        }
    }

    sendCreatePms(pms){
        const add = [];
        let list = Object.keys(this.fixed);
        for (let i = 0; i < list.length; i++) {
            if(this.fixed[list[i]]!==false) add.push(list[i]);
        }
        list = Object.keys(this.placeChange);
        for (let i = 0; i < list.length; i++) {
            if(this.placeChange[list[i]]!==false) add.push(this.placeChange[list[i]]);
        }
        pms.clothes = add;
    }

    //发送当前服装状态，同步多人
    sendClothes(){
        if(this.net===false) return;
        if(this.playType!==0) return;
        const temp = {};
        temp.func = "clothes";
        const show = [];
        const hide = [];
        const list = Object.keys(this.placeChange);
        for (let i = 0; i < list.length; i++) {
            if(this.placeChange[list[i]]!==false) show.push(this.placeChange[list[i]]);
            else hide.push(list[i]);
        }
        temp.show = show;
        temp.hide = hide;
        this.net.sendMessage(JSON.stringify(temp));
    }
}
