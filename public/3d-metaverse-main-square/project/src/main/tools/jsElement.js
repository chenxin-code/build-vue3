//独立的元素创建类
class Opelement{
    constructor(){
        const scope = this;
        this.div = document.createElement('div');
        this.div.className = "jsElementDiv";
        this.div.style.position = "absolute";
        this.div.style.width = "0px";
        this.div.style.height = "0px";
        this.div.style.display = "none";
        document.body.appendChild(this.div);
        this.allcanvas = new Map();

        this.getTextMap = function(text,size,width,height,color,canvas){
            let ctx;
            if(canvas) {
                width = width || 512;
                height = height || 512;
                ctx = canvas.ctx;
                ctx.clearRect(0,0,width,height);
            }else{
                width = width || 512;
                height = height || 512;
                canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                scope.div.appendChild(canvas);
                ctx = canvas.getContext('2d');
            }
            ctx.font = size+'px " bold';
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            let textLen = getTextLen(text) * width/13 + width/11;
            if(textLen>width) textLen = width;
            fillRoundRect(ctx,(width - textLen)/2, 0, textLen, height, 180, 'rgba(0,0,0,0.6)');
            ctx.fillText(text, width/2,height/2);
            return {canvas,ctx};
        }

        this.getTextMapline = function(text,size,width,height,data,canvas){
            let ctx;
            if(canvas) {
                width = width || 512;
                height = height || 512;
                ctx = canvas.ctx;
                ctx.clearRect(0,0,width,height);
            }else{
                width = width || 512;
                height = height || 512;
                canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                scope.div.appendChild(canvas);
                ctx = canvas.getContext('2d');
            }
            const online = data.userData.online;
            ctx.font = (size-50)+'px " bold';
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const inlineLen = getTextLen(text) + 7;
            let textLen = 100 * inlineLen + 400;
            if(textLen>width) textLen = width;
            fillRoundRect(ctx,(width - textLen)/2, 0, textLen, height, 180, 'rgba(0,0,0,0.6)');
            // ctx.fillText(text, width/2+50,height/2);
            if(online) ctx.fillText("在线", width/2-(45*inlineLen-210),height/2);
            else ctx.fillText("离线", width/2-(45*inlineLen-210),height/2);
            ctx.font = (size+20)+'px " bold';
            ctx.fillText(text, width/2+300,height/2);
            ctx.beginPath();
            ctx.arc(width/2-(45*inlineLen+5),height/2,50,0,2*Math.PI);
            // ctx.arc(width/2-(54.28*inlineLen-58.52),height/2,50,0,2*Math.PI);
            if(online) ctx.fillStyle="#15ff00"
            else ctx.fillStyle="#a7a7a7"
            ctx.fill();
            return {canvas,ctx};
        }

        this.getTextMapline2 = function(text,size,width,height,data,canvas){
            width = 1960.332288;
            height = 382.25408;
            let ctx;
            if(canvas) {
                width = width || 512;
                height = height || 512;
                ctx = canvas.ctx;
                ctx.clearRect(0,0,width,height);
            }else{
                width = width || 512;
                height = height || 512;
                canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                scope.div.appendChild(canvas);
                ctx = canvas.getContext('2d');
            }
            const online = data.userData.online;
            ctx.font = (size-50)+'px " bold';
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const inlineLen = getTextLen(text) + 7;
            let textLen = 100 * inlineLen + 400;
            if(textLen>width) textLen = width;
            fillRoundRect(ctx,(width - textLen)/2, 0, textLen, height, 180, 'rgba(0,0,0,0.6)');
            // ctx.fillText(text, width/2+50,height/2);
            if(online) ctx.fillText("在线", width/2-(45*inlineLen-210),height/2);
            else ctx.fillText("离线", width/2-(45*inlineLen-210),height/2);
            ctx.font = (size+20)+'px " bold';
            ctx.fillText(text, width/2+300,height/2);
            ctx.beginPath();
            ctx.arc(width/2-(45*inlineLen+5),height/2,50,0,2*Math.PI);
            // ctx.arc(width/2-(54.28*inlineLen-58.52),height/2,50,0,2*Math.PI);
            if(online) ctx.fillStyle="#15ff00"
            else ctx.fillStyle="#a7a7a7"
            ctx.fill();
            return {canvas,ctx};
        }

        this.getTextMap_old = function(text,size,width,height,color){
            let canvas = document.createElement('canvas');
            scope.div.appendChild(canvas);
            width = width || 512;
            height = height || 512;
            canvas.width = width;
            canvas.height = height;
            var ctx = canvas.getContext('2d');
            fillRoundRect(ctx,0, 10, 100, 50, 10, 'rgba(0,0,0,0.7)');
            ctx.font = size+'px " bold';
            ctx.fillStyle = color? color:'#000000';
            ctx.shadowColor = '#FFFFFF';
            ctx.shadowOffsetX = 3;
            ctx.shadowOffsetY = 3;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, width/2,height/2);
            return canvas;
        }

