class NetWork{
    constructor(){
        const scope = this;
        //const net_url = "wss://dh.match.ccb.com/dh-websocket-api/webSocket/partyBuilding?data=";
        //const net_url = "ws://cshjlb.ccbft.com:8274/web-socket/webSocket/partyBuilding?data=";
        //const net_url = "ws://cshjlb.ccbft.com:8274/web-socket/webSocket/h5RoomJq?data="
        // const net_url = "wss://dh.match.ccb.com/dh-websocket-api/webSocket/h5RoomJq?data="
        // const net_url = "wss://www.shuziyinhangzhanting.com/dh-websocket-api";

        let isNewWss = true;
        // let isNewWss = false;

        // const net_url = 'wss://shuzizhanting.com/ws-metaBank';//新版多人外网
        // const net_url = "ws://128.197.180.46/dh-websocket-api"; // 测试多人内网
        // const net_url = "ws://128.197.180.46:80/ws-metaBank"; // 新版测试多人内网
        // const net_url = "ws://10.252.193.98/ws-metaBank"; // 新版测试多人pl4内网

        // const net_url = "wss://dh.match.ccb.com/dh-websocket-api"; // 生产
        // const net_url = "wss://dh.match.ccb.com/ws-metaBank"; // 新版生产

        //新版vue动态配置环境
        const net_url = window.$env?window.$env.VUE_APP_API_SOCKET:"wss://dh.match.ccb.com/ws-metaBank";

        // const net_url = "ws://43.139.29.20/dh-websocket-api";
        const priKey = "szzhwebsocketzxc";//加密秘钥
        const sendBody = {};//发送的结构体
        this.webSocket = null;
        this.roomName = 3;//房间id
        this.admin = 0;//是否是管理员，0是管理员，广播所有学员，1是学生，广播单个房间
        this.isConnect = false;//是否连接
        this.breakConnect = false;//链接成功后关闭连接会变为true
        this.onchange;//连接时调用
        this.onsend;//发送消息时调用
        this.token;//发送请求时的token
        this.onbreak;//当链接断开时执行
        this.timeout;//超时
        this.timeoutWait = 10000;//连接超时的时间，单位毫秒
        this.sendId;//多人互动的id
        this.sendName;//多人互动的name
        this.sendCryId = false;//多人互动的加密Id
        this.heartRecive = false;//接受心跳时执行
        // let isNewWss = net_url.endsWith("ws-metaBank");

        this.connect = function(callback,onsend){
            if(scope.webSocket != null) {
                return;
            }
            scope.onchange = callback;
            scope.onsend = onsend;
            // let add = scope.roomName+","+id+","+scope.admin;
            // add = net_url + add;
            let add = {};
            add.userId = scope.sendId;
            add.username = scope.sendName;
            add.roomId = "meta_" + scope.roomName;
            if(scope.sendCryId) add.userNo = scope.sendCryId;
            if(isNewWss) add = net_url + "?data=" + base64_encode(JSON.stringify(add));
            else add = net_url + "/webSocket/metaverse?data=" + base64_encode(JSON.stringify(add));
            // add = net_url + "?data=" + base64_encode(JSON.stringify(add));
            add = add + "&token=" + scope.getNewToken();
            console.log("多人逻辑（jsConnect.js）：开始连接多人Socket", add);


            if ("WebSocket" in window) {
                scope.tryconnect(add);
            }
            else {
                // 浏览器不支持 WebSocket
                console.log("您的浏览器不支持 WebSocket!");
                scope.onchange(-1);//返回-1告知无法正常连接
            }
        }

        this.getToken = function(){
            if(scope.token) return scope.token
            let word = "socket-" + Date.parse(new Date());
            // scope.token = encrypt(word,priKey);
            scope.token = window.$encryptGcm(word,priKey);
            scope.token = encodeURIComponent(scope.token);
            return scope.token;
        }

        this.getNewToken = function(){
            //if(scope.token) return scope.token
            let word = "socket-" + Date.parse(new Date());
            // scope.token = encrypt(word,priKey);
            scope.token = window.$encryptGcm(word,priKey);
            scope.token = encodeURIComponent(scope.token);
            return scope.token;
        }

        this.tryconnect = function(url){
            console.log("连接的socket", url);
            scope.webSocket = new WebSocket(url);
            scope.breakConnect = false;
            // scope.timeout = setTimeout(() => {
            //     console.log("连接超时！");
            //     scope.onchange(2);//返回2表示超时
            // }, scope.timeoutWait);

            scope.webSocket.onopen = function () {
                console.log("多人连接成功！");
                // clearTimeout(scope.timeout);
                scope.isConnect = true;
                scope.onchange(1);//返回1表示已经正常连接
            };

            scope.webSocket.onerror = function(evt){
                console.error("连接多人错误：", evt, scope.webSocket);
                // clearTimeout(scope.timeout);
                if (scope.webSocket)
                  scope.webSocket.close();
                scope.webSocket = null;
                scope.onchange(0);//返回0表示可以继续连接
            }

            scope.webSocket.onmessage = function (evt) {
                //var received_msg = evt.data;
                let json;
                try{
                    if(evt.data=='connect:success') return;//接收到链接成功的信息
                    if(evt.data=='heartCheck'){
                        scope.heartRecive();//接收心跳时执行
                        return;
                    }
                    json = JSON.parse(evt.data);
                }catch{
                    console.log('返回结果不是json字符串！',evt);
                }
                scope.onsend(json);
            };

            scope.webSocket.onclose = function () {
                // 关闭 websocket，清空信息板
                console.log("连接已关闭...");
                // clearTimeout(scope.timeout);
                scope.breakConnect = true;//断开链接
                scope.isConnect = false;
                scope.webSocket = null;
                if(scope.onbreak) scope.onbreak();
            };
        }

        //发送消息
        this.sendmessage = function(content){
            if(scope.webSocket==null) return;
            if(!scope.isConnect) return;
            sendBody.to = "R";
            if(isNewWss) sendBody.msgType = 0;
            sendBody.data = content;
            scope.webSocket.send(JSON.stringify(sendBody));
        }

        //发送消息,可自定义
        this.sendmessageType = function(to,type,content){
            if(scope.webSocket==null) return;
            if(!scope.isConnect) return;
            sendBody.to = to;
            if(isNewWss) sendBody.msgType = type;
            sendBody.data = content;
            scope.webSocket.send(JSON.stringify(sendBody));
        }

        //发送某个人的消息
        this.sendmessageID = function(id,content){
            if(scope.webSocket==null) return;
            if(!scope.isConnect) return;
            sendBody.to = id;
            if(isNewWss) sendBody.msgType = 0;
            sendBody.data = content;
            scope.webSocket.send(JSON.stringify(sendBody));
        }

        //发送心跳
        this.sendheartbeat = function(){
            if(scope.webSocket==null) return;
            if(!scope.isConnect) return;
            scope.webSocket.send("heartCheck");
        }

        //关闭连接
        this.close = function(){
            console.log("多人逻辑（jsConnect.js）：主动关闭多人Socket", scope.sendId);
            if(scope.webSocket==null) return;
            if(!scope.isConnect) return;
            scope.webSocket.close();
            scope.webSocket = null;
        }
    }
}
