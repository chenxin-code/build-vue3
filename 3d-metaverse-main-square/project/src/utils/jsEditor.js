class Editor{
    constructor(enable){
        const scope = this;
        let stats;//性能
        this.gui = false;//gui组件
        this.enable = enable;
        this.init = function(){
            if(!scope.enable) return;
            // debug();
            showStats();
        }

        function showStats(){
            stats = new Stats();
            player.dom.appendChild( stats.domElement );
        }

        // function debug(){
        //     var script = document.createElement('script');
        //     script.src="3d-metaverse-main-square/project/plugins/utils/eruda.js";
        //     document.body.appendChild(script);
        //     script.onload = function () { 
        //         eruda.init()
        //     } 
        // }

        this.update = function(event){
            if(!scope.enable) return;
            stats.update();
        }

        this.addGUI = function(obj,pro){
            if(!scope.enable) return;
            if(scope.gui===false){
                scope.gui = new GUI();
            }
            scope.gui.add(obj, pro);
        }
    }
}