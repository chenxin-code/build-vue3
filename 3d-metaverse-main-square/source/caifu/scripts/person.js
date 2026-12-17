class CustomRun_person{
    constructor(isdev,version){
        const scope = this;
        const loader = new THREE.TextureLoader();
        const matr = new THREE.Matrix4();
        // const starflash = m_run.custom_Run.starflash;
        //matr.fromArray([-0.999982652650232, 2.710505431213761e-20, -0.005890195124542517, 0, -0.0004179892396311881, 0.9974789184172319, 0.07096233312951804, 0, 0.005875345462095121, 0.07096356415928629, -0.9974616148015479, 0, 0.013742432897557262, 0.1659837748983589, -2.333062693544378, 1]);
        let sky;//天空
        this.rotObject = false;//选择的物体
        let loadIndex = 0;//加载的索引
        this.clickRay = new MouseRay();//ui的点击射线
        const sirList = [];
        let ownScene;//自己的场景组件
        // this.showName;//一开始展示的UI
        const pointData = {
            main:[-0.9999713699381476, 0, 0.007566987777513918, 0, 0.0005708333351102486, 0.9971505552050132, 0.07543516771796543, 0, -0.007545426063577551, 0.07543732749331758, -0.9971220067229414, 0, -0.02947663694771769, 0.2947002191911081, -3.89531394742952, 1],
            revenue:[-0.907411590646765, 8.673617379884035e-19, 0.42024303106643973, 0, 0.00911021140338222, 0.9997650051704102, 0.0196712635535993, 0, -0.42014427612696803, 0.02167843540501666, -0.9071983536146532, 0, -0.9827174519723838, 0.05070585990210624, -2.1219369277526825, 1],
            card:[-0.29384643820013023, 0, 0.9558526407125196, 0, 0.029293955795113003, 0.9995302823671381, 0.009005493320361005, 0, -0.9554036598727593, 0.030646937140097728, -0.29370841334675385, 0, -2.2346891379558613, 0.07168318524934746, -0.6869839719051644, 1],
            liability:[-0.8984961793902264, 1.734723475976807e-18, -0.4389813385796324, 0, -0.01935671061743157, 0.9990273697727824, 0.039618837993427726, 0, 0.4385543720605453, 0.04409460930631385, -0.8976222748471119, 0, 1.025778665927718, 0.10313729012964912, -2.099538479740789, 1],
            detail:[-0.32529720876824086, 2.7755575615628914e-17, -0.945611826262548, 0, -0.07556343512213284, 0.9968021271191928, 0.025994360315186166, 0, 0.9425878798475724, 0.0799095707387576, -0.3242569496461187, 0, 2.2047130289466823, 0.18690848432395243, -0.7584369970409329, 1]
        }

        this.sceneEnter = function(sce){
            if(scope.pms){
                matr.fromArray(pointData[scope.pms]);
            }else{
                matr.fromArray(pointData.main);
            }
            camera.position.setFromMatrixPosition(matr);
            camera.quaternion.setFromRotationMatrix(matr);
            sce.controls.enabled = true;
            if(window.$set_personal_space_progress){
                window.$set_personal_space_progress(100);
            }
            getChild(m_run.player.user,"name").visible = false;
        }

        this.sceneExit = function(sce){
            sce.controls.enabled = false;
            getChild(m_run.player.user,"name").visible = true;
        }

        this.awake = function(){}

        this.start = function(){
            initControls();
            if(scope.pms){
                matr.fromArray(pointData[scope.pms]);
            }else{
                matr.fromArray(pointData.main);
            }
            camera.position.setFromMatrixPosition(matr);
            camera.quaternion.setFromRotationMatrix(matr);
            getChild(m_run.player.user,"name").visible = false;
            ownScene = m_run.getSceneByName("person");
            loadScrits(()=>{
              loadSource();
            });
        }

        this.update = function(event){
        }

        this.customClick = function(event){
            scope.clickRay.raycast(event);
            if(scope.clickRay.keep){
                switch (scope.clickRay.keep.object.name) {
                    case "liability":
                        if(window.$show_liability){
                            window.$show_liability();
                        }else{
                            alert("跳转界面，id：liability");
                        }
                        break;

                    case "revenue":
                        if(window.$show_revenue){
                            window.$show_revenue();
                        }else{
                            alert("跳转界面，id：revenue");
                        }
                        break;

                    case "pack":
                        if(window.$show_card_pack){
                            window.$show_card_pack();
                        }else{
                            alert("跳转界面，id：pack");
                        }
                        break;

                    case "detail":
                        if(window.$show_card_detail){
                            window.$show_card_detail();
                        }else{
                            alert("跳转界面，id：detail");
                        }
                        break;

                    default:
                        break;
                }
            }
        }

        function loadSource(){
            m_run.loaderManager.loadObject("scene/rot.json",5,false,(temp)=>{
                scope.rotObject = temp.content;
                scene.add(scope.rotObject);
                loadTexture(()=>{
                    loader.load(m_run.projectPath+"/texture/personsky.jpg",tex=>{
                        tex.encoding = THREE.sRGBEncoding;
                        tex.mapping = THREE.EquirectangularReflectionMapping;
                        sky = new SphereSky(tex);
                        sky.sky.rotation.y = 2.58;
                        if(window.$set_personal_space_progress){
                            window.$set_personal_space_progress(100);
                        }
                        // scene.background = tex;
                    });
                });
            });
        }

        function loadTexture(callback) {
            if(loadIndex>=scope.rotObject.children.length){
                callback();
                return;
            }
            loader.load(m_run.projectPath+"/texture/"+scope.rotObject.children[loadIndex].name+".png?v=3",tex=>{
                const tp = scope.rotObject.children[loadIndex];
                tex.encoding = THREE.sRGBEncoding;
                tp.material.map = tex;
                tp.material.needsUpdate = true;
                scope.clickRay.clickObjects.push(tp);
                loadIndex++;
                loadTexture(callback);
            });
        }

        function initControls(){
            m_run.controls.minDistance = 2.339;
            m_run.controls.maxDistance = 2.339;
            m_run.controls.minPolarAngle = 1.4;
            m_run.controls.maxPolarAngle = 1.93;

            // m_run.controls.minDistance = 2;
            // m_run.controls.maxDistance = 9.5;
            // m_run.controls.minPolarAngle = 0.5;
            // m_run.controls.maxPolarAngle = 2;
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

window["person"] = CustomRun_person;
