// TUKAJ UREJAŠ PREDMETE. Razdalje so v enotah igre, časi v sekundah.
// Met: od igralke do prvega dotika tal pri metu s tal.
// Brca: pot pri neposrednem zadetku na ravnih tleh brez ovir.
export const physics = {
    gravity: 9.81,
    releaseHeight: 1,
    releaseOffset: 0.8,
    pickupDistance: 1.8,
    stepsPerSecond: 120,
    walkSpeed: 3,
    sprintSpeed: 4.8,
};

export type ThrowSettings = {
    throwDistance: number;
    upwardSpeed: number; // višji lok pri večji vrednosti
    landing: "stop" | "bounce" | "break" | "disappear";
    wall: "stop" | "bounce" | "break" | "disappear";
    solid: boolean; // ovira za igralko po ustavitvi
    kick: null | { walkDistance: number; sprintDistance: number };
    bounce: number;       // delež hitrosti po odboju
    horizontalRetention: number; // preostanek vodoravne hitrosti ob odboju od tal
    minBounceSpeed: number;
    deceleration: number; // zaviranje med kotaljenjem
    pieces: number;
    pieceLifetime: number;
};

const defaults: ThrowSettings = {
    throwDistance: 4.78,
    upwardSpeed: 4,
    landing: "stop",
    wall: "stop",
    solid: false,
    kick: null,
    bounce: 0.52,
    horizontalRetention: 0.58,
    minBounceSpeed: 1.1,
    deceleration: 6,
    pieces: 8,
    pieceLifetime: 0.65,
};

// Ključ je vrsta brez številke ali točno ime predmeta iz omare.
// Vrednosti, ki jih izpustiš, se podedujejo iz defaults.
export const items: Record<string, Partial<ThrowSettings>> = {
    krogla: {
        throwDistance: 4.78,
        upwardSpeed: 4,
        landing: "bounce",
        wall: "bounce",
        kick: { walkDistance: 1.47, sprintDistance: 2.61 },
        bounce: 0.52,
        deceleration: 6,
    },
    kocka: {
        throwDistance: 4.78,
        landing: "break",
        wall: "break",
        pieces: 8,
        pieceLifetime: 0.65,
    },
    piramida: {
        throwDistance: 4.75,
        landing: "stop",
        solid: true,
    },
    // Primer: samo druga krogla leti dlje in ima drugačno brco.
    // krogla2: { throwDistance: 6, kick: { walkDistance: 2, sprintDistance: 3 } },
};

export function settingsFor(name: string): ThrowSettings {
    const kind = name.replace(/\d+$/, "");
    const s = { ...defaults, ...items[kind], ...items[name] };
    if (!(s.throwDistance > physics.releaseOffset && s.upwardSpeed >= 0 &&
          s.deceleration > 0 && s.bounce >= 0 && s.bounce < 1 &&
          s.horizontalRetention >= 0 && s.horizontalRetention <= 1 &&
          s.minBounceSpeed > 0 && Number.isInteger(s.pieces) && s.pieces > 0 &&
          s.pieceLifetime > 0 && (!s.kick || (s.kick.walkDistance >= 0 && s.kick.sprintDistance >= 0)))) {
        throw Error("Neveljavne nastavitve za " + name);
    }
    return s;
}
