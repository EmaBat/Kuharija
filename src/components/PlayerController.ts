import type { Component } from "../Component.ts";

export type BodyCollider = {
    name: string;
    minY: number;
    maxY: number;
    radius: number;
};

export class PlayerController implements Component {
    constructor(
        public speed = 3,
        public halfWidth = 0.167,
        public halfDepth = 0.204,
        public sprintEnabled = true,
        public doubleJumpEnabled = true,
    ) {}

    // Valji modela witch.glb pri povečavi 1,77. Prvi valj določa oporo nog.
    bodyColliders: BodyCollider[] = [
        { name: "noge",   minY: 0,     maxY: 0.442, radius: 0.218 },
        { name: "obleka", minY: 0.442, maxY: 0.990, radius: 0.533 },
        { name: "trup",   minY: 0.990, maxY: 1.350, radius: 0.449 },
        { name: "glava",  minY: 1.350, maxY: 1.570, radius: 0.526 },
        { name: "klobuk", minY: 1.570, maxY: 2.000, radius: 0.624 },
    ];
}
