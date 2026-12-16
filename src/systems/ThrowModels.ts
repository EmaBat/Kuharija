import { vec3 } from "gl-matrix";
import type { Scene } from "../Scene.ts";
import { Entity } from "../Entity.ts";
import { Transform, TransformType } from "../components/Transform.ts";
import { Collider } from "../components/Collider.ts";
import { Mesh } from "../components/Mesh.ts";
import { Primitive } from "../data/Primitive.ts";

import { settingsFor, type ThrowSettings } from "./ThrowSettings.ts";

export type Item = {
    transform: Transform;
    velocity: vec3;
    radius: number;
    collider?: Collider;
    state: "hidden" | "air" | "rolling" | "rest";
    touching: boolean;
    config: ThrowSettings;
    pieces: Piece[];
};

type Piece = { t: Transform; v: vec3; life: number; base: number };

function createPieces(scene: Scene, model: Mesh, name: string, count: number): Piece[] {
    return Array.from({ length: count }, (_, i) => {
        const entity = new Entity();
        entity.name = name + "_delec_" + i;
        const t = new Transform(TransformType.Free);
        t.location = vec3.fromValues(0, -1000, 0);
        t.scale = vec3.fromValues(.38, .38, .38);
        entity.addComponent(t);
        entity.addComponent(model);
        scene.addEntity(entity);
        return { t, v: vec3.create(), life: 0, base: 0 };
    });
}

// Razdelitev modela objekti iz omara_test.glb po istih celicah kot pri kliku.
export function createItems(scene: Scene, names: string[][]) {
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
        let collider:Collider|undefined;
        const config = settingsFor(name);
        if (config.solid) {
            const half=vec3.scale(vec3.create(),vec3.subtract(vec3.create(),hi,lo),.5);
            collider=new Collider(vec3.negate(vec3.create(),half),half);
            collider.enabled=false;
            entity.addComponent(collider);
        }
        const breaks = config.landing === "break" || config.wall === "break";
        items.set(name, {
            transform, collider, config, radius: (hi[1] - lo[1]) / 2,
            velocity: vec3.create(), state: "hidden", touching: false,
            pieces: breaks ? createPieces(scene, part, name, config.pieces) : [],
        });
    }
    return items;
}
