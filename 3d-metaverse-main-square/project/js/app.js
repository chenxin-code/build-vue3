var APP = {

	Player: function () {

    console.log("初始化流程（app.js）：3、初始化threejs相关对象，创建dom并嵌入body中");
		var renderer = new THREE.WebGLRenderer( { antialias: true } );
		renderer.setPixelRatio( window.devicePixelRatio ); // TODO: Use player.setPixelRatio()
		renderer.outputEncoding = THREE.sRGBEncoding;
		renderer.capabilities.precision = "lowp";

		var loader = new THREE.ObjectLoader();
		var camera, scene;

		var dom = document.createElement( 'div' );
		document.body.appendChild(dom);
		dom.appendChild( renderer.domElement );

		const scope = this;
		this.dom = dom;

		this.width = 500;
		this.height = 500;

		this.load = function ( json ) {

      console.log("初始化流程（app.js）：4、读入app.json，根据json设置基础设定");
			var project = json.project;

			if ( project.shadows !== undefined ) renderer.shadowMap.enabled = project.shadows;
			if ( project.shadowType !== undefined ) renderer.shadowMap.type = project.shadowType;
			if ( project.toneMapping !== undefined ) renderer.toneMapping = project.toneMapping;
			if ( project.toneMappingExposure !== undefined ) renderer.toneMappingExposure = project.toneMappingExposure;
			if ( project.physicallyCorrectLights !== undefined ) renderer.physicallyCorrectLights = project.physicallyCorrectLights;

      console.log("初始化流程（app.js）：5、根据json决定初始的场景");
			this.setScene( loader.parse( json.scene ) );
			this.setCamera( loader.parse( json.camera ) );
		};

		this.setCamera = function ( value ) {

			camera = value;
			camera.aspect = this.width / this.height;
			camera.updateProjectionMatrix();

		};

		this.setScene = function ( value ) {

			scene = value;

		};

		this.setPixelRatio = function ( pixelRatio ) {

			renderer.setPixelRatio( pixelRatio );

		};

		this.setSize = function ( width, height ) {

			this.width = width;
			this.height = height;

			if ( camera ) {

				camera.aspect = this.width / this.height;
				camera.updateProjectionMatrix();

			}

			if ( renderer ) {

				renderer.setSize( width, height );

			}

		};

		this.setFPS = function(fps){
			singleFrameTime = 1.0/fps;
		}

		var time, startTime, prevTime;
		const clock =new window.THREE.Clock();//计时器
		let singleFrameTime = (1.0/60);
		let timeStamp = 0;

		function animate() {
			requestAnimationFrame(animate);
			timeStamp += clock.getDelta();
			if (timeStamp > singleFrameTime){
				updateFun();
				timeStamp = (timeStamp % singleFrameTime);
			}
		}

		function updateFun(){
			time = performance.now();

			try {
				update({ time: time - startTime, delta: time - prevTime });

			} catch ( e ) {

				console.error( ( e.message || e ), ( e.stack || '' ) );

			}

			prevTime = time;
		}

		this.play = function () {

			startTime = prevTime = performance.now();

      console.log("初始化流程（app.js）：6、开始初始化工作（jsRun.start），然后开始进入update循环（jsRun.update）");
			init(camera,scene,renderer);
			start();

			//renderer.setAnimationLoop( animate );
			animate();
		};

		this.stop = function () {
			renderer.setAnimationLoop( null );
			stop();
		};

		this.render = function ( time ) {
			renderer.render( scene, camera );
		};

		this.dispose = function () {

			renderer.dispose();

			camera = undefined;
			scene = undefined;

		};

	}

};

export { APP };
