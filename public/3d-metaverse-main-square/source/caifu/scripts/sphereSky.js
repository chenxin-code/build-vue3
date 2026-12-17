class SphereSky{
    constructor(tex){
        // scene.background = tex;
        this.sphere = new THREE.SphereGeometry(300,20,20);
        this.material = new THREE.MeshBasicMaterial({
            side: 1,
            map: tex
        });
        this.sky = new THREE.Mesh(this.sphere,this.material);
        scene.add(this.sky);
    }
}