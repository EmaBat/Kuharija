import {vec3,vec4} from "gl-matrix";
import type {Scene} from "../Scene.ts";
import {Entity} from "../Entity.ts";
import {Mesh} from "../components/Mesh.ts";
import {Transform,TransformType} from "../components/Transform.ts";
import {BasicMaterial} from "../data/Material.ts";
import {Primitive} from "../data/Primitive.ts";
import {createTempTexture} from "../Utils.ts";

// Vodoravni diski v svetu igre. Globinski preizkus skrije pike za predmeti.
export async function createTrail(scene:Scene) {
    const mesh=new Mesh();
    const material=new BasicMaterial(await createTempTexture(vec4.fromValues(1,1,1,1)),vec4.fromValues(1,.83,.21,1));
    const vertices:number[]=[], indices:number[]=[];
    for(let i=0;i<16;i++){
        const a=i*Math.PI/8;
        vertices.push(Math.cos(a),0,-Math.sin(a),0,1,0,.5,.5,1,0,0);
        if(i>=2) indices.push(0,i-1,i);
    }
    mesh.addPrimitive(new Primitive(new Float32Array(vertices),new Uint32Array(indices),material));
    const dots=Array.from({length:36},(_,i)=>{
        const e=new Entity(), t=new Transform(TransformType.Free);
        e.name="Pot_"+i;
        t.location=vec3.fromValues(0,-100,0);
        e.addComponent(t); e.addComponent(mesh); scene.addEntity(e);
        return t;
    });
    return (from:vec3,to:vec3|null,time:number)=>{
        const dx=to?to[0]-from[0]:0,dz=to?to[2]-from[2]:0;
        const length=Math.hypot(dx,dz);
        dots.forEach((t,i)=>{
            const d=.55+i*.43;
            if(d>=length-.55) {if(t.location[1]>-99) t.location=vec3.fromValues(0,-100,0);return}
            const r=.086+.026*Math.cos(time*.006-i*.95);
            t.scale=vec3.fromValues(r,1,r);
            t.location=vec3.fromValues(from[0]+dx*d/length,.018,from[2]+dz*d/length);
        });
    };
}
