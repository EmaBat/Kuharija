import type { vec3 } from "gl-matrix";
import type { ObstacleBounds } from "./CollisionSystem.ts";
import { supportHeight } from "./CollisionSystem.ts";

// Zdravje je izraženo v odstotnih točkah. Vsi viri uporabljajo isti interval.
export const damageInterval = 0.5;
export const damage = {
    piramida: 2,
    // ogenj: 5,
    // crepinje: 3,
};

// Ključ je ime objekta s Colliderjem brez zaporedne številke na koncu.
// Met_piramida1, Met_piramida2 ... tako uporabljajo isto nastavitev.
const surfaces: Record<string, number> = {
    Met_piramida: damage.piramida,
};

// Nevidna območja, skozi katera lahko hodiš. Y pomeni višino tal.
export type DamageZone = { x:number; y:number; z:number; radius:number; amount:number };
export const zones = new Set<DamageZone>();

export function addDamageZone(zone: DamageZone) {
    zones.add(zone);
    return () => zones.delete(zone);
}

export function contactDamage(position: vec3, footRadius: number, grounded: boolean,
                              boxes: ObstacleBounds[]): number {
    if (!grounded) return 0;
    let amount = 0;
    for (const box of boxes) {
        const key = box.name.replace(/\d+$/, "");
        const value = surfaces[key];
        if (!(value > 0) || Math.abs(position[1] - box.maxY) > 0.0001) continue;
        // Isti preizkus opore kot pri pristanku. Dotik stranice ne boli.
        if (supportHeight(position, footRadius, [box], -Infinity) === box.maxY) {
            amount = Math.max(amount, value);
        }
    }
    for (const zone of zones) {
        if (Math.abs(position[1] - zone.y) > 0.01) continue;
        if (Math.hypot(position[0]-zone.x, position[2]-zone.z) < footRadius+zone.radius) {
            amount = Math.max(amount, zone.amount);
        }
    }
    return amount;
}

export class Health {
    value = 100;
    private elapsed = 0;

    reset() {
        this.value = 100;
        this.elapsed = 0;
    }

    // Vrne true samo takrat, ko je treba osvežiti prikaz.
    update(seconds: number, amount: number): boolean {
        if (amount <= 0 || this.value <= 0) {
            this.elapsed = 0;
            return false;
        }
        this.elapsed += seconds;
        const ticks = Math.floor((this.elapsed + 1e-9) / damageInterval);
        if (!ticks) return false;
        this.elapsed = Math.max(0, this.elapsed - ticks*damageInterval);
        this.value = Math.max(0, this.value - ticks*amount);
        return true;
    }
}
