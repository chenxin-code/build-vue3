//array转字符串常规转换方法
function Uint8ArrayToString(fileData) {
    var dataString = "";
    for (var i = 0; i < fileData.length; i++) {
        dataString += String.fromCharCode(fileData[i]);
    }
    return dataString
}

//array转字符串转换方法，针对大数字的，效率比常规快
function largeuint8ArrToString(uint8arr, callback) {
    var bb = new Blob([uint8arr]);
    var f = new FileReader();
    f.onload = function (e) {
        callback(e.target.result);
    };
    f.readAsText(bb);
}

//array转字符串独立算法
function Utf8ArrayToStr(array) {
    var out, i, len, c;
    var char2, char3;

    out = "";
    len = array.length;
    i = 0;
    while (i < len) {
        c = array[i++];
        switch (c >> 4) {
            case 0: case 1: case 2: case 3: case 4: case 5: case 6: case 7:
                // 0xxxxxxx
                out += String.fromCharCode(c);
                break;
            case 12: case 13:
                // 110x xxxx   10xx xxxx
                char2 = array[i++];
                out += String.fromCharCode(((c & 0x1F) << 6) | (char2 & 0x3F));
                break;
            case 14:
                // 1110 xxxx  10xx xxxx  10xx xxxx
                char2 = array[i++];
                char3 = array[i++];
                out += String.fromCharCode(((c & 0x0F) << 12) |
                    ((char2 & 0x3F) << 6) |
                    ((char3 & 0x3F) << 0));
                break;
        }
    }

    return out;
}

//校验是否在pc上运行
function isPc() {
    return !/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test((navigator.userAgent || navigator.vendor || window.opera)) || /1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test((navigator.userAgent || navigator.vendor || window.opera).substr(0, 4))
}

//获取唯一ID号,传入输出的字符长度
function uuid(len) {
    let chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('');
    let uuid = [], i;
    let radix = chars.length;

    if (len) {
        // Compact form
        for (i = 0; i < len; i++) uuid[i] = chars[0 | Math.random() * radix];
    } else {
        // rfc4122, version 4 form
        let r;

        // rfc4122 requires these characters
        uuid[8] = uuid[13] = uuid[18] = uuid[23] = '-';
        uuid[14] = '4';

        // Fill in random data. At i==19 set the high bits of clock sequence as
        // per rfc4122, sec. 4.1.5
        for (i = 0; i < 36; i++) {
            if (!uuid[i]) {
                r = 0 | Math.random() * 16;
                uuid[i] = chars[(i == 19) ? (r & 0x3) | 0x8 : r];
            }
        }
    }

    return uuid.join('');
}

//获取唯一的id，随机数+时间戳转36位
function uniqueID() {
    return Math.random().toString(36).substring(4) + Date.now().toString(36);
}

//获取随机长度数字
const _charStr = '0123456789';
function RandomIndex(min, max, i){
    let index = Math.floor(Math.random()*(max-min+1)+min)
    //如果第一位是0，则递归重新获取
    if(i==0&&index===0){
        index = RandomIndex(min, max, i);
    }
    //返回最终索引值
    return index;
}
function getRandomString(len){
    let min = 0, max = _charStr.length-1, _str = '';
    //判断是否指定长度，否则默认长度为15
    len = len || 15;
    //循环生成字符串
    for(let i = 0, index; i < len; i++){
        index = RandomIndex(min, max, i);
        _str += _charStr[index];
    }
    return _str;
}

//获取子物体下面的指定物体（递归）
function getChildDeep(parent, name, arr = []) {
  if (!parent) return null;
  if (name.indexOf(".") >= 0) {
    arr = name.split(".");
    name = arr.shift();
    return getChildDeep(parent, name, arr);
  }
  if (parent.name === name) {
    if (!arr || !arr.length) return parent;
    name = arr.shift();
    return getChildDeep(parent, name, arr);
  }
  let children = parent.children;
  for (let i=0; i<children.length; i++) {
    let child = children[i];
    let node = getChildDeep(child, name, arr);
    if (node) return node;
  }
  return null;
}

//获取子物体下面的指定物体
function getChild(obj, name) {
    if (!obj) return null;
    for (let index = 0; index < obj.children.length; index++) {
        if (obj.children[index].name == name) {
            return obj.children[index];
        }
    }
    return null;
}

//获取子物体下面的指定路径物体
function getChildPath(obj, path) {
    if(path=='') return obj;
    const split = path.split('/');
    let find = obj;
    for (let i = 0; i < split.length; i++) {
        find = getChild(find,split[i]);
        if(find===null) return null;
    }
    return find;
}

