import { RenderState } from "./RenderState.ts";
import { updateBuffers } from "./systems/BufferUpdateSystem.ts";
import { prepareRendering } from "./systems/PrepareRenderSystem.ts";
import { render } from "./systems/RenderSystem.ts";
import { computeTransforms } from "./systems/TransformSystem.ts";
import { animate as animateScene, playAnimation } from "./systems/AnimationSystem.ts";
import { createBuffers } from "./systems/BufferInitSystem.ts";
import { GLTFParser } from "./parsers/GLTFParser.ts";
import { Camera } from "./components/Camera.ts";
import { computeSkins } from "./systems/SkinningSystem.ts";
import { KeyframeAnimations } from "./components/KeyframeAnimation.ts";
import { Transform, TransformType } from "./components/Transform.ts";
//za omaro
import { Mesh } from "./components/Mesh.ts";
import { BasicMaterial, LitMaterial } from "./data/Material.ts";
import { createTempTexture } from "./Utils.ts";
import { Entity } from "./Entity.ts";

//dodano za premikanje
import { Input } from "./Input.ts";
import { PlayerController } from "./components/PlayerController.ts";
import { movePlayer } from "./systems/PlayerMovementSystem.ts";

//dodano za kamero da sledi carovnici in lahko krozi okoli nje
import {
    followPlayer,
    OrbitCameraController,
} from "./systems/FollowCameraSystem.ts";

//dodano za trke
import { vec3, mat4, vec4, quat } from "gl-matrix";
import { Collider } from "./components/Collider.ts";

//dodano za luci
import { Light, LightType } from "./components/Light.ts"

// ------ Create sample scene ------ //
const gltfParser = new GLTFParser();

//============ DEMO SCENE ============//

const gltfContent = await fetch("data/demo_scene.gltf").then((r) => r.text());
gltfParser.setJson(gltfContent, 'data/');

const scene = await gltfParser.parseScene(0);
if (!scene) {
    throw Error("Could not get GLTF scene!");
}

//============ LUCI ============//

const blenderLight = scene.getEntityByName("PointLight")?.getComponent(Light);
if (blenderLight) blenderLight.intensity = 1.0;   // ali 0 za test

//ustvarimo novo luc tipa Directional (sonce)
const sonce = new Entity();
sonce.name = "Sonce";

const sonceTransform = new Transform(TransformType.Free);
sonceTransform.location = vec3.fromValues(1, 5, 0); //rendom pozicija
//določimo smer v katero luč sveti (rahlo navzdol in naprej)
sonceTransform.rotation = quat.fromEuler(quat.create(), -45, 45, 0);
sonce.addComponent(sonceTransform);

const sonceLight = new Light(LightType.Directional);
sonceLight.color = vec3.fromValues(0.7, 1.0, 0.2);
//sonceLight.color = vec3.fromValues(255 / 255, 249 / 255, 227 / 255);
sonceLight.intensity = 1.0;
sonceLight.enabled = true;
sonce.addComponent(sonceLight);

scene.addEntity(sonce);
console.log(scene.getEntitiesByComponent(Light));

//============ OMARA ============//
const omaraParser = new GLTFParser();
const omaraBuffer = await fetch("data/omara_test.glb")
    .then(r => r.arrayBuffer());

await omaraParser.setBinary(new Uint8Array(omaraBuffer));

const omaraScene = await omaraParser.parseScene(0);

if(!omaraScene){throw new Error("Omare ni mogoce naloziti.");}

console.log(scene);
const icosphere = scene.getEntityByName('Icosphere');
if (icosphere) {
    playAnimation(scene, icosphere, 'IkosferaAkcija');
}
//po uspesnem nalaganju scene
//pošičemo kamero
const cameraEntity = scene.getEntityByName("Camera");

if (!cameraEntity) {
    throw new Error("V sceni ni objekta Camera.");
}

//IGRALEC:
/*
igralec je predstavljen kot: Okostje->Valj
Okostje=player in dobi logiko za premikanje, pozicijo, rotacijo...
Valj=playerMesk to je vidni model igralca (to zelimo skriti)
*/
const player = scene.getEntityByName("Okostje");

if (!player) {
    throw new Error("V sceni ni objekta Okostje.");
}

player.addComponent(new PlayerController(3));
const playerMesh = scene.getEntityByName("Valj");

//======== Test point light =======//
/*const point = new Entity();
point.name = "Point";

const pointTransform = new Transform(TransformType.Free);
pointTransform.location = vec3.fromValues(0.5, 1.0, 1.0); //rendom pozicija
//določimo smer v katero luč sveti (rahlo navzdol in naprej)
point.addComponent(pointTransform);

const pointLight = new Light(LightType.Point);
pointLight.color = vec3.fromValues(0.7, 0.2, 0.2);
pointLight.intensity = 5.0;
point.addComponent(pointLight);

point.parent = player;
scene.addEntity(point);
console.log(scene.getEntitiesByComponent(Light));*/

