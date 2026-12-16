import { vec3 } from "gl-matrix";
import type { Scene } from "../Scene.ts";
import type { Entity } from "../Entity.ts";
import { physics } from "./ThrowSettings.ts";
import { createItems } from "./ThrowModels.ts";
import { hide, moving, obstacles, step, updatePieces } from "./ThrowPhysics.ts";

// Nastavitve posameznih predmetov so v ThrowSettings.ts.
export function createThrows(scene: Scene, player: Entity, pot: Entity, names: string[][]) {
    const items = createItems(scene, names);

    // Q: iz želene razdalje in časa padanja izračunamo vodoravno hitrost.
    function launch(name: string, origin: vec3, facing: vec3) {
        const item = items.get(name);
        if (!item || item.state !== "hidden") return false;
        const dir = vec3.fromValues(facing[0], 0, facing[2]);
        if (vec3.length(dir) < .0001) return false;
        vec3.normalize(dir, dir);

        const { releaseHeight, releaseOffset, gravity } = physics;
        const start = vec3.fromValues(origin[0], origin[1]+releaseHeight, origin[2]);
        const boxes = obstacles(scene, player);
        const samples = Math.max(1, Math.ceil(releaseOffset/.05));
        for (let i=0; i<=samples; i++) {
            const p = vec3.scaleAndAdd(vec3.create(), start, dir, releaseOffset*i/samples);
            if (boxes.some(({min,max}) => [0,1,2].every(a =>
                p[a]+item.radius > min[a] && p[a]-item.radius < max[a]))) return false;
        }

        const { upwardSpeed, throwDistance } = item.config;
        const drop = Math.max(0, releaseHeight-item.radius);
        const time = (upwardSpeed + Math.sqrt(upwardSpeed**2 + 2*gravity*drop))/gravity;
        if (time <= 0) return false;
        item.transform.location = vec3.scaleAndAdd(vec3.create(), start, dir, releaseOffset);
        vec3.scale(item.velocity, dir, (throwDistance-releaseOffset)/time);
        item.velocity[1] = upwardSpeed;
        item.state = "air";
        return true;
    }

    // Dotik nog: neposredna brca ima poln doseg, poševna je šibkejša.
    function kick(before: vec3, after: vec3, dt: number, footRadius: number) {
        if (dt <= 0) return;
        const vx = (after[0]-before[0])/dt, vz = (after[2]-before[2])/dt;
        const speed = Math.hypot(vx,vz);
        for (const item of items.values()) {
            const kick = item.config.kick;
            if (!kick || (item.state !== "rest" && item.state !== "rolling")) continue;
            const p = item.transform.location;
            const x = p[0]-after[0], z = p[2]-after[2], dist = Math.hypot(x,z);
            const reach = footRadius + item.radius;
            if (dist > reach+.04 || after[1] > p[1]+item.radius || after[1]+.442 < p[1]-item.radius) {
                item.touching = false;
                continue;
            }
            if (dist > reach || speed < .02 || item.touching) continue;
            const nx = dist>1e-5 ? x/dist : vx/speed;
            const nz = dist>1e-5 ? z/dist : vz/speed;
            const approach = (vx*nx + vz*nz)/speed;
            if (approach <= 0) continue;

            const { walkSpeed, sprintSpeed } = physics;
            const fraction = Math.min(1, Math.max(0, (speed-walkSpeed)/(sprintSpeed-walkSpeed)));
            const distance = kick.walkDistance + fraction*(kick.sprintDistance-kick.walkDistance);
            // Za enakomerno zaviranje velja v² = 2*a*s.
            const impulse = Math.sqrt(2*item.config.deceleration*distance)
                * Math.min(1,speed/walkSpeed) * (.55+.45*approach);
            if (impulse <= 0) continue;
            vec3.set(item.velocity, .65*vx/speed+.35*nx, 0, .65*vz/speed+.35*nz);
            vec3.normalize(item.velocity, item.velocity);
            vec3.scale(item.velocity, item.velocity, impulse);
            if (item.collider) item.collider.enabled = false;
            item.touching = true;
            item.state = "rolling";
        }
    }

    function update(dt: number, accept: (name:string) => boolean) {
        if (dt <= 0) return;
        const count = Math.ceil(dt*physics.stepsPerSecond);
        let boxes: ReturnType<typeof obstacles> | undefined;
        for (const [name,item] of items) {
            updatePieces(item, dt);
            if (!moving(item)) continue;
            boxes ??= obstacles(scene, player);
            for (let i=0; i<count && moving(item); i++) {
                step(item, dt/count, boxes, pot, () => accept(name));
            }
        }
    }

    function pickup(origin: vec3) {
        for (const [name,item] of items) {
            if (item.state === "rest" && vec3.distance(origin,item.transform.location)<physics.pickupDistance) {
                hide(item);
                return name;
            }
        }
    }

    function reset() {
        for (const item of items.values()) {
            hide(item);
            for (const piece of item.pieces) {
                piece.life = 0;
                piece.t.location = vec3.fromValues(0,-1000,0);
            }
        }
    }

    return {
        launch, kick, update, pickup, reset,
        position: (name:string) => items.get(name)?.transform.location,
        active: (name:string) => items.has(name) && items.get(name)?.state !== "hidden",
    };
}