//遍历子物体
function walkChildren(obj, callback) {
  if (!callback) return;
  if (!obj) return;
  callback(obj);
  let children = obj.children;
  if (!children || !children.length) return;
  for (let i=0; i<children.length; i++)
    walkChildren(children[i], callback)
}

//获取物体在父物体下的索引值
function getParentIndex(obj) {
    if (!obj) return -1;
    let index = -1;
    const parent = obj.parent;
    for (let i = 0; i < parent.children.length; i++) {
        if (parent.children[i].uuid == obj.uuid) {
            index = i;
            break;
        }
    }
    return index;
}

//将浮点控制小数个数
function roundFloat(f, n) {
    return Math.round(f * Math.pow(10, n)) / Math.pow(10, n)
}

//限制角度的值在0-2PI之间
function clampAngle(v) {
    if (v < 0) return clampAngle(v + 2 * Math.PI)
    if (v > 2 * Math.PI) return clampAngle(v - 2 * Math.PI)
    return v;
}

const boneCache = {};
//重新绑定骨骼，bone新骨骼，obj需要重新绑定的物体
function rebindBone(bone,obj){
    obj.skeleton = obj.skeleton.clone();
    let bones;
    if(boneCache.hasOwnProperty(bone.id)){
        bones = boneCache[bone.id];
    }else{
        bones = {};
        bone.traverse(function(child){
            if( child.isBone ) bones[child.uuid] = child;
        });
        boneCache[bone.id] = bones;
    }
    for (let i = 0; i < obj.skeleton.bones.length; i++) {
        obj.skeleton.bones[i] = bones[obj.skeleton.bones[i].uuid];
    }
}

//获取obj向前的标准偏移角度，返回0~2PI的值
function getAngle(obj, op = 1) {
    if (obj) {
        const dir = new THREE.Vector3();
        obj.getWorldDirection(dir);//获取物体向前的向量
        dir.y = 0;//忽略垂直影响
        dir.multiplyScalar(op);
        let angle = dir.angleTo(new THREE.Vector3(0, 0, 1));//计算z轴正方向的夹角
        if (dir.x < 0) {
            angle = 2 * Math.PI - angle;
        }
        return angle;
    } else {
        return false;
    }
}

//获取方向与标准方向的水平角度，返回0~2PI的值
function getAngleDir(dir) {
    const dirCopy = dir.clone();
    dirCopy.y = 0;
    let angle = dirCopy.angleTo(new THREE.Vector3(0, 0, 1));//计算z轴正方向的夹角
    if (dirCopy.x < 0) {
        angle = 2 * Math.PI - angle;
    }
    return angle;
}

//获取方向与标准方向的水平角度，返回0~2PI的值
function getAngleLevel(dir) {
    const dirCopy = dir.clone();
    dirCopy.y = 0;
    let angle = dirCopy.angleTo(new THREE.Vector3(0, 0, 1));//计算z轴正方向的夹角
    if (dirCopy.x < 0) {
        angle = 2 * Math.PI - angle;
    }
    return angle;
}

//获取方向与标准方向的竖直角度，返回0~2PI的值
function getAngleVertical(dir) {
    const dirCopy = dir.clone();
    dirCopy.x = 0;
    let angle = dirCopy.angleTo(new THREE.Vector3(0, 0, 1));//计算z轴正方向的夹角
    if (dirCopy.y < 0) {
        angle = 2 * Math.PI - angle;
    }
    return angle;
}

//修复ray射线的法线
function rayNormal(ray){
    const temp = new THREE.Vector3();
    ray.keep.object.getWorldPosition(temp);
    ray.keep.face.normal.applyMatrix4(ray.keep.object.matrixWorld).sub(temp).normalize();
}

//修复ray射线的法线
function rayNormal(ray){
    const temp = new THREE.Vector3();
    ray.object.getWorldPosition(temp);
    ray.face.normal.applyMatrix4(ray.object.matrixWorld).sub(temp).normalize();
}

//浏览器自带的文字转语音并且播报
function speekinText(text) {
    let sp = new window.SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(sp)
}

//两点的标准角度值，返回0~2PI的值
function getAnglewithPoint(start, end) {
    const dir = end.clone().sub(start);
    dir.y = 0;//忽略垂直影响
    let angle = dir.angleTo(new THREE.Vector3(0, 0, 1));//计算z轴正方向的夹角
    if (dir.x < 0) {
        angle = 2 * Math.PI - angle;
    }
    return angle;
}

