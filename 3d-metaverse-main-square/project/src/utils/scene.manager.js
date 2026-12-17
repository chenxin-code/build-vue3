class SceneManager{
    constructor(){
        const scope = this;
        const saveScene = new THREE.Scene();//存储失活物体的地方
        const activeList = {};//方便查询失活的物体

        //设置物体是否失活，该方法会将物体存储到另一个场景里面，节省渲染性能
        this.setActive = function(obj,active){
            if(obj){
                if(active){
                    if(activeList[obj.id]===undefined){
                        return;
                    }
                    if(obj.userData.parent){
                        obj.userData.parent.add(obj);
                        obj.userData.parent = false;
                    }
                }else{
                    if(!obj.userData.parent){
                        obj.userData.parent = obj.parent;
                        saveScene.add(obj);
                        activeList[obj.id] = obj;
                    }
                }
            }
        }
    }
}