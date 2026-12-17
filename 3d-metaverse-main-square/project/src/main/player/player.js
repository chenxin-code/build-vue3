const playerCache = {};//人物的缓存
let playerVersion = 1;//角色的版本号

class BasePlayer{
    constructor(){
        this.id;//用户的唯一ID
        this.room = false;//多人连接时所在的房间号
        this.name = false;//用户的名称
        this.op;//名称的元素体
        this.nameSize = 90;//名字的大小
        this.user = false;//角色的总体组件，仅包含位置，名称的一个物体，非常小
        this.main = false;//角色的人物组件，包含人物皮肤，骨骼，动画等
        this.face = false;//角色的第三层，如果多个人物共用同一骨骼，人物皮肤会在这里，main就只有骨骼
        this.startPoint = false;//用于存储接受未创建时的点位
        this.targetPoint = new THREE.Vector3();//角色移动时的目标点位
        this.tween = false;//动画组件
        this.speed = 2;//人物控制时移动的速度
        this.isMove = false;//人物是否移动
        this.path = false;//人物的移动路径
        this.pathIndex = 0;//路径移动时的索引值
        this.mixer = false;//动画控制器
        this.actions = {};//所有动画
        this.currentAction = false;//当前播放的动画
        this.nextAction = false;//切换的动画
        this.changeActionTime = 200;//动画切换的时间，单位毫秒
        this.stopcount = 0;//动画切换的计时器
        this.loader = false;//模型加载器
        this.useCache = true;//setplayerAsy是否使用缓存
        this.isQuit = false;//角色是否已经退出
        this.bone = false;//骨骼物体
        this.boneMap = new Map();//所有骨骼
        this.mainScale = false;//设置main的大小
        this.sceneName = false;//添加场景的名称

        this.rotGroup = false;//旋转的空物体
        this.rotStart = new THREE.Quaternion();//旋转开始时的四元素
        this.isRot = false;//是否旋转
        this.rotCount = 0;//旋转计时器
        this.rotTime = 300.0;//旋转时间，毫秒
        this.rotEnd = false;//旋转结束时执行
        this.nameCanvas = false;//名字的canvas

        this.useHeight = false;//是否校验高度
        this.downVec3 = new THREE.Vector3(0,-1,0);
    }

    //初始化
    init(user){
        this.user = user;
        this.user.userData.main = this;
        if(this.name!=false) this.setName(this.name,this.op);
        else this.setName(false);
        if(this.startPoint!=false) {
            this.user.position.copy(this.startPoint);
            this.targetPoint.copy(this.startPoint);
        }else{
            this.targetPoint.copy(this.user.position);
        }
        if(this.rotGroup == false){
            this.rotGroup = new THREE.Group();
            this.addPlayerParent(this.rotGroup);
        }
    }

    //异步初始化，传入加载路径
    initAsy(name,callback){
        if(this.loader===false) return;
        this.loader.loadObject(name,playerVersion,false,(data)=>{
            this.init(data.content);
            this.addPlayerParent(this.user);
            if(callback) callback();
        });
    }

    addPlayerParent(obj){
        if(this.sceneName==false){
            m_run.currentPlayerParent.add(obj);
        }else{
            const sce = m_run.getSceneByName(this.sceneName);
            if(sce==false) m_run.currentPlayerParent.add(obj);
            else{
                sce.currentPlayerParent.add(obj);
            }
        }
    }

    //设置人物，传入已经加载完成的角色
    setPlayer(name,main,animator){
        if(this.main) {
          this.main.visible = false;
          if(m_run.custom_Run && m_run.custom_Run.onPlayerMainHide){
            m_run.custom_Run.onPlayerMainHide(this.main);
          }
        }
        this.main = main;
        if(m_run.custom_Run && m_run.custom_Run.onPlayerMainShow){
          m_run.custom_Run.onPlayerMainShow(this.main);
        }
        if(!animator) animator = this.main;
        if(animator.animations.length>0){
            this.mixer = new THREE.AnimationMixer(animator);
            this.mixer.addEventListener('finished', () => {
                this.onActionEnd();
            });
            this.mixer.addEventListener('loop', () => {
                this.onActionLoop();
            });
            this.currentAction = this.mixer.clipAction(animator.animations[0]);
            this.currentAction.weight = 1;
            this.currentAction.play();
            this.actions = {};
            this.currentAction.duration = animator.animations[0].duration;
            this.actions[animator.animations[0].name] = this.currentAction;
            for (let i = 1; i < animator.animations.length; i++) {
                let temp = this.mixer.clipAction(animator.animations[i]);
                temp.weight = 0;
                temp.play();
                temp.paused = true;
                temp.duration = animator.animations[i].duration;
                this.actions[animator.animations[i].name] = temp;
            }
            this.mixer.update(0);
        }
        this.setBoneStart(name);
        if(this.mainScale) this.main.scale.copy(this.mainScale);
        if(this.isQuit) this.main.visible = false;
        else this.main.visible = true;
    }

