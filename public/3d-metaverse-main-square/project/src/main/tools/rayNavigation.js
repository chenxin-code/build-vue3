//射线寻路组件
class RayNavigation{
    constructor(){
        const scope = this;
        const blockDis = 0.2;//距离墙面障碍物的距离
        const checkDis = 0.1;//间隔的监测距离
        this.blocks = [];//阻碍物，阻碍物要求：物体的中心点是划分左右的关键因素，需在模型处把控，且障碍物必须是封闭的
        this.isMove = false;//阻碍物是否是动态的
        let fixedblocks;//动态的阻隔检测
        const ray = new THREE.Raycaster();//射线组件

        //获取躲避障碍物的最短路径
        this.getPath = function(startPoint,endPoint){
            if(this.startPoint==false) return false;
            const paths = [];
            const st = startPoint.clone();
            if(scope.isMove){
                fixedblocks = [];
                for (let i = 0; i < scope.blocks.length; i++) {
                    fixedblocks.push(scope.blocks[i]);
                }
            }else{
                fixedblocks = scope.blocks;
            }
            while(true){
                if(getPathPoint(st,endPoint,paths)) {
                    st.copy(paths[paths.length-1]);
                    continue;
                }
                else break;
            }
            return paths;
        }

        function getPathPoint(startPoint,point,paths){
            let temp = point.clone().sub(startPoint);
            ray.far = temp.length();
            temp = temp.divideScalar(ray.far);
            ray.set(startPoint,temp);
            let intersects = ray.intersectObjects(fixedblocks);
            if(intersects.length==0) {
                paths.push(point);
                return false;
            }
            else{
                let rayFirst = intersects[0];
                rayNormal(rayFirst);
                temp = temp.multiplyScalar(-1);
                ray.set(point,temp)
                intersects = ray.intersectObject(rayFirst.object);
                if(intersects.length==0){
                    rayFirst.point.add(rayFirst.face.normal.multiplyScalar(blockDis));
                    paths.push(rayFirst.point);
                    return false;
                }else{
                    //paths.push(getBlockPoint(startPoint,temp,rayFirst));
                    let nextPoint = getBlockPoint(startPoint,temp,rayFirst);
                    if(scope.isMove){
                        paths.push(nextPoint);
                        const del = fixedblocks.indexOf(rayFirst.object);
                        if(del>=0) fixedblocks.splice(del,1);
                    }else{
                        while(true){
                            temp.copy(nextPoint).sub(startPoint);
                            ray.far = temp.length();
                            temp = temp.divideScalar(ray.far);
                            ray.set(startPoint,temp);
                            intersects = ray.intersectObjects(fixedblocks);
                            if(intersects.length==0){
                                paths.push(nextPoint);
                                break;
                            }else{
                                rayFirst = intersects[0];
                                temp = temp.multiplyScalar(-1);
                                startPoint = getBlockPoint(startPoint,temp,rayFirst);
                                paths.push(startPoint);
                            }
                        }
                    }
                    return true;
                }
            }
        }

        function getBlockPoint(startPoint,dir,rayFirst){
            let intersects;
            let worldPos = new THREE.Vector3();
            rayFirst.object.getWorldPosition(worldPos);
            let pointDir = startPoint.clone().sub(worldPos);
            pointDir.y = dir.y;
            if(dir.cross(pointDir).y>0) pointDir.set(0,1,0);
            else pointDir.set(0,-1,0);
            while(true){
                dir.copy(pointDir);
                dir = dir.cross(rayFirst.face.normal).multiplyScalar(checkDis);
                rayFirst.point.add(dir);
                dir.copy(rayFirst.point);
                dir = dir.sub(startPoint).normalize();
                ray.set(startPoint,dir);
                intersects = ray.intersectObject(rayFirst.object);
                if(intersects.length==0){
                    dir.copy(rayFirst.point).sub(worldPos).normalize();
                    return rayFirst.point.add(dir.multiplyScalar(blockDis));
                }else{
                    rayFirst = intersects[0];
                    rayNormal(rayFirst);
                }
            }
        }
    }
}