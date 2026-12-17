let dbName = "editor";//数据库的名称
const tableName = "jk";//表格的名称
const app = "1";//资源版本号
const version = 1;//数据库的版本号
let modelDb;
let useDB = false;
const webDb = window.indexedDB || window.webkitIndexedDB || window.mozIndexedDB;
let cachekeys = [];//存储key数组

function intThreejsCache(callback){
  console.log("初始化流程（jsCache.js）：11、缓存数据库初始化");
	if(!useDB){
		callback();
		return;
	}else{
		if(typeof(webDb) ==="undefined"){
			useDB = false;
			callback();
			return;
		}
	}
	console.log("数据库初始化！");
	try{
		let request = webDb.open(dbName, version);
		request.onupgradeneeded = (ev) => {
			console.log("数据库版本升级");
			modelDb = ev.target.result;
			if (!modelDb.objectStoreNames.contains(tableName)) {
				console.log("新增数据表格");
				var objectStore = modelDb.createObjectStore(tableName,{keyPath: "key"});
			}else{
				console.log("删除原来的数据!");
				let transaction = ev.target.transaction;
				let objectStoreModelDB = transaction.objectStore(tableName);
				objectStoreModelDB.clear();
			}
		}
		request.onsuccess = (ev) => {
			console.log("数据库打开成功");
			onSuccess(ev,callback);
		}

		request.onblocked=(ev)=>{
			console.log("上次链接未关闭");
			onSuccess(ev,callback);
		}

		request.onerror = (ev) => {
			console.log("打开数据库失败:"+ev.target.message);
			callback();
		}
	}catch(err){
		console.log('当前环境不支持indexed缓存！',err);
		useDB = false;
		callback();
		return;
	}
}

function onSuccess(ev,callback){
	modelDb=ev.target.result;
	window.THREE.Cache.enabled = true;//开启缓存
	let transaction = modelDb.transaction([tableName], "readwrite");
	let objectStoreModelDB = transaction.objectStore(tableName);
	objectStoreModelDB.openCursor().onsuccess = function (event) {
		var cursor = event.target.result;
		if (cursor) {
			if(cursor.key.endsWith(app)){
				console.log("indexdb加载数据:"+cursor.key);
				cachekeys.push(cursor.key);
				//将文件存入到threejs 的cache中
				window.THREE.Cache.add( cursor.key, cursor.value );
			}
			cursor.continue();
		}
	};
	transaction.oncomplete=function(event)
	{
		console.log("indexdb数据加载完成！,关闭数据库！");
		callback();
		modelDb.close();
	}
}

function saveCache(id,data){
	if(!useDB){
		return;
	}
	let keyid = id + app;
	let cache = THREE.Cache.get(keyid);
	if(cache===undefined){
		cachekeys.push(keyid);
		//THREE.Cache.add(keyid,data);
		THREE.Cache.add(keyid,{key:keyid,value:data});
		let request = webDb.open(dbName, version);
		request.onsuccess = (ev) => {
			modelDb=ev.target.result;
			let transaction = modelDb.transaction([tableName], "readwrite")
				.objectStore(tableName)
				.add({"key":keyid,"value":data});
			transaction.onsuccess=function(event){
				console.log("数据增加成功："+keyid + "数据库关闭！");
				modelDb.close();
			}

			transaction.onerror=function(event){
				console.log("数据增加失败："+keyid+ "数据库关闭！");
				modelDb.close();
			}
		}

		request.onerror = (ev) => {
			console.log("打开数据库失败:无法存入indexedDB！");
		}
	}
	// if(cache){
	// 	关闭修改接口
	// 	let transaction = modelDb.transaction([tableName], "readwrite")
	// 		.objectStore(tableName)
	// 		.put({"key":keyid,"value":data});
	// 	transaction.onsuccess=function(event){
	// 		cache.value = data;
	// 		console.log("数据修改成功："+keyid);
	// 	}

	// 	transaction.onerror=function(event){
	// 		console.log("数据修改失败："+keyid);
	// 	}
	// }else{
	// 	cachekeys.push(keyid);
	// 	THREE.Cache.add(keyid,data);
	// 	let request = webDb.open(dbName, version);
	// 	request.onsuccess = (ev) => {
	// 		modelDb=ev.target.result;
	// 		let transaction = modelDb.transaction([tableName], "readwrite")
	// 			.objectStore(tableName)
	// 			.add({"key":keyid,"value":data});
	// 		transaction.onsuccess=function(event){
	// 			console.log("数据增加成功："+keyid + "数据库关闭！");
	// 			modelDb.close();
	// 		}

	// 		transaction.onerror=function(event){
	// 			console.log("数据增加失败："+keyid+ "数据库关闭！");
	// 			modelDb.close();
	// 		}
	// 	}

	// 	request.onerror = (ev) => {
	// 		console.log("打开数据库失败:无法存入indexedDB！");
	// 	}
	// }
}

function deleteCache(id,callback){
	let keyid = id;
	let cache = THREE.Cache.get(keyid);
	if(!cache){
		console.log("数据删除失败！未找到对应id的数据"+keyid);
		return;
	}

	let request = webDb.open(dbName, version);

	request.onsuccess = (ev) => {
		modelDb=ev.target.result;
		let transaction = modelDb.transaction([tableName], "readwrite")
			.objectStore(tableName)
			.delete(keyid);
		transaction.onsuccess=function(event){
			THREE.Cache.remove(keyid);
			const find = cachekeys.findIndex(function(x){return x==keyid});
			if(find>=0) cachekeys.splice(find,1);
			console.log("数据删除成功："+keyid);
			if(callback) callback();
			modelDb.close();
		}

		transaction.onerror=function(event){
			console.log("数据删除失败："+keyid);
			modelDb.close();
		}
	}

	request.onerror = (ev) => {
		console.log("打开数据库失败:无法删除indexedDB！内容");
	}
}

function getCache(id){
	if(!useDB){
		return false;
	}
	let cache = THREE.Cache.get(id + app);
	if(cache === undefined){
		return false;
	}else{
		return cache.value;
	}
}

function closeDB(){
	if(modelDb){
		console.log("数据库关闭")
		modelDb.close();
	}
}
