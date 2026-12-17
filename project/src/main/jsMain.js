var camera,scene,renderer;//全局变量，相机，场景，渲染器

let m_run;//内容逻辑运行类

let runTime = 0;//程序运行时间

let isDown = false;//是否按下操作

let dev;//开发对接组件

// const main_ip = window.$env?window.$env.VUE_APP_API_SERVER:"https://dh.match.ccb.com";
// const supplement_ip = window.$env?window.$env.VUE_APP_API_SERVER:"https://dh.match.ccb.com";
// const back_ip = window.$env?window.$env.VUE_APP_API_BACKSTAGE:'https://manager.match.ccb.com';
function main_ip() {
//   if (!window.$env) { console.log("main_ip没有env"); console.trace(); }
  return window.$env?window.$env.VUE_APP_API_SERVER:"https://dh.match.ccb.com";
}
function supplement_ip() {
//   if (!window.$env) { console.log("supplement_ip没有env"); console.trace(); }
  return window.$env?window.$env.VUE_APP_API_SERVER:"https://dh.match.ccb.com";
}
function back_ip() {
//   if (!window.$env) { console.log("back_ip没有env"); console.trace(); }
  return window.$env?window.$env.VUE_APP_API_BACKSTAGE:'https://manager.match.ccb.com'
}

// const main_ip = "https://dh.match.ccb.com";//生产的ip地址
// const main_ip = "http://128.197.180.46";//内网测试ip地址
// const main_ip = "http://128.197.180.46:80";//新版内网测试ip地址
// const main_ip = "http://10.252.193.98";//新版pl4测试ip地址

// const main_ip_path = "/dh-websocket-api"; // 原版路径
const main_ip_path = "/dh-metaBank"; // 新版路径

// const supplement_ip = "https://shuzizhanting.com";
// const supplement_ip = "http://10.252.193.98";//益民补充的PL4ip
// const supplement_ip = "https://dh.match.ccb.com";//益民补充的ip

// const back_ip = "http://128.197.180.46";//后台PL4服务器ip
// const back_ip = 'https://manager.match.ccb.com';//后台服务器ip

//app接收init,程序初始化
function init(camera,scene,renderer){
    this.camera = camera;
    this.scene = scene;
    this.renderer = renderer;
    awake();
}

function awake(){
    console.log("初始化流程（jsMain.js）：7、添加输入的监听，实例化Run对象");
    document.addEventListener( 'pointerdown', pointerdown );
    document.addEventListener( 'pointerup', pointerup );
    document.addEventListener( 'pointermove', pointermove );
    document.addEventListener( 'touchmove', touchmove);
    window.m_run = m_run = new Run();
}

//app接收start,程序开始执行
function start(){
    m_run.start();
}

//调用app.stop时执行
function stop(){
    document.removeEventListener( 'pointerdown', pointerdown );
    document.removeEventListener( 'pointerup', pointerup );
    document.removeEventListener( 'pointermove', pointermove );
    document.removeEventListener( 'touchmove', touchmove);
}

//app接收update，每帧执行
function update(event){
    runTime = event.time;//更新运行时间
    TWEEN.update();//更新Tween组件
    m_run.update(event);//更新内容
    if(dev) dev.update(event);//编辑器更新
}

//鼠标或触碰点下时
function pointerdown(event){
    isDown = true;
    m_run.pointerdown(event);
}

//鼠标或触碰点下然后抬起时
function pointerup(event){
    isDown = false;
    m_run.pointerup(event);
}

//鼠标移动时
function pointermove(event){
    if(isDown){
        downmove(event);
    }
}

//触碰移动时
function touchmove(event){
    downmove(event.changedTouches[0]);
}

//按下拖动时执行，兼容pc和触碰
function downmove(event){
    m_run.pointermove(event);
}

//开启编模式
function startEdior(callback){
    window.dev = dev = new development(callback);
}