function encrypt(word, keyStr) {
    // export function encrypt(word){
    var key = CryptoJS.enc.Utf8.parse(keyStr);//Latin1 w8m31+Yy/Nw6thPsMpO5fg==
    var srcs = CryptoJS.enc.Utf8.parse(word);
    var encrypted = CryptoJS.AES.encrypt(srcs, key, { mode: CryptoJS.mode.ECB, padding: CryptoJS.pad.Pkcs7 });
    return encrypted.toString();
}

function httpRequest(paramObj, fun, errFun, urlError) {
    var xmlhttp = null;
    /*创建XMLHttpRequest对象，
     *老版本的 Internet Explorer（IE5 和 IE6）使用 ActiveX 对象：new ActiveXObject("Microsoft.XMLHTTP")
     * */
    if (window.XMLHttpRequest) {
        xmlhttp = new XMLHttpRequest();
    } else if (window.ActiveXObject) {
        xmlhttp = new ActiveXObject("Microsoft.XMLHTTP");
    }
    /*判断是否支持请求*/
    if (xmlhttp == null) {
        alert('你的浏览器不支持XMLHttp');
        return;
    }
    /*请求方式，并且转换为大写*/
    var httpType = (paramObj.type || 'GET').toUpperCase();
    /*数据类型*/
    var dataType = paramObj.dataType || 'json';
    /*请求接口*/
    var httpUrl = paramObj.httpUrl || 'https://manager.match.ccb.com/prod-api/wx/oauth/praise';
    /*是否异步请求*/
    var async = paramObj.async || true;
    /*请求参数--post请求参数格式为：foo=bar&lorem=ipsum*/
    var paramData = paramObj.data || [];
    var requestData = '';
    for (var name in paramData) {
        requestData += name + '=' + paramData[name] + '&';
    }
    requestData = requestData == '' ? '' : requestData.substring(0, requestData.length - 1);

    /*请求接收*/
    xmlhttp.onreadystatechange = function () {
        if (xmlhttp.readyState == 4 && xmlhttp.status == 200) {
            /*成功回调函数*/
            fun(xmlhttp.responseText);
        } else {
            /*失败回调函数*/
            //if(errFun) errFun();
        }
    }

    xmlhttp.onerror = function (error) {
        if (urlError) urlError(error);
    };

    /*接口连接，先判断连接类型是post还是get*/
    if (httpType == 'GET') {
        xmlhttp.open("GET", httpUrl + "?" + requestData, true);
        xmlhttp.send(null);
    } else if (httpType == 'POST') {
        xmlhttp.open("POST", httpUrl, true);
        //发送合适的请求头信息
        xmlhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded; charset=UTF-8");
        xmlhttp.send(requestData);
    }
}

