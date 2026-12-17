class Butterfly{
    constructor(sce,obj){
        const scope = this;
        this.butterflyMain;
        this.butterflys = [];
        let flysParent;
        const version = 1;
        const wing1 = new THREE.Vector2(-0.523,0.349);
        const wing2 = new THREE.Vector2(-2.617,-3.49);
        m_run.loaderManager.loadObject("scene/butterfly.json",version,false,(temp)=>{
            this.butterflyMain = temp.content;
            this.butterflyMain.scale.set(0.35,0.35,0.35);
            //console.log(this.butterflyMain);
            flysParent = new THREE.Group();
            sce.scene.add(flysParent);
            initButterflys();
        });

        this.update = function(event){
            for (let i = 0; i < scope.butterflys.length; i++) {
                const fly = scope.butterflys[i];
                wingFly(fly,event.delta/200);
                if(fly.count>fly.distance){
                    ResetPoint(fly);
                    continue;
                }
                fly.count+=event.delta/1500;
                fly.butterfly.position.lerpVectors(fly.fromPoint,fly.toPoint,fly.count/fly.distance);
            }
        }

        function wingFly(fly,speed){
            const temp = fly.wing * speed;
            if(fly.butterfly.children[0].rotation.y+temp<wing1.x){
                fly.wing = 1;
            }else if(fly.butterfly.children[0].rotation.y+temp>wing1.y){
                fly.wing = -1;
            }
            fly.butterfly.children[0].rotateY(temp);
            fly.butterfly.children[1].rotateY(-temp);
        }

        function ResetPoint(fly){
            const look = new THREE.Vector3();
            look.y = fly.fromPoint.y;
            fly.fromPoint.copy(fly.toPoint);
            fly.toPoint = getPosition(fly.box);
            fly.distance = fly.toPoint.distanceTo(fly.fromPoint);
            fly.count = 0;
            look.x = fly.toPoint.x;
            look.z = fly.toPoint.z;
            fly.butterfly.lookAt(fly.toPoint);
        }

        function initButterflys(){
            for (let i = 0; i < obj.children.length; i++) {
                const fly = scope.butterflyMain.clone();
                const box = obj.children[i];
                const data = {};
                data.butterfly = fly;
                data.box = box;
                data.distance = -1;
                data.count = 0;
                data.wing = 1;
                data.fromPoint = getPosition(box);
                data.toPoint = data.fromPoint.clone();
                fly.position.copy(data.fromPoint);
                flysParent.add(fly);
                scope.butterflys.push(data);
            }
        }

        function getPosition(box){
            const x = box.scale.x * (Math.random() - 0.5) + box.position.x;
            const y = box.scale.y * (Math.random() - 0.5) + box.position.y;
            const z = box.scale.z * (Math.random() - 0.5) + box.position.z;
            return new THREE.Vector3(x,y,z);
        }
    }
}