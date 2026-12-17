//多人网络连接控制器
importScript("3d-metaverse-main-square/project/src/main/tools/jsConnect.js?v="+scriptVersion);

class NetManager{
    constructor(){
        const scope = this;
        this.id = uniqueID();//唯一id
        this.onSend = [];//当消息发送时执行
        this.onReceive = [];//当接收到消息时执行
        this.onSuccess = [];//当首次链接成功时执行
        this.onBreak = [];//当掉线的时候执行
        this.onReSuccess = [];//当掉线重连成功时执行
        this.onUpdate = [];//每帧执行
        this.onQuit = [];//当某个角色退出时执行
        this.onClose = [];//当执行断开连接时执行
        this.connect = new NetWork();//多人网络组件
        this.onerror;//当异常时执行
        this.onuserbreak;//当用户断开时

        this.status = -1;//连接状态，-1未连接，0表示正在连接，1表示已连接
        const breakMin = 1000;//掉线时间小于这个时间不执行this.onBreak,单位毫秒
        const reConnectTime = 2000;//掉线后重新连接的时间，单位毫秒
        this.isBreak = false;//是否进入掉线状态
        let breakTime = 0;//掉线状态计时器
        let breakCount = 0;//掉线的次数，链接成功后变回0
        let breakUse = false;//校验是否掉线的依据
        let heartbeatTime = 10000;//心跳间隔，单位毫秒
        let heartbeatIndex = 0;//心跳计时
        let offline = false;//不再重连
        let lastheart = false;//上传处理心跳
        let heartUpdate = false;//是否允许更新心跳


        this.connect.onbreak = function(){
            scope.status = -1;
            breakTime = 0;
            scope.isBreak = true;
            if(this.onuserbreak) this.onuserbreak();
        }

        this.connect.heartRecive = function(){
            lastheart = false;
        };//注册心跳

        //开启多人连接
        this.start = function(){
            initConnect(true);
        }

        //关闭多人
        this.close = function(){
            scope.connect.close();
            scope.status = -1;
            heartUpdate = false;
        }

        this.update = function(event){
            breakUpdate(event);
            for (let i = 0; i < scope.onUpdate.length; i++) {
                scope.onUpdate[i](event);
            }
        }

        //消息发送
        this.sendMessage = function(content){
            if(scope.status!==1) return;
            heartbeatIndex = 0;
            scope.connect.sendmessage(content);
            for (let i = 0; i < scope.onSend.length; i++) {
                scope.onSend[i](content);
            }
        }

        //消息自定义发送
        this.sendMessageType = function(to,type,content){
            if(scope.status!==1) return;
            heartbeatIndex = 0;
            scope.connect.sendmessageType(to,type,content);
            for (let i = 0; i < scope.onSend.length; i++) {
                scope.onSend[i](content);
            }
        }

        //消息发送
        this.sendMessageID = function(id,content){
            if(scope.status!==1) return;
            heartbeatIndex = 0;
            scope.connect.sendmessageID(id,content);
        }

        //断开连接,参数确定是否重连
        this.changeOffline = function(isoff){
            offline = isoff;
            scope.status = -1;
            heartUpdate = !offline;
            for (let i = 0; i < scope.onClose.length; i++) {
                scope.onClose[i]();
            }
            breakCount = 0;
            if(!isoff) initConnect(true);
            else scope.close();
        }

        //设置多人连接的属性
        this.setConfig = function(id,name,cryId){
            console.log("多人逻辑（netManager.js）：更新id和名字", id, name);
            scope.connect.sendId = id;
            scope.connect.sendName = name;
            if(cryId) scope.connect.sendCryId = cryId;
            else scope.connect.sendCryId = false;
        }

        function initConnect(first){
            console.log("多人逻辑（netManager.js）：准备连接多人Socket");
            if(scope.status !== -1) return;//非断开状态不连接
            scope.status = 0;//正在连接
            if(first){
                scope.connect.connect(onFirstConnect,onMessage);
            }else{
                scope.close();
                scope.isBreak = false;
                scope.connect.connect(onReConnect,onMessage);
                console.log("正在重连!!!!!");
            }
        }

        function breakUpdate(event){
            if(offline) return;
            if(heartUpdate){
                if(heartbeatIndex>heartbeatTime){
                    heartbeat();
                    heartbeatIndex = 0;
                }else{
                    heartbeatIndex += event.delta;
                }
            }
            // if(scope.isBreak){
            //     if(breakCount===0){
            //         breakCount++;
            //         initConnect(false);
            //         return;
            //     }
            //     if(breakUse===false && breakTime>breakMin){
            //         breakUse = true;
            //         for (let i = 0; i < scope.onBreak.length; i++) {
            //             scope.onBreak[i]();
            //         }
            //         return;
            //     }
            //     if(breakTime>reConnectTime * breakCount){
            //         breakCount++;
            //         heartbeatIndex = 0;
            //         initConnect(false);
            //         return;
            //     }
            //     breakTime+=event.delta;
            // }else{
            //     if(heartbeatIndex>heartbeatTime){
            //         scope.connect.sendheartbeat();
            //         heartbeatIndex = 0;
            //     }else{
            //         heartbeatIndex += event.delta;
            //     }
            // }
        }

        function onFirstConnect(st){
            onConnect(st,true);
        }

        function onReConnect(st){
            onConnect(st,false);
        }

        function onConnect(st,first){
            if(st===1){
                scope.status = 1;//连接成功
                breakCount = 0;
                if(first){
                    for (let i = 0; i < scope.onSuccess.length; i++) {
                        scope.onSuccess[i]();
                    }
                }else{
                    for (let i = 0; i < scope.onReSuccess.length; i++) {
                        scope.onReSuccess[i]();
                    }
                }
                lastheart = false;
                heartUpdate = true;
            }else{
                scope.status = -1;//连接成功
                scope.isBreak = true;
                if(scope.onerror) scope.onerror(st);
            }
            breakUse = false;
        }

        function heartbeat(){
            scope.connect.sendheartbeat();
            // if(lastheart){
            //     if(breakUse == false){
            //         console.log("心跳异常，已掉线！！！");
            //         for (let i = 0; i < scope.onBreak.length; i++) {
            //             scope.onBreak[i]();
            //         }
            //         breakUse = true;
            //     }
            //     initConnect(false);
            // }else{
            //     scope.connect.sendheartbeat();
            //     lastheart = true;
            // }
          }

        function onMessage(evt){
            if(evt.fromId===scope.id) return;
            let data = false;
            try{
                data = JSON.parse(evt.data);
            }catch{
                data = false;
            }
            if(data===false){
                if(evt.data==="connect:close"){
                    console.log("多人逻辑（netManager.js）：接收到用户离线消息", evt.fromId);
                    for (let i = 0; i < scope.onQuit.length; i++) {
                        scope.onQuit[i](evt.fromId);
                    }
                }
            }else{
                for (let i = 0; i < scope.onReceive.length; i++) {
                    scope.onReceive[i](evt.fromId,data);
                }
            }
        }
    }
}