//======== Test spot light =======//
/*const spot = new Entity();
spot.name = "Spot";

const spotTransform = new Transform(TransformType.Free);
spotTransform.location = vec3.fromValues(0.5, 1.0, 1.0); //rendom pozicija
//določimo smer v katero luč sveti (rahlo navzdol in naprej)
spot.addComponent(spotTransform);

const spotLight = new Light(LightType.Spot);
spotLight.color = vec3.fromValues(0.2, 1.0, 0.2);
spotLight.intensity = 1.0;
spotLight.outerConeAngle = Math.PI / 8.0;
spot.addComponent(spotLight);

//spot.parent = player;
scene.addEntity(spot);
console.log(scene.getEntitiesByComponent(Light));*/

// =========== LONEC =========== //
const lonec = scene.getEntityByName("Cube");
if(!lonec){throw new Error("V sceni ni objekta Cube.");}

lonec.name = "Lonec";
const lonecTransform = lonec.getComponent(Transform);
if(!lonecTransform){throw new Error("Lonec nima komponente Transform.");}

lonecTransform.location = vec3.fromValues(-8, 0, 5); // (1, 1, 1) je original, y koordinata nam pove smer gor-dol zato jo bom pustila na 0 da bo pult "nizji"

lonec.addComponent(new Collider( //dodane meje za kocko, cez te LOKALNE meje kocke player ne more hoditi!
    vec3.fromValues(-1, -1, -1),
    vec3.fromValues(1, 1, 1)
));

//=========KNJIGA RECEPTOV==============
const kockaRecepta = new Entity();
kockaRecepta.name = "KockaRecepta";

const receptTransform = new Transform(TransformType.Free);
receptTransform.location = vec3.fromValues(4, 0.5, -1);
receptTransform.scale = vec3.fromValues(0.5, 0.5, 0.5);
kockaRecepta.addComponent(receptTransform);

const modelKocke = lonec.getComponent(Mesh);
if (!modelKocke) {
    throw new Error("Lonec nima komponente Mesh.");
}
kockaRecepta.addComponent(modelKocke);

kockaRecepta.addComponent(new Collider(
    vec3.fromValues(-1, -1, -1),
    vec3.fromValues(1, 1, 1),
));

scene.addEntity(kockaRecepta);

// =========== OMARA =========== //
//dodamo omaro
const omaraEntity = new Entity();
omaraEntity.name = "Omara";

const omaraTransform = new Transform(TransformType.Free);
omaraEntity.addComponent(omaraTransform);

scene.addEntity(omaraEntity);

//dodamo oba dela modela omare, en naj bo rjau drug pa rumen
for (const entity of omaraScene.entities) {
    const mesh = entity.getComponent(Mesh);
    if(mesh){
        // kopija seznama
        const primitives = [...(mesh.getPrimitivesByMaterial(BasicMaterial) ?? [])];
        if (primitives) {
            for (const primitive of primitives) {
                if (entity.name === "Cube") {
                    // Rjava omara
                    const barva = vec4.fromValues(0.17, 0.05, 0.01, 1);
                    const bela = vec4.fromValues(1, 1, 1, 1);
                    const material =new LitMaterial(await createTempTexture(bela), barva);
                    material.specular = 1.0;
                    material.shininess = 32;
                    mesh.setPrimitiveByMaterial(primitive, material);
                }else if(entity.name === "objekti"){
                    // Svetlo rumeni predmeti
                    const barva = vec4.fromValues(1, 0.79, 0.32, 1);
                    const bela = vec4.fromValues(1, 1, 1, 1);
                    const material = new LitMaterial(await createTempTexture(bela), barva)
                    mesh.setPrimitiveByMaterial(primitive, material);
                }
            }
        }
    }
    entity.parent = omaraEntity;
    scene.addEntity(entity);
}

omaraEntity.addComponent(new Collider(
    vec3.fromValues(-0.75, 0, -0.2155),
    vec3.fromValues(0.75, 1.5, 0.2155)
));


//========= SPOTLIGHT - OMARA =========//
const omaraSpot = new Entity();
omaraSpot.name = "OmaraSpot";

const omaraSpotTransform = new Transform(TransformType.Free);

const pozicija = vec3.fromValues(0, 2.5, 1.5); //pred omaro
// izracun usmeritve luci (v omaro)
const cilj = vec3.fromValues(0, 0.75, 0.2155); //sredina sprednje ploskve omare
const m = mat4.targetTo(mat4.create(), pozicija, cilj, vec3.fromValues(0, 1, 0)); //out, oko, cilj, gor

omaraSpotTransform.location = pozicija;
omaraSpotTransform.rotation = mat4.getRotation(quat.create(), m);

//dolocimo smer v katero luc sveti (rahlo navzdol in naprej)
omaraSpot.addComponent(omaraSpotTransform);

const omaraSpotLight = new Light(LightType.Spot);
omaraSpotLight.color = vec3.fromValues(1.0, 0.9, 0.6);
omaraSpotLight.intensity = 5.0;
omaraSpotLight.innerConeAngle = 0.3;
omaraSpotLight.outerConeAngle = 0.45;
omaraSpot.addComponent(omaraSpotLight);