    setMainScale(x,y,z){
        if(x===false){
            this.mainScale = false;
            return;
        }
        if(this.mainScale==false) this.mainScale = new THREE.Vector3();
        if(x.isVector3){
            this.mainScale.copy(x);
        }else{
            this.mainScale.set(x,y,z);
        }
        this.main.scale.copy(this.mainScale);
    }

    setBoneStart(name){
        if(this.bone===false){
            this.bone = this.findBone(this.main);
            this.boneMap.set(name,this.bone);
        }else{
            if(this.boneMap.has(name)) this.bone = this.boneMap.get(name);
            else {
              this.bone = this.findBone(this.main);
              this.boneMap.set(name,this.bone);
            }
        }
      }

    findBone(obj){
        if(obj.children.length==0) return false;
        for (let i = 0; i < obj.children.length; i++) {
            if(obj.children[i].isBone){
                return obj.children[i];
            }else{
                const find = this.findBone(obj.children[i]);
                if(find!==false) return find;
            }
        }
    }

    //动画结束时执行
    onActionEnd(){
    }

    //动画循环的时候
    onActionLoop(){
    }

    //异步设置人物，传入未加载前的人物路径
    setPlayerAsy(name,callback){
        if(this.loader===false) return;
        let userP = getChild(this.user,"user");
        if(userP===null) userP = this.user;
        let temp = getChild(userP,name);
        if(temp!==null) {
            this.setPlayer(name,temp);
            if(callback) callback();
            return;
        }
        if(this.useCache && playerCache.hasOwnProperty(name)){
            temp = playerCache[name];
            if(temp.isLoad){
                temp.onend.push(()=>{
                    this.setPlayer(name,this.playerSkinClone(temp));
                    this.main.name = name;
                    userP.add(this.main);
                    if(callback) callback();
                });
            }else{
                this.setPlayer(name,this.playerSkinClone(temp));
                this.main.name = name;
                userP.add(this.main);
                if(callback) callback();
            }
        }else{
            temp = {};
            temp.isLoad = true;
            temp.onend = [];
            playerCache[name] = temp;
            this.loader.loadObject(name,playerVersion,false,(data)=>{
                temp.isLoad = false;
                temp.object = data.content;
                temp.bone = this.findBone(temp.object);
                this.setPlayer(name,temp.object);
                this.main.name = name;
                userP.add(this.main);
                if(callback) callback();
                for (let i = 0; i < temp.onend.length; i++) {
                    temp.onend[i]();
                }
            });
        }
    }

    playerSkinClone(data){
        return this.loader.skinClone(data.object);
    }

    //设置人物第三层的皮肤（仅在共用骨骼时启用）
    setFace(face){
        if(this.face!==false) this.face.visible = false;
        this.face = face;
        this.face.visible = true;
    }

    //异步设置人物第三层的皮肤（仅在共用骨骼时启用）
    setFaceAsy(name,callback){
        if(this.loader===false) return;
        let temp = getChild(this.main,name);
        if(temp!==null) {
            this.setFace(temp);
            if(callback) callback();
            return;
        }
        if(this.useCache && playerCache.hasOwnProperty(name)){
            temp = playerCache[name];
            if(temp.isLoad){
                temp.onend.push(()=>{
                    this.setFace(this.playerSkinClone(temp));
                    this.main.name = name;
                    userP.add(this.main);
                    if(callback) callback();
                });
            }else{
                this.setPlayer(name,this.playerSkinClone(temp));
                this.main.name = name;
                userP.add(this.main);
                if(callback) callback();
            }
        }else{
            temp = {};
            temp.isLoad = true;
            temp.onend = [];
            playerCache[name] = temp;
            this.loader.loadObject(name,playerVersion,false,(data)=>{
                temp.isLoad = false;
                temp.object = data.content;
                temp.bone = this.findBone(temp.object);
                this.setPlayer(name,temp.object);
                this.main.name = name;
                userP.add(this.main);
                if(callback) callback();
                for (let i = 0; i < temp.onend.length; i++) {
                    temp.onend[i]();
                }
            });
        }
    }

