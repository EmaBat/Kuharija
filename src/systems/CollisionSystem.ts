//Ta datoteka poišče ovire in preverja prekrivanje


import type { BodyCollider } from "../components/PlayerController.ts";
import { vec3 } from "gl-matrix";
import type { Entity } from "../Entity.ts";
import type { Scene } from "../Scene.ts";
import { Collider } from "../components/Collider.ts";
import { Transform } from "../components/Transform.ts";

export type ObstacleBounds = {
    name: string;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    minZ: number;
    maxZ: number;
};

export function collectObstacles(
    scene: Scene,
    ignoredEntity: Entity,
): ObstacleBounds[] {
    const obstacles: ObstacleBounds[] = [];

    for (const entity of scene.getEntitiesByComponent(Collider)) {
        if (entity === ignoredEntity) {
            continue;
        }

        const collider = entity.getComponent(Collider)!;
        const transform = entity.getComponent(Transform);

        if (!collider.enabled || !transform) {
            continue;
        }

        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        let minZ = Infinity;
        let maxZ = -Infinity;

        const corner = vec3.create();

        // Pretvorimo vseh osem vogalov lokalnega kvadra.
        for (const x of [collider.min[0], collider.max[0]]) {
            for (const y of [collider.min[1], collider.max[1]]) {
                for (const z of [collider.min[2], collider.max[2]]) {
                    vec3.set(corner, x, y, z);

                    vec3.transformMat4(
                        corner,
                        corner,
                        transform.worldMatrix,
                    );

                    minX = Math.min(minX, corner[0]);
                    maxX = Math.max(maxX, corner[0]);
                    minY = Math.min(minY, corner[1]);
                    maxY = Math.max(maxY, corner[1]);
                    minZ = Math.min(minZ, corner[2]);
                    maxZ = Math.max(maxZ, corner[2]);
                }
            }
        }

        obstacles.push({ name: entity.name ?? "", minX, maxX, minY, maxY, minZ, maxZ });
    }

    return obstacles;
}

const EPS = 1e-5;
const clamp = (v:number, lo:number, hi:number) => Math.max(lo,Math.min(v,hi));

// Za pristajanje šteje le prekrivanje kroga nog z zgornjo ploskvijo.
export function supportHeight(p:vec3, radius:number, boxes:ObstacleBounds[], floor:number) {
    let y = floor;
    for (const b of boxes) {
        if (b.maxY > p[1]+EPS || b.maxY <= y) continue;
        const dx = p[0] - clamp(p[0],b.minX,b.maxX);
        const dz = p[2] - clamp(p[2],b.minZ,b.maxZ);
        if (dx*dx + dz*dz < (radius-EPS)**2) y = b.maxY;
    }
    return y;
}

// Kuhinjske ovire stojijo na tleh. Višji deli telesa lahko igralko
// odmaknejo vstran, nikoli pa je ne obdržijo v zraku.
export function resolvePenetration(p:vec3, parts:BodyCollider[], boxes:ObstacleBounds[]) {
    for (let pass=0; pass<6; pass++) {
        let changed=false;
        for (const b of boxes) {
            let r=0;
            for (const part of parts) {
                if (p[1]+part.minY < b.maxY-EPS && p[1]+part.maxY > b.minY+EPS) {
                    r=Math.max(r,part.radius);
                }
            }
            if (!r) continue;
            const x=clamp(p[0],b.minX,b.maxX);
            const z=clamp(p[2],b.minZ,b.maxZ);
            const dx=p[0]-x, dz=p[2]-z;
            const distance=Math.hypot(dx,dz);
            if (distance>=r-EPS) continue;
            changed=true;
            if (distance>EPS) {
                // Ob vogalu odmik po normali ohrani tangencialno gibanje.
                p[0]=x+dx*(r+EPS)/distance;
                p[2]=z+dz*(r+EPS)/distance;
            } else {
                // Če je os valja že znotraj ovire, izberi najbližjo stran.
                const left=p[0]-b.minX, right=b.maxX-p[0];
                const front=p[2]-b.minZ, back=b.maxZ-p[2];
                const nearest=Math.min(left,right,front,back);
                if (nearest===left) p[0]=b.minX-r-EPS;
                else if (nearest===right) p[0]=b.maxX+r+EPS;
                else if (nearest===front) p[2]=b.minZ-r-EPS;
                else p[2]=b.maxZ+r+EPS;
            }
        }
        if (!changed) break;
    }
}
