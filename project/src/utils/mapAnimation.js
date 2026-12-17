class MapAnimation{
    constructor(map,horizontal,vertical){
        const scope = this;
        this.id;//id号，用做识别
        this.map = map;//动画的texture
        this.horizontal=horizontal;//水平个数
        this.vertical = vertical;//竖直个数
        this.loop = true;//是否循环
        this.onEnd = false;//当一次动画播放结束时执行
        this.delayTime = 0;//延迟播放的时间
        this.allCount = 0;//总数，当为0时不生效

        let isFrame = false;//是否使用帧率计速度
        let frame = 20;//帧率速度
        let frameCount= 0;//帧率计时器
        let delayCount = 0;//延迟的计数
        let hvalue;//水平比值
        let vvalue;//竖直比值
        let hcurrent;//当前水平的所有
        let vcurrent;//当前竖直的索引
        let pause = true;//暂停动画，默认开始是暂停的，徐调用play

        this.init = function(){
            hvalue = 1.0/scope.horizontal;
            vvalue = 1.0/scope.vertical;
            map.repeat.set(hvalue,vvalue);
            scope.reset();
        }

        this.update = function(event){
            if(pause) return;
            if(delayCount>0){
                delayCount-=event.delta;
                return
            }
            if(isFrame){
                if(frameCount<frame){
                    frameCount+=event.delta;
                    return;
                }else{
                    frameCount = 0;
                }
            }
            if(hcurrent<scope.horizontal){
                if(this.allCount>0 && (vcurrent-1)*scope.horizontal+hcurrent>=this.allCount){
                    if(scope.loop){
                        scope.reset();
                        scope.play();
                    }
                    else pause = true;
                    if(scope.onEnd){
                        scope.onEnd();
                    }
                }else{
                    map.offset.x+=hvalue;//图片后移
                    hcurrent++;
                }
            }else{
                if(vcurrent<scope.vertical){
                    //进入下一排
                    hcurrent = 1;
                    vcurrent++;
                    map.offset.x = 0;
                    map.offset.y = 1 - vvalue * vcurrent;
                }else{
                    if(scope.loop){
                        scope.reset();
                        scope.play();
                    }
                    else pause = true;
                    if(scope.onEnd){
                        scope.onEnd();
                    }
                }
            }
        }

        //设置速度指，最快只能是1
        this.setSpeed = function(speed){
            if(speed<=0) return;
            if(speed>=1){
                isFrame = false;
                return;
            }
            isFrame = true;
            frame = 20.0/speed;
        }

        //开始播放
        this.play = function(){
            pause = false;
        }

        //暂停播放
        this.stop = function(){
            pause = true;
        }

        //重置参数
        this.reset = function(){
            pause = true;
            delayCount=scope.delayTime;
            map.offset.x = 0;
            map.offset.y = 1 - vvalue;
            hcurrent = 1;
            vcurrent = 1;
        }
    }
}