    //还原main物体到角色身上
    mainOrigin(obj){
        let userP = getChild(this.user,"user");
        if(userP===null) userP = this.user;
        if(obj) userP.add(obj);
        else userP.add(this.main);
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
            this.mixer.update(event.delta/1000);
        }
        this.rotPoint(event);
    }

    //设置人物名称，设置后头顶会显示名称
    setName(name,op,color,degree = 1024){
        console.log(`设置角色名字，名字：${name}，有没有user：${!!this.user}，有没有op：${op}，有没有canvas：${this.nameCanvas}`)
        this.name = name;
        if(op) this.op = op;
        if(this.user === false) return;
        let temp = getChild(this.user,'name');
        if(name){
            temp.visible = true;
            if(this.nameCanvas===false){
                this.nameCanvas = this.op.getTextMap(name,this.nameSize,degree*temp.scale.x,degree*temp.scale.y,color);
                temp.material.map = new THREE.CanvasTexture(this.nameCanvas.canvas);
            }else{
                this.op.getTextMap(name,this.nameSize,degree*temp.scale.x,degree*temp.scale.y,color,this.nameCanvas);
                temp.material.map.needsUpdate = true;
            }

        }else{
            temp.visible = false;
        }
    }

    //切换当前的动画
    changeAction(actionName,first = false){
        if(this.mixer==false) return;
        if(this.currentAction && this.nextAction===false && this.currentAction.getClip().name===actionName) {
            this.currentAction.paused = false;
            return;
        }
        this.actions[actionName].time = 0;
        if(this.actions.hasOwnProperty(actionName)){
            this.releaseAction();
            if(first){
                this.currentAction.weight = 0;
                this.currentAction.paused = true;
                this.currentAction = this.actions[actionName];
                this.currentAction.weight = 1;
                this.currentAction.paused = false;
                this.mixer.update(0);
            }else{
                this.stopcount=0;
                this.nextAction = this.actions[actionName];
                this.nextAction.paused = false;
            }
        }
    }

    releaseAction(){
        if(this.nextAction===false) return;
        this.currentAction.weight = 0;
        this.currentAction.paused = true;
        this.currentAction = this.nextAction;
        this.currentAction.weight = 1;
        this.currentAction.paused = false;
        this.nextAction = false;
    }

    //设置人物的坐标，如果人物未创建，则会等到人物创建时候设置
    setPoint(point){
        if(this.user === false){
            this.startPoint = new THREE.Vector3();
            this.startPoint.copy(point);
            this.targetPoint.copy(point);
        }else{
            this.startPoint.copy(point);
            this.targetPoint.copy(point);
        }
    }

    //移动到某点
    move(point,callback){
        if(this.user===false) return;
        if(this.tween) TWEEN.remove(this.tween);
        this.targetPoint.copy(point);
        this.targetPoint.y = this.user.position.y;
        this.user.lookAt(this.targetPoint);
        this.tween = new TWEEN.Tween(this.user.position).to({x:this.targetPoint.x,z:this.targetPoint.z},this.targetPoint.distanceTo(this.user.position)/this.speed*1000);
        this.tween.easing(TWEEN.Easing.Linear.None);
        this.isMove=true;
        this.tween.start();
        this.tween.onComplete(()=>{
            this.tween = false;
            this.isMove = false;
            if(callback) callback();
        });
        if(this.useHeight){
            this.tween.onUpdate(()=>{
                m_run.floorRay.raycasyPoint(this.user.position,this.downVec3);
                if(m_run.floorRay.keep){
                    this.user.position.y = m_run.floorRay.keep.distance;
                }
            });
        }
    }

    //立刻瞬移到某点
    moveFirst(point){
        if(this.user===false) return;
        this.stopMove();
        this.targetPoint.copy(point);
        this.targetPoint.y = this.user.position.y;
        this.user.lookAt(this.targetPoint);
        this.user.position.x = this.targetPoint.x;
        this.user.position.z = this.targetPoint.z;
    }

    //停止移动
    stopMove(){
        if(this.isMove) {
            TWEEN.remove(this.tween);
            this.targetPoint.copy(this.user.position);
            this.path = false;
            this.pathIndex = 0;
            this.tween = false;
            this.isMove = false;
        }
    }

    //路径移动，传入一个路径的数组点位
    movePath(path,callback){
        this.path = path;
        this.pathIndex = 0;
        this.movePathIndex(callback);
    }

    movePathIndex(callback){
        if(this.pathIndex>=this.path.length){
            if(callback) callback();
            return;
        }
        this.move(this.path[this.pathIndex],()=>{
            this.pathIndex++;
            this.movePathIndex(callback);
        });
    }

    //看向某一点
    lookPoint(pos,callback){
        if(this.user===false) return;
        if(pos){
            this.rotGroup.position.copy(this.user.position);
            this.rotGroup.lookAt(pos.x,pos.y,pos.z);
            this.rotStart.copy(this.user.quaternion);
            this.rotCount = 0;
            this.rotEnd = callback;
            this.isRot = true;
        }
    }

    //立刻看向某一点
    lookPointFirst(pos){
        if(this.user===false) return;
        if(pos){
            this.rotGroup.position.copy(this.user.position);
            this.rotGroup.lookAt(pos.x,pos.y,pos.z);
            this.user.quaternion.copy(this.rotGroup.quaternion);
        }
    }

    rotPoint(event){
        if(this.isRot){
            this.rotCount += event.delta;
            if(this.rotCount<this.rotTime){
                this.user.quaternion.copy(this.rotStart.clone().slerp(this.rotGroup.quaternion,this.rotCount/this.rotTime));
            }else{
                this.user.quaternion.copy(this.rotGroup.quaternion);
                this.isRot = false;
                if(this.rotEnd) this.rotEnd();
            }
        }
    }
}

