//鼠标射线控制类
class MouseRay{
    constructor(){
        const scope = this;
        this.keep = null;//射线触碰第一个物体
        this.keeps;//射线触碰的数组
        this.clickObjects = [];//射线检测的物体数组
        this.clickObject = false;//射线检测的物体
        this.mouse = new THREE.Vector2();;//鼠标的位置
        this.raycaster = new THREE.Raycaster();//鼠标从鼠标发射射线
        this.camera = camera;//相机

        this.rayCustom = new THREE.Raycaster();//自定义射线
        this.customObjects = [];//自定义的检查物体

        this.raycast = function(event){
            //event.preventDefault();
            let rect = scope.getMousePositionInCanvas(event);
            scope.mouse.x = (rect.x / renderer.domElement.clientWidth) * 2 - 1;
            scope.mouse.y = -(rect.y / renderer.domElement.clientHeight) * 2 + 1;
            scope.raycaster.setFromCamera(scope.mouse, scope.camera);
            //总结一下，这里必须装网格，mesh，装入组是没有效果的
            //所以我们将所有的盒子的网格放入对象就可以了
            // 需要被监听的对象要存储在clickObjects中。
            let intersects = scope.raycaster.intersectObjects(scope.clickObjects);
            // console.log(intersects)
            if(intersects.length > 0) {
                scope.keeps = intersects;
                scope.keep = intersects[0];
                // 在这里填写点击代码
                //console.log(intersects[0]);
            }
            else {
                scope.keeps = null;
                scope.keep = null;
            }
        }

        this.raycastOne = function(event){
            if(scope.clickObject===false){
                scope.keeps = null;
                scope.keep = null;
                return;
            }
            //event.preventDefault();
            let rect = scope.getMousePositionInCanvas(event);
            scope.mouse.x = (rect.x / renderer.domElement.clientWidth) * 2 - 1;
            scope.mouse.y = -(rect.y / renderer.domElement.clientHeight) * 2 + 1;
            scope.raycaster.setFromCamera(scope.mouse, scope.camera);
            //总结一下，这里必须装网格，mesh，装入组是没有效果的
            //所以我们将所有的盒子的网格放入对象就可以了
            // 需要被监听的对象要存储在clickObjects中。
            let intersects = scope.raycaster.intersectObject(scope.clickObject);
            // console.log(intersects)
            if(intersects.length > 0) {
                scope.keeps = intersects;
                scope.keep = intersects[0];
                // 在这里填写点击代码
                //console.log(intersects[0]);
            }
            else {
                scope.keeps = null;
                scope.keep = null;
            }
        }

        this.raycasyPoint = function(origin,direction){
            scope.raycaster.set(origin,direction);
            let intersects = scope.raycaster.intersectObjects(scope.clickObjects);
            if(intersects.length > 0) {
                scope.keeps = intersects;
                scope.keep = intersects[0];
            }
            else {
                scope.keeps = null;
                scope.keep = null;
            }
        }

        this.raycastC = function(origin,direction){
            scope.rayCustom.set(origin,direction);
            let intersects = null;
            if(scope.customObjects.length==0){
                intersects = scope.rayCustom.intersectObjects(scope.clickObjects);
            }else{
                intersects = scope.rayCustom.intersectObjects(scope.customObjects);
            }

            if(intersects.length > 0) return intersects[0];
            else return false;
        }

        this.raycastAll = function(origin,direction){
            scope.rayCustom.set(origin,direction);
            let intersects = null;
            if(scope.customObjects.length==0){
                intersects = scope.rayCustom.intersectObjects(scope.clickObjects);
            }else{
                intersects = scope.rayCustom.intersectObjects(scope.customObjects);
            }

            if(intersects.length > 0) return intersects;
            else return false;
        }

        this.getMousePositionInCanvas = function(e){
            var canvas = document.querySelector('canvas');
            var rect = canvas.getBoundingClientRect()
            return {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
            }
        }
    }
}