//获取当前的环境平台，判断当前是小程序，浏览器，还是app
function getEnv() {
    const en = navigator.userAgent.toLowerCase();
    if (en.indexOf('micromessenger') !== -1) {
        if (window.__wxjs_environment === 'miniprogram') return "wxapp";//微信小程序
        else return "wxh5";//微信浏览器
    }
    if (/(^|;\s)app\//.test(en)) return "app";//APP运行
    else return "h5";//其他浏览器
}

//获取访问链接后面的参数
function getQueryVariable(variable)
{
    var query = window.location.search.substring(1);
    var vars = query.split("&");
    for (var i=0;i<vars.length;i++) {
        var pair = vars[i].split("=");
        if(pair[0] == variable){
            return pair[1];
        }
    }
    return false;
}

// （同步）读取hash文件，以便识别变更过的文件
let $static_file_hash = null;
function attachHash2UrlSync(url, complete) {
  let urlhash = url.indexOf("#") >= 0 ? url.substring(url.indexOf("#")) : "";
  let urlsearch = url.indexOf("?") >= 0 ? url.substring(url.indexOf("?")).replace(urlhash, "") : "";
  let key = url.replace(urlhash, "").replace(urlsearch, "");
  if ($static_file_hash === null) {
    let xhr = new XMLHttpRequest();
    xhr.open("GET", `3d-metaverse-main-square/static_file_hash.json?t=${Date.now()}`, false);
    xhr.onload = function() {
      $static_file_hash = JSON.parse(xhr.responseText);
    }
    xhr.onerror = function() {
      console.error({ code: xhr.status, msg: xhr.statusText }, xhr);
    }
    xhr.send();
  }
  if ($static_file_hash) {
    const hash = $static_file_hash[key];
    if (hash) url = key + (!urlsearch ? `?t=${hash}` : `${urlsearch}&t=${hash}`) + urlhash;
  }
  if (complete) complete(url);
}

function loadJsonText(url, sync, success, failed, complete) {
  attachHash2UrlSync(url, function(hashedUrl) {
    let xhr = new XMLHttpRequest();
    xhr.open("GET", hashedUrl, !sync);
    xhr.onload = function() {
      if (success) success(xhr.responseText, xhr);
      if (complete) complete();
    }
    xhr.onerror = function() {
      if (failed)
        failed({ code: xhr.status, msg: xhr.statusText }, xhr);
      if (complete) complete();
    }
    xhr.send();
  })
}

//导入脚本，使用该方法就不要在index.html里面去引入，否则会多次引用
const urlCache = [];
function importScript(url, onload){
  attachHash2UrlSync(url, function(hashedUrl) {
    if(urlCache.indexOf(hashedUrl) < 0) {
      const scriptDom = document.createElement('script');
      scriptDom.type = 'text/javascript';
      scriptDom.src = hashedUrl;
      scriptDom.async = false; // 确保前后加载顺序，将异步设为false，亦即同步加载
      scriptDom.onload = function() {
        if (onload) onload();
      }
      document.body.appendChild(scriptDom);
      urlCache.push(hashedUrl);
    } else {
      if (onload) onload();
    }
  })

    // if(urlCache.indexOf(url)<0){
    //     document.write("<script language=javascript src="+url+"></script>");
    //     urlCache.push(url);
    // }
}

function createScript(url,callback){
  attachHash2UrlSync(url, function(hashedUrl) {
    if(urlCache.indexOf(hashedUrl) < 0) {
      const scriptDom = document.createElement('script');
      scriptDom.type = 'text/javascript';
      scriptDom.src = hashedUrl;
      scriptDom.onload = function() {
        if (callback) callback();
      }
      document.body.appendChild(scriptDom);
      urlCache.push(hashedUrl);
    } else {
      if (callback) callback();
    }
  })

    // if(urlCache.indexOf(url)<0){
    //     const temp = document.createElement('script');
    //     temp.type = 'text/javascript';
    //     temp.src = url;
    //     document.body.appendChild(temp);
    //     temp.onload = ()=>{
    //         if(callback) callback();
    //     }
    //     urlCache.push(url);
    // }else{
    //     if(callback) callback();
    // }
}

// private property
const _keyStr = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";

// public method for encoding
function base64_encode(input) {
    var output = "";
    var chr1, chr2, chr3, enc1, enc2, enc3, enc4;
    var i = 0;

    input = _utf8_encode(input);

    while (i < input.length) {

        chr1 = input.charCodeAt(i++);
        chr2 = input.charCodeAt(i++);
        chr3 = input.charCodeAt(i++);

        enc1 = chr1 >> 2;
        enc2 = ((chr1 & 3) << 4) | (chr2 >> 4);
        enc3 = ((chr2 & 15) << 2) | (chr3 >> 6);
        enc4 = chr3 & 63;

        if (isNaN(chr2)) {
            enc3 = enc4 = 64;
        } else if (isNaN(chr3)) {
            enc4 = 64;
        }

        output = output + _keyStr.charAt(enc1) + _keyStr.charAt(enc2) + _keyStr.charAt(enc3) + _keyStr.charAt(enc4);

    }

    return output;
}

// public method for decoding
function base64_decode(input) {
    var output = "";
    var chr1, chr2, chr3;
    var enc1, enc2, enc3, enc4;
    var i = 0;

    input = input.replace(/[^A-Za-z0-9\+\/\=]/g, "");

    while (i < input.length) {

        enc1 = _keyStr.indexOf(input.charAt(i++));
        enc2 = _keyStr.indexOf(input.charAt(i++));
        enc3 = _keyStr.indexOf(input.charAt(i++));
        enc4 = _keyStr.indexOf(input.charAt(i++));

        chr1 = (enc1 << 2) | (enc2 >> 4);
        chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
        chr3 = ((enc3 & 3) << 6) | enc4;

        output = output + String.fromCharCode(chr1);

        if (enc3 != 64) {
            output = output + String.fromCharCode(chr2);
        }
        if (enc4 != 64) {
            output = output + String.fromCharCode(chr3);
        }

    }

    output = _utf8_decode(output);

    return output;

}

// private method for UTF-8 encoding
function _utf8_encode(string) {
    string = string.replace(/\r\n/g, "\n");
    var utftext = "";

    for (var n = 0; n < string.length; n++) {

        var c = string.charCodeAt(n);

        if (c < 128) {
            utftext += String.fromCharCode(c);
        } else if ((c > 127) && (c < 2048)) {
            utftext += String.fromCharCode((c >> 6) | 192);
            utftext += String.fromCharCode((c & 63) | 128);
        } else {
            utftext += String.fromCharCode((c >> 12) | 224);
            utftext += String.fromCharCode(((c >> 6) & 63) | 128);
            utftext += String.fromCharCode((c & 63) | 128);
        }

    }

    return utftext;
}

// private method for UTF-8 decoding
function _utf8_decode(utftext) {
    var string = "";
    var i = 0;
    var c2=0
    var c1=0
    var c = c1 = c2 = 0;

    while (i < utftext.length) {

        c = utftext.charCodeAt(i);

        if (c < 128) {
            string += String.fromCharCode(c);
            i++;
        } else if ((c > 191) && (c < 224)) {
            c2 = utftext.charCodeAt(i + 1);
            string += String.fromCharCode(((c & 31) << 6) | (c2 & 63));
            i += 2;
        } else {
            c2 = utftext.charCodeAt(i + 1);
            var c3 = utftext.charCodeAt(i + 2);
            string += String.fromCharCode(((c & 15) << 12) | ((c2 & 63) << 6) | (c3 & 63));
            i += 3;
        }

    }

    return string;
}

// 点（本地坐标到世界坐标）
const pointL2W = (obj, pos = new THREE.Vector3(0, 0, 0)) => {
  let matrix = obj.matrix;
  let pos4 = new THREE.Vector4(pos.x, pos.y, pos.z, 1);
  pos4.applyMatrix4(matrix);
  pos.set(pos4.x, pos4.y, pos4.z);
  if (obj.parent) return pointL2W(obj.parent, pos);
  return pos;
}

// 点（世界坐标到本地坐标）
const pointW2L = (obj, pos = new THREE.Vector3(0, 0, 0)) => {
  if (obj.parent) pos = pointW2L(obj.parent, pos);
  let matrix = obj.matrix.invert();
  let pos4 = new THREE.Vector4(pos.x, pos.y, pos.z, 1);
  pos4.applyMatrix4(matrix);
  pos.set(pos4.x, pos4.y, pos4.z);
  return pos;
}

// 点（世界坐标到屏幕坐标）
const pointW2S = (camera, pos = new THREE.Vector3(0, 0, 0)) => {
  const projectPos = pos.project(camera);
  const width = window.innerWidth, height = window.innerHeight;
  const centerX = width / 2, centerY = height / 2;
  const x = centerX * projectPos.x + centerX;
  const y = -centerY * projectPos.y + centerY;
  return new THREE.Vector2(x, y);
}

// 向量（本地坐标到世界坐标）
const vectorL2W = (obj, vec = new THREE.Vector3(0, 0, 0)) => {
  let matrix = obj.matrix;
  let vec4 = new THREE.Vector4(vec.x, vec.y, vec.z, 0);
  vec4.applyMatrix4(matrix);
  vec.set(vec4.x, vec4.y, vec4.z);
  if (obj.parent) return vectorL2W(obj.parent, vec);
  return vec;
}

// 向量（世界坐标到本地坐标）
const vectorW2L = (obj, vec = new THREE.Vector3(0, 0, 0)) => {
  if (obj.parent) vec = vectorW2L(obj.parent, vec);
  let matrix = obj.matrix.invert();
  let vec4 = new THREE.Vector4(vec.x, vec.y, vec.z, 0);
  vec4.applyMatrix4(matrix);
  vec.set(vec4.x, vec4.y, vec4.z);
  return vec;
}

// 向量绕轴旋转
const v2vRotate = (vec1, vec2) => {
  let nvec1 = vec1.normalize();
  let nvec2 = vec2.normalize();
  let axis = new THREE.Vector3();
  axis.crossVectors(nvec1, nvec2);
  axis.normalize();
  let angle = Math.acos(nvec1.dot(nvec2));
  return { axis, angle };
}

// Author: 徐宇翔
// Version: 20240426
// Description: 用于释放信用卡空间模型反复创建造成的内存溢出问题
// Date: 2024/04/17
// 释放threejs物体
const disposeThreejsObj = (obj) => {
  const children = obj.children;
  if (children && children.length)
    children.forEach((child) => {
      disposeThreejsObj(child)
    })
  if (obj.type === "Mesh") {
    if (obj.geometry && obj.geometry.dispose)
      obj.geometry.dispose();
    if (obj.material && obj.material.dispose)
      obj.material.dispose();
  }
  if (obj.type === "Scene") {
    obj.clear();
  }
  if (obj.parent) obj.parent.remove(obj);
  obj = null;
}
