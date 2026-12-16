import { quat, vec3 } from "gl-matrix";
import type { Scene } from "../Scene.ts";
import type { Input } from "../Input.ts";
import { Transform } from "../components/Transform.ts";
import { PlayerController } from "../components/PlayerController.ts";
import {
    collectObstacles,
    resolvePenetration,
    supportHeight,
} from "./CollisionSystem.ts";
//za spremninjanje smeri hoje glede na pogled kamere
import type { Entity } from "../Entity.ts";


export function newJumpState() {
    return {velocity:0, used:0, grounded:true};
}

export function movePlayer(
    scene: Scene,
    input: Input,
    dt: number,
    cameraEntity: Entity,
    jump: ReturnType<typeof newJumpState>,
    floor: number,
    controls = true,
)   {

    const cameraTransform = cameraEntity.getComponent(Transform);

    if (!cameraTransform) {
        return;
    }

    // Smer od kamere proti njeni točki pogleda.
    const forward = vec3.create();

    vec3.subtract(
        forward,
        cameraTransform.target,
        cameraTransform.location,
    );

    // Naklon kamere ne vpliva na vodoravno smer.
    forward[1] = 0;

    if (vec3.squaredLength(forward) < 0.000001) {
        return;
    }

    vec3.normalize(forward, forward);

    // Desna smer = smer pogleda × smer navzgor.
    const right = vec3.create();

    vec3.cross(
        right,
        forward,
        vec3.fromValues(0, 1, 0),
    );

    vec3.normalize(right, right);



    for (const entity of scene.getEntitiesByComponent(PlayerController)) {
        const controller = entity.getComponent(PlayerController)!;
        const transform = entity.getComponent(Transform);

        if (!transform) {
            continue;
        }

        if (entity.parent) {
            throw new Error(
                "Objekt s PlayerController mora biti brez starša.",
            );
        }

        let x = 0;
        let z = 0;

        if (input.isDown("KeyW") || input.isDown("ArrowUp")) z -= 1;
        if (input.isDown("KeyS") || input.isDown("ArrowDown")) z += 1;
        if (input.isDown("KeyA") || input.isDown("ArrowLeft")) x -= 1;
        if (input.isDown("KeyD") || input.isDown("ArrowRight")) x += 1;

        const direction = vec3.create();

        vec3.scaleAndAdd(direction, direction, right, x);
        vec3.scaleAndAdd(direction, direction, forward, -z);

        let moving = controls && vec3.squaredLength(direction)>0;
        if (moving) {
            vec3.normalize(direction, direction);
            const yaw = Math.atan2(-direction[0], -direction[2]);
            const target = quat.setAxisAngle(quat.create(), [0,1,0], yaw);
            const angle = quat.getAngle(transform.rotation, target);
            const maxTurn = 4*Math.PI*dt;
            if (angle > maxTurn) {
                transform.rotation = quat.slerp(quat.create(), transform.rotation, target, maxTurn/angle);
                moving = false; // Tudi med obračanjem moramo obdelati gravitacijo.
            } else transform.rotation = target;
        }

        const boxes = collectObstacles(scene,entity);
        const p = vec3.clone(transform.location);
        const parts = controller.bodyColliders;
        const sprinting = controller.sprintEnabled &&
            (input.isDown("ControlLeft") || input.isDown("ControlRight"));
        const speed = moving ? controller.speed * (sprinting ? 1.6 : 1) : 0;
        const gravity = 15;
        const jumpSpeed = 5.0;
        const eps = 0.00001;
        const support = () => supportHeight(p,parts[0].radius,boxes,floor);
        jump.grounded = jump.velocity <= 0 && p[1] <= support()+eps;
        if (jump.grounded) jump.used = 0;
        const canDouble = controller.doubleJumpEnabled && jump.used === 1;
        if (controls && input.justPressed("Space") && (jump.grounded || canDouble)) {
            jump.velocity = jumpSpeed;
            jump.used++;
            jump.grounded = false;
        }

        // Majhni koraki združujejo padanje in premikanje tudi pri šprintu.
        const steps = Math.max(1,Math.ceil(dt*120));
        const h = dt/steps;
        for (let i=0; i<steps; i++) {
            const surface = support();
            const nextY = p[1] + jump.velocity*h - 0.5*gravity*h*h;
            jump.velocity -= gravity*h;
            if (jump.velocity <= 0 && nextY <= surface) {
                p[1] = surface;
                jump.velocity = 0;
                jump.used = 0;
            } else p[1] = nextY;

            // Tudi brez smernih tipk se lahko ob padanju obleka dotakne omare.
            resolvePenetration(p,parts,boxes);
            if (speed > 0) {
                p[0] += direction[0]*speed*h;
                p[2] += direction[2]*speed*h;
                resolvePenetration(p,parts,boxes);
            }

            jump.grounded = jump.velocity === 0 && p[1] <= support()+eps;
            // Ko stopimo z roba, ostane samo dodatni skok v zraku.
            if (!jump.grounded && jump.used === 0) jump.used = 1;
        }
        transform.location = p;
    }
}
