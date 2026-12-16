//盒子与点的碰撞检测
class BoxPoint{
    constructor(){
        const scope = this;
        const up = new THREE.Vector3(0,1,0);//视角的上方向
        this.point = false;//校验的点
        this.boxs = [];//所有检测的盒子
        this.onTriggerEnter = false;//当进入检测时执行
        this.onTriggerExit = false;//当离开检测时执行
        this.enable = true;//是否可用检测
        //this.onTriggerStay = false;//检测中一直执行

        let enter = -1;//当前进入执行的box
        let pv;//update执行的临时变量

        //解析一个数组的碰撞物体数据
        this.analysisList = function(list){
            for (let i = 0; i < list.length; i++) {
                scope.analysisBox(list[i]);
            }
        };

        //将一个物体box解析成检测的数据
        this.analysisBox = function(obj){
            //必须是标准的threejs盒子组件
            if(obj.isMesh && obj.geometry.type=="BoxGeometry"){
                const box = {};
                const p1 = new THREE.Vector3();
                const p2 = new THREE.Vector3();
                const boxPos = new THREE.Vector3();
                let temp;
                box.main = obj;
                box.forward = new THREE.Vector3();
                box.left = new THREE.Vector3();
                obj.getWorldDirection(box.forward);
                obj.getWorldPosition(boxPos);
                box.left.crossVectors(up,box.forward);
                
                if(Math.abs(box.forward.x)<Math.abs(box.forward.z)){
                    box.dx = box.forward.x / box.forward.z;
                    p1.copy(boxPos);
                    p1.addScaledVector(box.forward,obj.scale.z/2);
                    p2.copy(p1);
                    p1.addScaledVector(box.left,obj.scale.x/2);
                    p2.addScaledVector(box.left,-obj.scale.x/2);
                    box.xmax = p1.x + p1.z * box.dx;
                    box.xmin = p2.x + p2.z * box.dx;
                    if(box.xmin>box.xmax){
                        temp = box.xmin;
                        box.xmin = box.xmax;
                        box.xmax = temp;
                    }
                    box.dz = box.left.z / box.left.x;
                    p1.copy(boxPos);
                    p1.addScaledVector(box.left,obj.scale.x/2);
                    p2.copy(p1);
                    p1.addScaledVector(box.forward,obj.scale.z/2);
                    p2.addScaledVector(box.forward,-obj.scale.z/2);
                    box.zmax = p1.z + p1.x * box.dz;
                    box.zmin = p2.z + p2.x * box.dz;
                    if(box.zmin>box.zmax){
                        temp = box.zmin;
                        box.zmin = box.zmax;
                        box.zmax = temp;
                    }
                }else{
                    box.dx = box.left.x / box.left.z;
                    p1.copy(boxPos);
                    p1.addScaledVector(box.left,obj.scale.x/2);
                    p2.copy(p1);
                    p1.addScaledVector(box.forward,obj.scale.z/2);
                    p2.addScaledVector(box.forward,-obj.scale.z/2);
                    box.xmax = p1.x + p1.z * box.dx;
                    box.xmin = p2.x + p2.z * box.dx;
                    if(box.xmin>box.xmax){
                        temp = box.xmin;
                        box.xmin = box.xmax;
                        box.xmax = temp;
                    }
                    box.dz = box.forward.z / box.forward.x
                    p1.copy(boxPos);
                    p1.addScaledVector(box.forward,obj.scale.z/2);
                    p2.copy(p1);
                    p1.addScaledVector(box.left,obj.scale.x/2);
                    p2.addScaledVector(box.left,-obj.scale.x/2);
                    box.zmax = p1.z + p1.x * box.dz;
                    box.zmin = p2.z + p2.x * box.dz;
                    if(box.zmin>box.zmax){
                        temp = box.zmin;
                        box.zmin = box.zmax;
                        box.zmax = temp;
                    }
                }
                this.boxs.push(box);
            }
        };

        //更新
        this.update = function(event){
            if(this.enable===false) return;
            if(this.point===false) return;
            if(enter<0){
                for (let i = 0; i < this.boxs.length; i++) {
                    if(checkBox(this.point,this.boxs[i])){
                        if(scope.onTriggerEnter) scope.onTriggerEnter(this.boxs[i].main);
                        enter = i;
                    }
                }
            }else{
                if(checkBox(this.point,this.boxs[enter])){
                    //if(scope.onTriggerStay) scope.onTriggerStay(this.boxs[enter].main);
                }else{
                    if(scope.onTriggerExit) scope.onTriggerExit(this.boxs[enter].main);
                    enter = -1;
                }
            }
        };

        //校验某点是否在盒子内
        this.checkPoint = function(point){
            for (let i = 0; i < this.boxs.length; i++) {
                if(checkBox(point,this.boxs[i])){
                    return this.boxs[i].main;
                }
            }
            return false;
        };

        function checkBox(point,box){
            pv = point.x + point.z * box.dx;
            if(pv>box.xmax || pv<box.xmin) return false;
            pv = point.z + point.x * box.dz;
            if(pv>box.zmax || pv<box.zmin) return false;
            return true;
        }
    }
}