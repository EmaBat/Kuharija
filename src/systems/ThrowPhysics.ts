import { quat, vec3 } from "gl-matrix";
import type { Scene } from "../Scene.ts";
import type { Entity } from "../Entity.ts";
import { Transform } from "../components/Transform.ts";
import { Collider } from "../components/Collider.ts";
import type { Item } from "./ThrowModels.ts";
import { physics } from "./ThrowSettings.ts";

export function hide(item: Item) {
    item.state = "hidden";
    item.touching = false;
    if (item.collider) item.collider.enabled = false;
    item.transform.location = vec3.fromValues(0, -1000, 0);
    item.transform.rotation = quat.create();
    vec3.zero(item.velocity);
}

export function obstacles(scene: Scene, player: Entity) {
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

type Boxes = ReturnType<typeof obstacles>;

function scatter(item: Item, p: vec3, base: number) {
    item.pieces.forEach((piece, i) => {
        const angle = 2 * Math.PI * i / item.pieces.length;
        const x = Math.cos(angle), z = Math.sin(angle);
        piece.t.location = vec3.fromValues(p[0] + x*.07, p[1], p[2] + z*.07);
        vec3.set(piece.v, x*1.1, 1.3 + (i%3)*.35, z*1.1);
        piece.life = item.config.pieceLifetime;
        piece.base = base;
    });
}

export function updatePieces(item: Item, dt: number) {
    for (const piece of item.pieces) {
        if (piece.life <= 0) continue;
        piece.life -= dt;
        if (piece.life <= 0) {
            piece.t.location = vec3.fromValues(0, -1000, 0);
            continue;
        }
        piece.v[1] -= physics.gravity * dt;
        const p = vec3.scaleAndAdd(vec3.create(), piece.t.location, piece.v, dt);
        p[1] = Math.max(piece.base + item.radius*.38, p[1]);
        piece.t.location = p;
    }
}

function stop(item: Item) {
    vec3.zero(item.velocity);
    item.state = "rest";
    if (item.collider) item.collider.enabled = true;
}

// Vrne true, če je predmet izginil. Ob udarcu v steno gravitacija deluje naprej.
function impact(item: Item, p: vec3, axis: number, top: boolean): boolean {
    const s = item.config, v = item.velocity;
    const action = top ? s.landing : s.wall;
    if (action === "break" || action === "disappear") {
        if (action === "break") scatter(item, p, top ? p[1] - item.radius : 0);
        hide(item);
        return true;
    }
    if (!top) {
        v[axis] = action === "bounce" ? -s.bounce * v[axis] : 0;
    } else if (action === "bounce" && -v[1] > s.minBounceSpeed) {
        v[1] *= -s.bounce;
        v[0] *= s.horizontalRetention;
        v[2] *= s.horizontalRetention;
    } else if ((action === "bounce" || item.state === "rolling") && Math.hypot(v[0],v[2]) > .01) {
        v[1] = 0;
        item.state = "rolling";
    } else {
        stop(item);
    }
    return false;
}

function roll(item: Item, p: vec3, dt: number) {
    const t = item.transform, v = item.velocity;
    const dx = p[0] - t.location[0], dz = p[2] - t.location[2];
    const distance = Math.hypot(dx, dz);
    if (distance > 1e-7) {
        const axis = vec3.fromValues(dz/distance, 0, -dx/distance);
        const turn = quat.setAxisAngle(quat.create(), axis, distance/item.radius);
        t.rotation = quat.normalize(turn, quat.multiply(turn, turn, t.rotation));
    }
    const speed = Math.hypot(v[0], v[2]);
    const next = speed - item.config.deceleration * dt;
    if (next <= .01) stop(item);
    else vec3.scale(v, v, next/speed);
}

export function moving(item: Item) {
    return item.state === "air" || item.state === "rolling";
}

// En majhen časovni korak. Najprej preverimo stranice, nato višino.
export function step(item: Item, dt: number, boxes: Boxes, pot: Entity, accept: () => boolean) {
    const { velocity: v, radius: r, transform: t } = item;
    const p = vec3.clone(t.location);
    const wasRolling = item.state === "rolling";
    v[1] -= physics.gravity * dt;
    for (const axis of [0, 2, 1]) {
        if (!v[axis]) continue;
        const old = p[axis];
        p[axis] += dt * v[axis];
        for (const { min, max, e } of boxes) {
            const separated = [0,1,2].some(i => p[i]+r <= min[i]+1e-6 || p[i]-r >= max[i]-1e-6);
            if (separated) continue;
            const top = axis === 1 && v[1] < 0 && old >= max[1]+r-1e-5;
            const inside = p[0]>=min[0] && p[0]<=max[0] && p[2]>=min[2] && p[2]<=max[2];
            if (top && e === pot && inside && accept()) return hide(item);
            p[axis] = v[axis] > 0 ? min[axis]-r : max[axis]+r;
            if (impact(item, p, axis, top)) return;
            break;
        }
    }
    if (p[1] <= r && v[1] < 0) {
        p[1] = r;
        if (impact(item, p, 1, true)) return;
    }
    if (item.state === "rolling" && v[1] !== 0) item.state = "air";
    if (wasRolling && item.state === "rolling") roll(item, p, dt);
    t.location = p;
}