        this.getvideoMap = function(url){
            let video= document.createElement('video');
            scope.div.appendChild(video);
            //避免ios自动全屏
            video.setAttribute('webkit-playsinline', 'webkit-playsinline');
            video.setAttribute('playsinline', 'playsinline');
            //循环播放
            video.setAttribute('loop', 'loop');
            //关闭声音
            video.setAttribute('muted', 'muted');
            //自动播放，静音状态下是可以的
            video.setAttribute('autoplay', 'autoplay');
            //设置跨域问题
            video.setAttribute('crossorigin', 'anonymous');
            //video.volume = 0;
            //video.muted = true;
            video.src = url;
            //video.autoplay = true;
            //console.log(video);

            return video;
        }

        this.getTextCanvas = function(id,text,spLength,size = 50){
            const lineSpace = 2;
            const split = this.splitText(text);
            let width = spLength / 2 * size;
            let height = size * split.length + lineSpace * (split.length - 1);
            let canvas;
            if(this.allcanvas.has(id)) canvas = this.allcanvas.get(id);
            else{
                canvas = document.createElement('canvas');
                scope.div.appendChild(canvas);
                this.allcanvas.set(id,canvas);
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.font= size + "px Arial";
            ctx.fillStyle="#000000";
            ctx.textBaseline = "top";
            for (let i = 0; i < split.length; i++) {
                ctx.fillText(split[i],0,i * (size + lineSpace));
            }
            return canvas;
        }

        //中文一个字节2，英文一个字节1
        this.splitText = function(text,spLength){
            let lenCount = 0;
            let lastPoint = 0;
            let result = [];

            for (let i = 0; i < text.length; i++) {
                let temp = text.charCodeAt(i);
                if(temp>255 || temp<0) temp=2;
                else temp=1;
                lenCount+=temp;
                if(lenCount>spLength){
                    result.push(text.substr(lastPoint,i-lastPoint));
                    lenCount = temp;
                    lastPoint=i;
                }
                if(i===text.length-1){
                    result.push(text.substr(lastPoint,i-lastPoint+1));
                    break;
                }
            }
            return result;
        }

        //获取字符串长度
        function getTextLen(text){
            let lenCount = 0;
            for (let i = 0; i < text.length; i++) {
                let temp = text.charCodeAt(i);
                if(temp>255 || temp<0) temp=2;
                else temp=1;
                lenCount+=temp;
            }
            return lenCount;
        }

        function fillRoundRect(cxt, x, y, width, height, radius, fillColor) {
            //圆的直径必然要小于矩形的宽高
            if (2 * radius > width || 2 * radius > height) { return false; }

            cxt.save();
            cxt.translate(x, y);
            //绘制圆角矩形的各个边
            drawRoundRectPath(cxt, width, height, radius);
            cxt.fillStyle = fillColor || "#000"; //若是给定了值就用给定的值否则给予默认值
            cxt.fill();
            cxt.restore();
        }

        function drawRoundRectPath(cxt, width, height, radius) {
            cxt.beginPath(0);
            //从右下角顺时针绘制，弧度从0到1/2PI
            cxt.arc(width - radius, height - radius, radius, 0, Math.PI / 2);

            //矩形下边线
            cxt.lineTo(radius, height);

            //左下角圆弧，弧度从1/2PI到PI
            cxt.arc(radius, height - radius, radius, Math.PI / 2, Math.PI);

            //矩形左边线
            cxt.lineTo(0, radius);

            //左上角圆弧，弧度从PI到3/2PI
            cxt.arc(radius, radius, radius, Math.PI, Math.PI * 3 / 2);

            //上边线
            cxt.lineTo(width - radius, 0);

            //右上角圆弧
            cxt.arc(width - radius, radius, radius, Math.PI * 3 / 2, Math.PI * 2);

            //右边线
            cxt.lineTo(width, height - radius);
            cxt.closePath();
        }
    }
}