omaraSpot.parent = omaraEntity;
scene.addEntity(omaraSpot);
console.log(scene.getEntitiesByComponent(Light));

//izracun oddaljenosti igralca od kocke
const playerTransform = player.getComponent(Transform);
//const cubeTransform = cube.getComponent(Transform);
const cubeTransform = omaraEntity.getComponent(Transform); //omara
const cameraTransform = cameraEntity.getComponent(Transform);
//Projekcijska matrika kamere
const camera = cameraEntity.getComponent(Camera);

if (!playerTransform || !cubeTransform || !cameraTransform || !camera) {
    throw new Error("Igralec, kocka ali kamera nima komponente Transform.");
}


const pragZ = 9;
const zacetniPolozaj = vec3.fromValues(
    playerTransform.location[0], // obdrži prvotni x
    playerTransform.location[1], // obdrži višino
    10,                           // začetni z
);

playerTransform.location = vec3.clone(zacetniPolozaj);


/*
//==========Da se premika cilinder - tega še nočem ker ga hoče samo animirat da se premika
const cylinder = scene.getEntityByName('Okostje');
if (cylinder) {
    playAnimation(scene, cylinder, 'OkostjeAkcija')
}
*/

//============ LITTLE GUY ============//
/*
//const gltfContent = await fetch("data/little_guy.gltf").then((r) => r.text());
const gltfContent = await fetch("data/littleGuyEdit.gltf").then((r) => r.text());

gltfParser.setJson(gltfContent, 'data/');
const scene = await gltfParser.parseScene(0);
if (!scene) {
    throw Error("Could not get GLTF scene!");
}
console.log(scene);
const player = scene.getEntityByName('Okostje');
if (player) {
    playAnimation(scene, player, 'dance'); //ima tudi fight tako ločujemo katero animacijo naj predvajamo

}
    

*/
// ------ Initalize GPU/Rendering specific interfaces ------ //

if (!navigator.gpu) {
    throw Error("WebGPU not supported in this browser!");
}
const gpuAdapter = await navigator.gpu.requestAdapter();
if (!gpuAdapter) {
    throw Error("Could not get WebGPU adapter!");
}
const gpuDevice = await gpuAdapter.requestDevice();
gpuDevice.addEventListener('uncapturederror', (e) => console.error(e.error.message));
gpuDevice.lost.then((v) => {
    console.error(`GPU device lost: ${v.message} (${v.reason})`);
});

//dodamo objekt canvas
const canvas = document.querySelector('canvas');
if (!canvas) {
    throw Error("Could not find a canvas!");
}
const input = new Input(canvas);

//dodano da se kamera lahko premika okoli carovnice
const orbitCamera = new OrbitCameraController(canvas);

const renderState = new RenderState(gpuDevice, canvas);


// ------ Create and write all buffers ------ //

createBuffers(renderState, scene);


// ------ Prepare pipelines ------ //

await prepareRendering(renderState, scene);

// ------ Events ------ //

function resize() {
    if (!canvas) {
        return;
    }
    let width = canvas.clientWidth;
    let height = canvas.clientHeight;
    if (width === 0 || height === 0) {
        width = 1;
        height = 1;
    }

    let aspect = width / height;

    // Update the camera
    const cameraEntities = scene?.getEntitiesByComponent(Camera) ?? [];
    for (const cameraEntity of cameraEntities) {
        const camera = cameraEntity.getComponent(Camera)!;
        camera.aspect = aspect;
    }
    // Update the rendering textures
    renderState.updateRenderTextureSizes(width, height);
}

window.addEventListener('resize', (_) => resize());
resize();

// ------ Game states ------ //
enum GameMode {
    NORMAL,
    INTERACTION_OMARA,
    INTERACTION_LONEC,
    INTERACTION_RECEPT,
}

let gameMode = GameMode.NORMAL;

// ======== KONEC IGRE ======= //
let konecIgre = false;

let zacetekMerjenja: number | null = null;

const prikazCasa = document.createElement("div");
prikazCasa.className = "sporocilo";
prikazCasa.style.top = "16px";
prikazCasa.style.left = "16px";
prikazCasa.style.transform = "none";
prikazCasa.textContent = "Čas: 0 s";
document.body.appendChild(prikazCasa);

