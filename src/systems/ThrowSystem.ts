import { vec3 } from "gl-matrix";
import type { Scene } from "../Scene.ts";
import { Entity } from "../Entity.ts";
import { Transform, TransformType } from "../components/Transform.ts";
import { Collider } from "../components/Collider.ts";
import { Mesh } from "../components/Mesh.ts";
import { Primitive } from "../data/Primitive.ts";

type Item = { transform: Transform, velocity: vec3, radius: number, state: "hidden" | "air" | "rest" };

// Razdelitev modela objekti iz omara_test.glb po istih celicah kot pri kliku.
export function createThrows(scene: Scene, player: Entity, pot: Entity, names: string[][]) {
    const source = scene.getEntityByName("objekti");
    const mesh = source?.getComponent(Mesh);
    const offset = source?.getComponent(Transform)?.location;
    if (!mesh || !offset) throw Error("Manjka model objekti.");
    const items = new Map<string, Item>();
    for (const [slot, name] of names.flat().entries()) {
        const part = new Mesh();
        const lo = vec3.fromValues(Infinity, Infinity, Infinity);
        const hi = vec3.fromValues(-Infinity, -Infinity, -Infinity);
        for (const primitive of Array.from(mesh.primitives.values()).flat()) {
            const vertices: number[] = [];
            const indices: number[] = [];
            const data = primitive.vertices;
            for (const index of primitive.indices) {
                const k = index * 11;
                const col = Math.floor((data[k] + offset[0] + 0.75) * 2);
                const row = Math.floor((1.5 - data[k+1] - offset[1]) * 2);
                if (row * 3 + col !== slot) continue;
                for (let a = 0; a < 3; a++) {
                    lo[a] = Math.min(lo[a], data[k+a]);
                    hi[a] = Math.max(hi[a], data[k+a]);
                }
                indices.push(indices.length);
                vertices.push(...data.subarray(k, k+11));
            }
            if (indices.length) part.addPrimitive(new Primitive(
                new Float32Array(vertices), new Uint32Array(indices), primitive.material));
        }
        if (!part.primitives.size) throw Error("Manjka model " + name);
        for (const p of Array.from(part.primitives.values()).flat()) {
            for (let k = 0; k < p.vertices.length; k += 11)
                for (let a = 0; a < 3; a++) p.vertices[k+a] -= (lo[a]+hi[a])/2;
        }
        const entity = new Entity();
        entity.name = "Met_" + name;
        const transform = new Transform(TransformType.Free);
        transform.location = vec3.fromValues(0,-1000,0);
        entity.addComponent(transform);
        entity.addComponent(part);
        scene.addEntity(entity);
        items.set(name, {transform, radius:(hi[1]-lo[1])/2, velocity:vec3.create(), state:"hidden"});
    }

    function hide(item: Item) {
        item.state = "hidden";
        item.transform.location = vec3.fromValues(0,-1000,0);
    }

    // Delci imajo svoje transformacije in se pripravijo pred createBuffers.
    const fragments = new Map<string, {t: Transform, v: vec3, life: number, base:number}[]>();
    for (const name of items.keys()) {
        if (!name.startsWith("kocka")) continue;
        const model = scene.getEntityByName("Met_"+name)!.getComponent(Mesh)!;
        fragments.set(name, Array.from({length:8}, (_,i)=>{
            const e = new Entity();
            e.name = name + "_delec_" + i;
            const t = new Transform(TransformType.Free);
            t.location = vec3.fromValues(0,-1000,0);
            t.scale = vec3.fromValues(.38,.38,.38);
            e.addComponent(t);
            e.addComponent(model);
            scene.addEntity(e);
            return {t,v:vec3.create(),life:0,base:0};
        }));
    }

    function shatter(name:string, item:Item, p:vec3, base:number) {
        hide(item);
        fragments.get(name)!.forEach((f,i)=>{
            const angle = i*Math.PI/4;
            const x = Math.cos(angle), z = Math.sin(angle);
            f.t.location = vec3.fromValues(p[0]+x*.07,p[1],p[2]+z*.07);
            vec3.set(f.v,x*1.1,1.3+(i%3)*.35,z*1.1);
            f.life = .65;
            f.base = base;
        });
    }

    function bounds() {
        const boxes = [];
        for (const e of scene.getEntitiesByComponent(Collider)) {
            const c = e.getComponent(Collider)!;
            const t = e.getComponent(Transform);
            if (!c.enabled || !t || e===player) continue;
            const min = vec3.fromValues(Infinity,Infinity,Infinity);
            const max = vec3.fromValues(-Infinity,-Infinity,-Infinity);
            for (const x of [c.min[0],c.max[0]])
                for (const y of [c.min[1],c.max[1]])
                    for (const z of [c.min[2],c.max[2]]) {
                        const p = vec3.transformMat4(vec3.create(),[x,y,z],t.worldMatrix);
                        vec3.min(min,min,p);
                        vec3.max(max,max,p);
                    }
            boxes.push({min,max,e});
        }
        return boxes;
    }

    function launch(name:string, origin:vec3, facing:vec3) {
        const item = items.get(name);
        if (!item || item.state !== "hidden") return false;
        const d = vec3.fromValues(facing[0],0,facing[2]);
        if (!(vec3.length(d) > 0.0001)) return false;
        vec3.normalize(d,d);
        const start = vec3.fromValues(origin[0],origin[1]+1,origin[2]);
        const boxes = bounds();
        // Preveri tudi pot od igralke do začetka meta.
        for (let i=0;i<=16;i++) {
            const p = vec3.scaleAndAdd(vec3.create(),start,d,i*.05);
            if (boxes.some(({min,max})=>[0,1,2].every(a=>
                p[a]+item.radius>min[a] && p[a]-item.radius<max[a]))) return false;
        }
        item.transform.location = vec3.scaleAndAdd(vec3.create(),start,d,.8);
        vec3.scale(item.velocity,d,4);
        item.velocity[1] = 4;
        item.state = "air";
        return true;
    }

    function update(dt:number, accept:(name:string)=>boolean) {
        for (const group of fragments.values()) for (const f of group) {
            if (f.life<=0) continue;
            f.life -= dt;
            if (f.life<=0) { f.t.location=vec3.fromValues(0,-1000,0); continue; }
            f.v[1]-=9.81*dt;
            const p=vec3.scaleAndAdd(vec3.create(),f.t.location,f.v,dt);
            p[1]=Math.max(f.base+.046,p[1]);
            f.t.location=p;
        }
        if (![...items.values()].some(i=>i.state==="air")) return;
        const boxes = bounds();
        const steps = Math.max(1,Math.ceil(dt*120));
        const h = dt/steps;
        for (const [name,item] of items) {
            const {velocity:v,radius:r,transform:t} = item;
            const ball = name.startsWith("krogla");
            const cube = name.startsWith("kocka");
            function land(p:vec3, y:number) {
                p[1] = y+r;
                if (cube) { shatter(name,item,p,y); return; }
                if (ball && v[1]<-1.1) {
                    v[1] *= -.52;
                    v[0] *= .58;
                    v[2] *= .58;
                } else {
                    vec3.set(v,0,0,0);
                    item.state = "rest";
                }
            }
            flight: for (let i=0; i<steps && item.state==="air"; i++) {
                const p = vec3.clone(t.location);
                v[1] -= 9.81*h;
                for (const a of [0,2,1]) {
                    if (!v[a]) continue;
                    const old = p[a];
                    p[a] += h*v[a];
                    for (const {min,max,e} of boxes) {
                        if ([0,1,2].some(b=>p[b]+r<=min[b]+1e-6 || p[b]-r>=max[b]-1e-6)) continue;
                        const top = a===1 && v[a]<0 && old>=max[1]+r-1e-5;
                        if (top && e===pot && p[0]>=min[0] && p[0]<=max[0] &&
                            p[2]>=min[2] && p[2]<=max[2] && accept(name)) {
                            hide(item);
                            break flight;
                        }
                        p[a] = v[a]>0 ? min[a]-r : max[a]+r;
                        if (top) {
                            land(p,max[1]);
                            if (cube) break flight;
                        } else if (cube) {
                            shatter(name,item,p,0);
                            break flight;
                        } else v[a] = ball ? -.52*v[a] : 0;
                        break;
                    }
                }
                if (p[1]<=r && v[1]<0) {
                    land(p,0);
                    if (cube) break flight;
                }
                t.location=p;
            }
        }
    }

    return { launch, update,
        position: (name:string)=>items.get(name)?.transform.location,
        active: (name:string)=>items.get(name)?.state !== "hidden",
        reset() {
            items.forEach(hide);
            for (const group of fragments.values()) for (const f of group) {
                f.life=0;
                f.t.location=vec3.fromValues(0,-1000,0);
            }
        },
        pickup(origin:vec3) {
            for (const [name,item] of items) {
                if (item.state==="rest" && vec3.distance(origin,item.transform.location)<1.8) {
                    hide(item);
                    return name;
                }
            }
        }
    };
}
