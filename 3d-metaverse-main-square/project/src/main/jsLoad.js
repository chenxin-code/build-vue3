//缓存加载类
class CacheLoader{
    constructor(){
        const scope = this;
        let isInit = false;
        let task = [];//任务列表
        let currentTask = false;//当前执行的任务
        let bufferloader;//二进制加载器
        let textloader;//文本加载器
        this.resPath = "res/modle/";//资源路径
        //初始化，callback内的方法是初始化成功后执行
        this.init = function(callback){
            if(isInit){
                if(callback) callback();
                return;
            }
            console.log("初始化流程（jsLoad.js）：10、加载器初始化");
            intThreejsCache(function(){
                bufferloader = new THREE.FileLoader();
                bufferloader.setResponseType('arraybuffer');
                textloader = new THREE.FileLoader();
                isInit = true;
                if(callback) callback();
            });
        }

        //加载物体，返回的content是物体类型，name需要包含后缀
        this.loadObject = function(name,version,onbegin,onend){
            let exc = {};
            exc.name = name;
            exc.version = version;
            exc.finish = false;
            exc.onbegin = onbegin;
            exc.onend = function(data){
                if(data){
                    data.loader = new THREE.ObjectLoader();
                    data.loader.parse(JSON.parse(data.content),function(obj){
                        data.content = obj;
                        data.finish = true;
                        if(onend) onend(data);
                        nextTast();
                    });
                }else{
                    if(onend) onend(false);
                    nextTast();
                }
            };
            addTask(exc);
            return exc;
        }

        //加载天空盒，图片顺序为左右上下前后，后面必须是包含1~6
        this.loadSky = function(path,callback){
            let exc = {};
            exc.onload = ()=>{
                let cube = new THREE.CubeTextureLoader();
                let urls = [];
                for (let i = 0; i < 6; i++) {
                    let url = scope.resPath + path+(i+1)+".jpg";
                    urls[i] = url;
                }
                cube.load(urls,(map)=>{
                    map.encoding=THREE.sRGBEncoding;
                    if(callback) callback(map);
                    nextTast();
                });
            };
            addTask(exc);
        }

        function addTask(exc){
            if(currentTask){
                task.push(exc);
            }else{
                currentTask = exc;
                loadTask(exc);
            }
        }

        function nextTast(){
            if(task.length==0) {
                currentTask = false;
                return;
            }
            let exc = task.shift();
            currentTask = exc;
            loadTask(exc);
        }

        function loadTask(exc){
            if(exc.onload){
                exc.onload();
                return;
            }
            let name = exc.name;
            let version = exc.version;
            let onend = exc.onend;
            let split = name.split('.');
            if(exc.onbegin) exc.onbegin();
            if(split.length<2){
                if(onend) onend(false);
                return;
            }
            let cache = getCache(name+version);
            if(cache){
                if(split[1]=="zip" || split[1]=="res"){
                    let zip = unzipSync(new Uint8Array(cache));
                    largeuint8ArrToString(zip[Object.keys(zip)[0]],function(text){
                        if(onend) {
                            exc.content = text;
                            onend(exc);
                        }
                    });
                }else{
                    if(onend) {
                        exc.content = cache;
                        onend(exc);
                    }
                }
            }else{
                if(split[1]=="zip" || split[1]=="res"){
                    bufferloader.load(scope.resPath+name+"?v="+version,function(data){
                        save(name,version,data);
                        let zip = unzipSync(new Uint8Array(data));
                        largeuint8ArrToString(zip[Object.keys(zip)[0]],function(text){
                            if(onend) {
                                exc.content = text;
                                onend(exc);
                            }
                        });
                    });
                }else{
                    textloader.load(scope.resPath+name+"?v="+version,function(text){
                        save(name,version,text);
                        if(onend) {
                            exc.content = text;
                            onend(exc);
                        }
                    });
                }
            }
        }

        function save(name,version,data){
            let find = cachekeys.findIndex(function(x){return x.startsWith(name)});
            if(find<0){
                saveCache(name+version,data);
            }else{
                if(cachekeys[find].startsWith(name+version)){
                    saveCache(name+version,data);
                }else{
                    deleteCache(cachekeys[find],function(){
                        saveCache(name+version,data);
                    });
                }
            }
        }

        //克隆skinemesh,将内置的骨骼分离，保留动画元素
        this.skinClone = function(obj){
            if(obj){
                let result = obj.clone();
                let temp1 = getBoneAndMesh(obj);
                let temp2 = getBoneAndMesh(result);
                obj.parent.add(result);

                for (let i = 0; i < temp2.skin.length; i++) {
                    setSkinBone(temp1.bone,temp2.bone,temp2.skin[i]);
                }//重新绑定skinmesh的内容
                if(temp1.anObject){
                    getNewBone(obj,result,temp1.anObject).animations = temp1.anObject.animations;
                }//重新绑定动画
                return result;
            }
            return false;
        }

        function setSkinBone(from,to,skin){
            skin.skeleton = skin.skeleton.clone();
            for (let i = 0; i < skin.skeleton.bones.length; i++) {
                skin.skeleton.bones[i] = getNewBone(from,to,skin.skeleton.bones[i]);
            }
        }

        function getBoneAndMesh(obj){
            let result = {};
            result.bone = false;
            result.skin = [];
            result.anObject = false;
            boneMeshFor(obj,result);
            return result;
        }

        function boneMeshFor(obj,pms){
            if(obj.isBone){
                pms.bone = obj;
                return;
            }
            if(obj.isSkinnedMesh) pms.skin.push(obj);
            if(obj.animations.length>0) pms.anObject = obj;
            for (let i = 0; i < obj.children.length; i++) {
                boneMeshFor(obj.children[i],pms);
            }
        }

        //从原骨骼索引到新骨骼
        function getNewBone(from,to,obj){
            return getToinList(to,getIndexList(from,obj));
        }

        //获取直到from的索引数组
        function getIndexList(from,obj){
            let result = [];
            let parent = obj;
            while(true){
                if(parent.uuid==from.uuid){
                    break;
                }
                result.push(getParentIndex(parent));
                parent = parent.parent;
            }
            return result;
        }

        //从索引列表中获取物体
        function getToinList(to,list){
            let result = to;
            while(list.length>0){
                const temp = list.pop();
                result = result.children[temp];
            }
            return result;
        }
    }
}