// v score dodaj se score za cas
function preveriKonecIgre() {
    if (
        !konecIgre &&
        zacetekMerjenja !== null &&
        sestavineVLoncu.length === recept.length &&
        sestavine.length === 0
    ) {
        konecIgre = true;

        const porabljeneSekunde = (performance.now() - zacetekMerjenja) / 1000;
        const casovnaKazen = Math.floor(Math.max(0, porabljeneSekunde - 60) / 5);
        const koncniScore = Math.max(0, score - casovnaKazen);
        const ocenaNatancnosti = (score / recept.length) * 100;

        prikazCasa.textContent =
            `Čas: ${Math.floor(porabljeneSekunde)} s | ` +
            `Vrstni red: ${score}/${recept.length} | ` +
            `Časovna kazen: ${casovnaKazen} | ` +
            `Rezultat: ${koncniScore}/${recept.length}`;

        console.log("Konec igre!");
        console.log("Natančnost vrstnega reda:", ocenaNatancnosti);

        //gumb za restart igre
        gumbRestart.style.display = "block";
    }
}
function restartIgre(){
    sestavineVLoncu.length = 0;
    sestavine.length = 0;
    stevecSestavin = 0;

    score = recept.length;
    konecIgre = false;
    zacetekMerjenja = null;
    prikazCasa.textContent = "Čas: 0 s";

    if (playerTransform) {
        playerTransform.location = vec3.clone(zacetniPolozaj);
    }
    gameMode = GameMode.NORMAL;

    if(playerMesh){playerMesh.visible = true;}
    omaraSpotLight.enabled = false;

    osveziInventar();

    gumbRestart.style.display = "none";

    lastTime = performance.now();
    requestAnimationFrame(update);

    console.log("Nova igra!");
}

//gumb (enak izgled kot tisto sporocilo nad omaro)
const gumbRestart = document.createElement("button");
gumbRestart.textContent = "Ponovi igro!";
gumbRestart.className = "sporocilo";

gumbRestart.style.position = "absolute";
gumbRestart.style.top = "50%";
gumbRestart.style.left = "50%";
gumbRestart.style.transform = "translate(-50%, -50%)";
gumbRestart.style.cursor = "pointer";
gumbRestart.style.pointerEvents = "auto";
gumbRestart.style.display = "none";

document.body.appendChild(gumbRestart);

//restart igre eventListener
gumbRestart.addEventListener("click", () => {
    restartIgre();
});

// ------ graficni element ----- //
// MINI INVENTAR - vedno prikazan na dnu zaslona (zaenkrat sm naredila tkao da skoz vidimo prvih 5 dodanih elementou)
const inventar = document.createElement("div");
inventar.style.position = "absolute";
inventar.style.bottom = "20px";
inventar.style.left = "50%";
inventar.style.transform = "translateX(-50%)";
inventar.style.display = "flex";
inventar.style.backgroundColor = "rgba(0, 0, 0, 0.85)";
inventar.style.padding = "5px";
inventar.style.gap = "3px";
inventar.style.border = "2px solid #777";
document.body.appendChild(inventar);

//funcija za premik el. v inventarju
function dodajVLonec(i: number){
    // i < sestavine.length ce sploh imamo sestavino na tistem polju!
    if(!konecIgre && gameMode === GameMode.INTERACTION_LONEC && i < sestavine.length){
        const pricakovanaSestavina = recept[sestavineVLoncu.length];
        const dodanaSestavina = sestavine[i];

        if(pricakovanaSestavina !== dodanaSestavina){
            score--;
        }

        sestavineVLoncu.push(sestavine[i]);
        sestavine.splice(i, 1);
        stevecSestavin--;

        console.log("Sestavine v loncu:", sestavineVLoncu);
        console.log("Sestavine v inventarju:", sestavine);
        console.log("Trenutni score:", score);

        osveziInventar();
        preveriKonecIgre();
    }
}

//funcija za update inventarjeu ce brisemo sestavine
function osveziInventar(){
    izprazniMiniInventar();
    izprazniVelikInventar();

    // MINI INVENTAR
    for(let i = 0; i < Math.min(sestavine.length, 5); i++){
        const polje = inventar.children[i] as HTMLElement;
        polje.textContent = sestavine[i];
    }

    // VELIK INVENTAR
    for(let i = 0; i < Math.min(sestavine.length, 16); i++){
        const polje = celotenInventar.children[i] as HTMLElement;
        polje.textContent = sestavine[i];
    }
}

// Ustvarimo 5 polj
for(let i = 0; i < 5; i++){
    const polje = document.createElement("div");
    polje.style.width = "80px";
    polje.style.height = "60px";
    polje.style.border = "2px solid #555";
    polje.style.color = "white";
    polje.style.display = "flex";
    polje.style.alignItems = "center";
    polje.style.justifyContent = "center";
    //prepoznavanje klika na inventar
    polje.addEventListener("click", () => {
        dodajVLonec(i);
    });

    inventar.appendChild(polje);
}

// VELIK INVENTAR
const celotenInventar = document.createElement("div");
celotenInventar.style.position = "absolute";
celotenInventar.style.top = "50%";
celotenInventar.style.left = "50%";
celotenInventar.style.transform = "translate(-50%, -50%)";
celotenInventar.style.backgroundColor = "rgba(0, 0, 0, 0.9)";
celotenInventar.style.padding = "20px";
celotenInventar.style.border = "3px solid #777";
celotenInventar.style.display = "none"; //na zacetku je skrit
document.body.appendChild(celotenInventar);


celotenInventar.style.gridTemplateColumns = "repeat(4, 90px)";
celotenInventar.style.gridTemplateRows = "repeat(4, 70px)";
celotenInventar.style.gap = "5px";

