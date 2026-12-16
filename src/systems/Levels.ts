export type Recept = {ime:string, sestavine:string[], casKuhanjaSekunde:number};
type Stopnja = {id:string, ime:string, recepti:string[]};
type Katalog = {recepti:Record<string,Recept>, stopnje:Stopnja[]};
const key = "kuharija.napredek.v1";

export async function loadLevels(items:string[]) {
    const response = await fetch("data/stopnje.json");
    if (!response.ok) throw Error("Ne morem naložiti stopenj.");
    const {recepti,stopnje}:Katalog = await response.json();
    if (stopnje[0]?.id !== "tutorial" || new Set(stopnje.map(s=>s.id)).size !== stopnje.length)
        throw Error("Preveri ID-je stopenj in vrstni red tutoriala.");
    for (const s of stopnje) {
        if (!s.recepti.length) throw Error("Manjka recept za " + s.ime);
        for (const id of s.recepti) {
            const r = recepti[id];
            if (!r?.sestavine.length || !(r.casKuhanjaSekunde>0) ||
                new Set(r.sestavine).size !== r.sestavine.length ||
                r.sestavine.some(x=>!items.includes(x))) throw Error("Preveri recept " + id);
        }
    }
    const best = new Map<string,number>();
    let saved = true;
    try {
        const data = JSON.parse(localStorage.getItem(key) || "{}");
        for (const s of stopnje) {
            const n = data?.[s.id];
            if (!Number.isInteger(n) || n<0 || n>5) break;
            best.set(s.id,n);
        }
    } catch { saved=false; }
    function unlocked(i:number) {
        return !!stopnje[i] && (i===0 || best.has(stopnje[i-1].id));
    }
    function finish(i:number, stars:number) {
        if (!unlocked(i)) return;
        const id=stopnje[i].id;
        best.set(id,Math.max(best.get(id)??0,stars));
        try {
            localStorage.setItem(key,JSON.stringify(Object.fromEntries(best)));
            saved=true;
        } catch { saved=false; }
    }
    function menu(root:HTMLElement, start:(i:number)=>void) {
        root.hidden=false;
        root.innerHTML=`<section><div class="eyebrow">✦　 ČAROVNIŠKA KUHINJA　 ✦</div>
            <h1>Kuharija</h1><p>Izberi stopnjo</p><div class="tiles"></div>
            <footer></footer></section>`;
        const tiles=root.querySelector(".tiles")!;
        stopnje.forEach((s,i)=>{
            const b=document.createElement("button");
            const n=best.get(s.id);
            b.disabled=!unlocked(i);
            b.className=i===0?"intro":"stage";
            const label=document.createElement("strong");
            label.textContent=i?String(i).padStart(2,"0"):"TUTORIAL";
            const title=document.createElement("span");
            title.textContent=i?s.ime:"Prva čarovniška juha";
            const status=document.createElement("small");
            if (b.disabled) {
                status.innerHTML='<svg width="13" height="15" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="8" width="12" height="9" rx="2"/><path d="M4 8V5a4 4 0 0 1 8 0v3M8 11v3"/></svg>';
                b.title="Najprej odigraj " + (i===1?"tutorial.":"stopnjo "+(i-1)+".");
            } else if (n===undefined) status.textContent="Začni  →";
            else status.textContent="✓  "+"★".repeat(n)+"☆".repeat(5-n);
            b.append(label,title,status);
            b.onclick=()=>{if(unlocked(i)) start(i)};
            tiles.appendChild(b);
        });
        root.querySelector("footer")!.textContent=saved?
            `Opravljeno  ${best.size} / ${stopnje.length}    ·    Napredek se shrani v tem brskalniku.`:
            "Shranjevanje ni na voljo. Napredek velja le do osvežitve.";
    }
    return {stopnje,unlocked,finish,menu,saved:()=>saved,
        recipes:(i:number)=>stopnje[i].recepti.map(id=>recepti[id])};
}