const clothesCache = {};//衣服的网格缓存

class ClothesPlayer extends BasePlayer{
    constructor(){
        super();
        this.clothesParent = false;//衣服存储的父类
        this.gender = 0;//角色性别，0为女，1位男
        this.cache = {};//衣服的缓存
        this.config = false;//所有衣服的数据
        this.place = {};//穿戴的部位
        this.wearIndex = 0;//穿戴的序列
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
            if(this.bone===false) console.log("骨骼bone未找着！！！");
        }
    }

    //获取衣服
    getClothes(name,callback){
        if(this.cache.hasOwnProperty(name)) {
            if(callback) callback(this.cache[name]);
            return;
        }
        let obj = getChild(this.clothesParent,name);
        if(obj!==null){
            this.cache[name] = obj;
            if(callback) callback(obj);
            return;
        }
        if(this.loader===false) {
            console.log("未添加加载器loader,请添加！");
            return;
        }
        if(!this.config.hasOwnProperty(name)){
            console.log("配置文件中不存在name的数据！");
            return;
        }
        if(this.bone===false){
            console.log("骨骼bone未找到，请绑定！");
            return;
        }
        if(clothesCache.hasOwnProperty(name)){
            obj = clothesCache[name].clone();
            rebindBone(this.bone,obj);
            obj.name = name;
            this.clothesParent.add(obj);
            this.cache[name] = obj;
            obj.visible = false;
            if(callback) callback(obj);
        }else{
            this.loader.loadObject(this.config[name].path,1,()=>{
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

    //穿戴衣服
    wearClothes(name,callback){
        this.wearIndex++;
        let index = this.wearIndex;
        let list;
        const wear = [];
        if(Array.isArray(name)) list = name;
        else list = name.split(',');
        let finish = list.length;
        for (let i = 0; i < list.length; i++) {
            this.getClothes(list[i],(obj)=>{
                wear[i] = obj;
                finish--;
                if(finish===0 && index===this.wearIndex){
                    for (let j = 0; j < wear.length; j++) {
                        this.showClothes(wear[j]);
                    }
                }
                if(callback) callback(obj);
            });
        }
    }

    //显示更换的衣服
    showClothes(clothes){
        const temp = this.config[clothes.name].place;
        if(temp===undefined) clothes.visible = true;
        else{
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