for(let i = 0; i < 3*3; i++){
    const polje = document.createElement("div");
    polje.style.backgroundColor = "rgba(40, 40, 40, 0.9)";
    polje.style.border = "2px solid #555";
    polje.style.color = "white";

    polje.style.display = "flex";
    polje.style.alignItems = "center";
    polje.style.justifyContent = "center";
    celotenInventar.appendChild(polje);
}

let stevecSestavin = 0;
function posodobiSeznam(ime: string){
    if(stevecSestavin < 5){
        const polje = inventar.children[stevecSestavin] as HTMLElement;
        polje.textContent = ime;
    }
    stevecSestavin++;
}

function posodobiVelikInventar(){
    for(let i = 0; i < stevecSestavin; i++){
        const polje = celotenInventar.children[i] as HTMLElement;
        polje.textContent = sestavine[i]; 
    }
}

function izprazniMiniInventar(){
    for(let i = 0; i < 5; i++){
        const polje = inventar.children[i] as HTMLElement;
        polje.textContent = "";
    }
}

function izprazniVelikInventar(){
    for(let i = 0; i < 3*3; i++){
        const polje = celotenInventar.children[i] as HTMLElement;
        polje.textContent = ""; 
    }
}

// SPOROCILO
const sporocilo = document.createElement("div");
sporocilo.className = "sporocilo";
sporocilo.style.display = "none";   // na zacetku skrito
document.body.appendChild(sporocilo);

let sporociloTimer: number | undefined;

function prikaziSporocilo(besedilo: string, trajanje = 2000) {
    sporocilo.textContent = besedilo;
    sporocilo.style.display = "block";

    clearTimeout(sporociloTimer);  // ce je prejsnje se vidno, zacni odstevati znova
    sporociloTimer = setTimeout(() => {
        sporocilo.style.display = "none";
    }, trajanje);
}

// ------ Start game loop ------ //

//definicija matrike predmetov v omari, trenutno 3x3:
const omara = [
    ["krogla1", "krogla2", "piramida1"],
    ["kocka1", "kocka2", "krogla3"],
    ["krogla4", "piramida2", "piramida3"]
];

const recept = [
    "krogla1", "krogla2", "piramida1", 
     "kocka1", "kocka2", "krogla3",
     "krogla4", "piramida2", "piramida3"
];
//za prikaz recepta v knjigi receptov
const prikazRecepta = document.createElement("div");
prikazRecepta.className = "sporocilo";
prikazRecepta.style.top = "50%";
prikazRecepta.style.display = "none";

const naslovRecepta = document.createElement("div");
naslovRecepta.textContent = "Recept";

const seznamRecepta = document.createElement("ol");
seznamRecepta.style.textAlign = "left";

for (const sestavina of recept) {
    const vrstica = document.createElement("li");
    vrstica.textContent = sestavina;
    seznamRecepta.appendChild(vrstica);
}

prikazRecepta.append(naslovRecepta, seznamRecepta);
document.body.appendChild(prikazRecepta);

let score = recept.length;


const sestavine: string[] = [];
const sestavineVLoncu: string[] = [];

let lastTime = performance.now();
function update(timestamp: number) {
    if(!scene || konecIgre){return;}

//dodano za premikanje (omejiš velik preskok po daljši prekinitvi izrisovanja)
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    animateScene(scene, dt);
    computeTransforms(scene);

    if (
        cameraEntity &&
        player &&
        playerTransform &&
        gameMode === GameMode.NORMAL &&
        celotenInventar.style.display === "none"
    ) {
        followPlayer(cameraEntity, player, orbitCamera);

        const prejsnjiZ = playerTransform.location[2];
        movePlayer(scene, input, dt, cameraEntity);
        const trenutniZ = playerTransform.location[2];

        if (zacetekMerjenja === null && prejsnjiZ > pragZ && trenutniZ <= pragZ) {
            zacetekMerjenja = performance.now();
        }
    }

    computeTransforms(scene);

    if (cameraEntity && player && gameMode==GameMode.NORMAL) { //gameMode==GameMode.NORMAL ker ne zelimo da se igralec premika ce daje sestavine v kosarico
        // Kamera sledi novemu položaju igralke.
        followPlayer(cameraEntity, player, orbitCamera);
    }

    //ce "Enter" preverimo ali je igralec dovol blizu kocke
    if(input.justPressed("Enter") && cameraTransform && playerTransform && cubeTransform && lonecTransform  &&zacetekMerjenja !== null){
    /*!!trenutno deluje ce se igralec pribliza "severne in juzne" strani kocke, to moramo se popraviti...odvisno od tega kaksna bo scena!!*/
        //dobimo lokacijo igralca in kocke in kamere
        const playerPosition = vec3.create();
        const cubePosition = vec3.create();

        mat4.getTranslation(playerPosition, playerTransform.worldMatrix);
        mat4.getTranslation(cubePosition, cubeTransform.worldMatrix);
        
        //evklidska razdalja med player in OMARA
        const dx = playerPosition[0] - cubePosition[0];
        const dz = playerPosition[2] - cubePosition[2];
        const distance = Math.sqrt(dx * dx + dz * dz);

        //evklidska razdalja med player in LONEC
        const lonecPosition = vec3.create();
        mat4.getTranslation(lonecPosition, lonecTransform.worldMatrix);
        const dx_lonec = playerPosition[0] - lonecPosition[0];
        const dz_lonec = playerPosition[2] - lonecPosition[2];
        const distance_lonec = Math.sqrt(dx_lonec * dx_lonec + dz_lonec * dz_lonec);
        const razdaljaDoRecepta = Math.hypot(playerPosition[0] - receptTransform.location[0],playerPosition[2] - receptTransform.location[2],);
    
        if(gameMode === GameMode.NORMAL){
            if (razdaljaDoRecepta < 1.5) {
                gameMode = GameMode.INTERACTION_RECEPT;
                prikazRecepta.style.display = "block";
            } 
            else if (distance < 1.5) {

             //men se zdi 1.5 kr okej
                gameMode = GameMode.INTERACTION_OMARA;
                if(playerMesh){playerMesh.visible=false;} //playerja naj se NE vidi, if je samo zato ker je lahko playerMesh==NULL
                omaraSpotLight.enabled = true;
                console.log("Vstop v INTERACTION_OMARA!");
                cameraTransform.transformType = TransformType.LookAt; //"kamero zelimo usmeriti proti doloceni tocki"
                //                                                  kamera:       gor/dol             blizu/dalec
                // tukej je specificna gled ena omaro narejeno!
                cameraTransform.location = vec3.fromValues(cubePosition[0], cubePosition[1] + 0.75, cubePosition[2]+5);//doloci kje se kamera nahaja
                cameraTransform.target = vec3.fromValues(cubePosition[0], cubePosition[1] + 0.75, cubePosition[2]);
                cameraTransform.up = vec3.fromValues(0, 1, 0);
            }else if(distance_lonec < 2){ //ali pa ustopimo v pogled na lonec
                gameMode = GameMode.INTERACTION_LONEC;
                if(playerMesh){playerMesh.visible=false;} //playerja naj se NE vidi, if je samo zato ker je lahko playerMesh==NULL
                console.log("Vstop v INTERACTION_LONEC!");
                cameraTransform.transformType = TransformType.LookAt; //"kamero zelimo usmeriti proti doloceni tocki"
                //                                                  kamera:       gor/dol             blizu/dalec
                cameraTransform.location = vec3.fromValues(lonecPosition[0], lonecPosition[1] + 0.75, lonecPosition[2]+5);//doloci kje se kamera nahaja
                cameraTransform.target = vec3.fromValues(lonecPosition[0], lonecPosition[1] + 0.75, lonecPosition[2]);
                cameraTransform.up = vec3.fromValues(0, 1, 0);
            }else{
                console.log("predalec od kocke!");
            }
        }else{
            prikazRecepta.style.display = "none";
            gameMode = GameMode.NORMAL;
            if(playerMesh){playerMesh.visible=true;} //playerja naj SE vidi, if je samo zato ker je lahko playerMesh==NULL
            omaraSpotLight.enabled = false;
            console.log("vrnitev v NORMAL!");
        }
    }


    computeTransforms(scene);

    //local->world->view->clip->ndc
    if(gameMode === GameMode.INTERACTION_OMARA && input.justClicked() && camera && cameraTransform && cubeTransform){
        // 1. INVERZNA PROJEKCIJSKA MATRIKA, inverseProjection naredi clip->view
        /*
        pri ray castingu poznamo polozaj klika na zaslonu, zelimo ugotoviti v katero smer
        v 3D prostoru ta klik kaze. to je ravno obratni postopek tega, ko pri izrisovanju
        poznamo polozaj objekta v 3D prostoru in zelimo ugotoviti kjer se pojavi na zaslonu
        ->zato rabimo inverzno projekcijsko matriko
        */
        const projectionMatrix = camera.perspectiveProjection; 
        const inverseProjection = mat4.create();
        if(!mat4.invert(inverseProjection, projectionMatrix)){throw new Error("Projekcijske matrike ni mogoce invertirati.");} //ta vrstica tudi izracuna inverz!
    
        // 2. INVERZNA POGLEDNA MATRIKA, inverseViewMatrix naredi view -> world
        // Pri TransformType.LookAt je viewMatrix ze pogledna matrika
        const inverseViewMatrix = mat4.create();
        if(!cameraTransform.viewMatrix){throw new Error("Kamera nima pogledne matrike.");}
        if(!mat4.invert(inverseViewMatrix, cameraTransform.viewMatrix)){throw new Error("Pogledne matrike ni mogoce invertirati.");}
    
        // 3. NDC -> VIEW, iz 2D polozaja na zaslonu zelimo dobit 3D tocko v k.s. kamere (view)
        //WebGPU uporablja globino NDC v obmocju [0, 1]
        const pointNDC = vec4.fromValues(input.getMouseX(), input.getMouseY(), 1, 1); //x,y polozaja zaslona normalizirana na [-1,1], z=1 ker je far plane (z izbiro z=1 izberem eno tocko v zarku), w=1 ker je homogena koordinata
        //tocko pretvorim iz ndc v view koordinate:
        const pointView = vec4.create();
        vec4.transformMat4(pointView, pointNDC, inverseProjection);
    
        // Perspektivno deljenje
        if(Math.abs(pointView[3]) < 0.000001){throw new Error("Perspektivno deljenje ni mogoce.");} //safety measure da nebi delili z 0 
        pointView[0] /= pointView[3];
        pointView[1] /= pointView[3];
        pointView[2] /= pointView[3];
        pointView[3] = 1;
        
        //pointView je zdaj 3D tocka na oddaljeni ravnini kamere (far plane) skozi katero poteka zarek nasega klika! ta tocka je v k.s. kamere view!

        // 4. VIEW -> WORLD, sedaj bomo pointView pretvorili v k.s. sveta, s pomocjo inverseViewMatrix ker dela tocno to:
        const pointWorld = vec4.create();
        vec4.transformMat4(pointWorld, pointView, inverseViewMatrix);
        //console.log("Tocka v WORLD:", ...pointWorld);
    
        // 5. IZRACUN ZARKA V WORLD, sedaj zelim dobiti vektor ki poteka iz kamere do tocke pointWorld (te ki seka far plane)
        const pointWorld3 = vec3.fromValues(pointWorld[0], pointWorld[1], pointWorld[2]); //vec4->vec3
    
        // izhodisce zarka O=polozaj kamere v WORLD
        const cameraPosition = vec3.create();
        mat4.getTranslation(cameraPosition, inverseViewMatrix);
    
        // smer zarka D = normalize(Pworld - O)... P=tocka na zarku ki smo jo zgoraj izracunale iz klika
        const rayDirection = vec3.create();
        vec3.subtract(rayDirection, pointWorld3, cameraPosition);
        vec3.normalize(rayDirection, rayDirection); //normaliziram samo zato da bo dolzina=1, smer se itak ne spremeni
        //console.log("Smer zarka WORLD:", ...rayDirection);
    
        // 6. PRETVORBA ZARKA WORLD -> LOCAL, zato ker je lazje v teh koordinatah izracunat presek zarka s kocko (kasneje omaro)
        //cubeTransform.worldMatrix pretvarja local->word, mi zelimo ravno obratno zato naredimo inverz
        const inverseCubeMatrix = mat4.create(); 
        if(!mat4.invert(inverseCubeMatrix, cubeTransform.worldMatrix)){throw new Error("Matrike kocke ni mogoce invertirati.");}
    
        //izhodisce zarka v lokalnem koordinatnem sistemu kocke
        const rayOriginLocal = vec3.create();
        vec3.transformMat4(rayOriginLocal, cameraPosition, inverseCubeMatrix); //inverseCubeMatrix pretvarja iz world->local, dobimo lokalno izhodisce zarka!

        // smer zarka v lokalnem koordinatnem sistemu kocke
        // w=0, ker je smerni vektor in translacija nanj ne vpliva
        const rayDirection4 = vec4.fromValues(rayDirection[0], rayDirection[1], rayDirection[2], 0); //vec3->vec4
        const rayDirectionLocal4 = vec4.create();
        vec4.transformMat4(rayDirectionLocal4, rayDirection4, inverseCubeMatrix); //rayDirectionLocal4=smer zarka v local koordinatah
        const rayDirectionLocal = vec3.fromValues(rayDirectionLocal4[0], rayDirectionLocal4[1], rayDirectionLocal4[2]); //vec4->vec3
        //console.log("Smer zarka LOCAL:", ...rayDirectionLocal);

        /*
        rayOriginLocal=izhodisce zarka O, v koordinatah kocke
        rayDirectionLocal=smer zarka D, v koordinatah kocke
        zato lahko zarek zapisem kot P(t)=O+t*D
        
        7. PRESECISCE S SPREDNJO PLOSKVIJO KOCKE
        Trenutni Collider ima lokalne meje [-1, 1]
        predpostavimo da je sprednja ploskev pri local=1 saj ima kocka local koordinate [-1,1]
        zaenkrat preverjamo ali se zarek seka z neskoncno ravnino z=1!!! ni se omejeno na kocko
        */
        //const frontZ = 1;
        const frontZ = 0.2155;
        if(Math.abs(rayDirectionLocal[2]) > 0.000001){ //preverimo ali je zarek vzporeden z ravnino, preverjamo z komponento, 
                                                       //ce Dz=0 se zarek sploh ne premiko po osi z! zato ne more preckati ravnine z=1 lahko pa v njej ze lezi
                                                       //preveriti moramo seveda zato da ne bomo delili z 0     
            //ker vemo da Pz(t)=Oz+t*Dz in da Pz(t)=1 ker z=1, lahko t izrazimo: t=(1-Oz)/Dz VSE SAMO ZA z KOORDINATO!
            const t = (frontZ - rayOriginLocal[2]) / rayDirectionLocal[2]; // izracun parametra t, frontZ==1 poglej 5 vrstic gor
            //console.log("Izracunan t:", t);
    
            //presecisce mora biti pred izhodiscem zarka!
            if(t >= 0){
                // P(t)=O+t*D, sedaj racunamo celotno tocko P!
                const tD = vec3.create();
                vec3.scale(tD, rayDirectionLocal, t);
                const P = vec3.create();
                vec3.add(P, rayOriginLocal, tD);
                //console.log("Presecisce LOCAL:", ...P);
    
                // 8. PREVERJANJE MEJA SPREDNJE PLOSKVE
                //kocka ima lokalne koordinate [-1,1] ker ze vemo Pz=1, preverimo se x in y koordinato:
                //if(P[0] >= -1 && P[0] <= 1 && P[1] >= -1 && P[1] <= 1){
                if(P[0] >= -0.75 && P[0] <= 0.75 && P[1] >= 0 && P[1] <= 1.5){ 
                    // zarek je zadel sprednjo ploskev kocke!!

                    // 9. DOLOCANJE POLJA V MREZI 4 x 4, sedaj vemo da je zarek padeu v sprednjo stran kocke
                    // pretvorba lokalnih koordinat iz [-1, 1] v [0, 1], samo zato ker je lazje
                    // x: 0=levi rob, 1=desni rob, y: 0=zgornji rob!, 1=spodnji rob
                    //const u = (P[0] + 1) / 2; tako je blo prej ker je blo normalizirano (ker kocka)
                    //const v = (1 - P[1]) / 2;
                    const u = (P[0] + 0.75) / 1.5;
                    const v = (1.5 - P[1]) / 1.5;
    
                    //izracun stolpca in vrstice, oba sta na intervalu [0,1], vsako koordinato zelimo razdeliti na 4 enako 
                    //velike dele stiri samo zato ker sam nareidla 4x4 grid.
                    const stolpec = Math.min(2, Math.floor(u * 3));
                    const vrstica = Math.min(2, Math.floor(v * 3));
                    
                    //ker imamo ix stolpca in vrstice tocno vemo katera sestavina je izbrana
                    const ime = omara[vrstica][stolpec];
                    //dodale sem se da iste sestavine ne more vec pobrati ce je ze v loncu!!
                    if(!sestavine.includes(ime) && !sestavineVLoncu.includes(ime)){
                        sestavine.push(ime); //nocemo da se sestavine podvajajo
                        posodobiSeznam(ime);
                    } else {
                        prikaziSporocilo("Ta predmet je že izbran!"); //vrži sporočilo
                    }

                    // Stevilka polja od 0 do 15
                    const slot = vrstica * 3 + stolpec; //izracun pravilne celice grida
    
                    //console.log("Vrstica:", vrstica);
                    //console.log("Stolpec:", stolpec);
                    console.log("Izbrano polje:", slot);
                    console.log("sestavina:", ime);
    
                }else{
                    console.log("Klik izven kocke");
                }
    
            }else{
                console.log("Presecisce je za kamero");
            }
        }else{
            console.log("Zarek je vzporeden s sprednjo ploskvijo");
        }
    }

    //ce player pritisne "space" naj se pokaze velik inventar
    if(input.justPressed("Space")){
        if(celotenInventar.style.display === "none"){
            posodobiVelikInventar(); //izpis vseh pobranih sestavin
            inventar.remove(); //pobrisemo mini inventar zacasno, dokler se ne vrnemo nazaj
            celotenInventar.style.display = "grid";
        }else{
            document.body.appendChild(inventar);
            celotenInventar.style.display = "none";
        }
    }

    // ce igralec pritisne X, izpraznimo inventar
    if(input.justPressed("KeyX")){
        sestavine.length=0;
        stevecSestavin=0;
        posodobiVelikInventar();
        izprazniMiniInventar();
        izprazniVelikInventar();
    }
    //za merjenje časa
    if (zacetekMerjenja !== null) {
        const sekunde = (performance.now() - zacetekMerjenja) / 1000;
        prikazCasa.textContent = `Čas: ${Math.floor(sekunde)} s`;
    }

    computeSkins(scene);
    updateBuffers(renderState, scene);
    //izrisi
    render(renderState, scene);

    //pobrisi
    input.endFrame();
    requestAnimationFrame(update);

    /*
    animateScene(scene, dt);
    //dodano za premikanje igralca
    movePlayer(scene, input, dt);
    //sledenje čarovnici
    if (cameraEntity && player) {
        followPlayer(cameraEntity, player);
    }
    //followPlayer(cameraEntity, player);

    computeTransforms(scene);
    computeSkins(scene);
    updateBuffers(renderState, scene);
    render(renderState, scene);

    requestAnimationFrame(update);
    */
}

requestAnimationFrame(update);