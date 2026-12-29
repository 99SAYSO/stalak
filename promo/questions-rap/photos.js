// Les vraies photos d'un film : découpées comme un autocollant (bord blanc, trait noir), posées dans la scène en 3D.
// Chaque photo a son contour dans photos/<nom>.json ; les photographes et les licences sont dans photos/LISEZMOI.md.
import * as THREE from 'three';

/** charge(base, noms) rend { nom: () => un nouvel objet }. L'objet fait 1 de large, centré ; place(px, py) : un pixel de la photo dans l'objet. */
export async function chargePhotos(base, noms) {
  const r = {};
  for (const nom of noms) {
    const d = await (await fetch(`${base}photos/${nom}.json`)).json(), im = new Image(); im.src = `${base}photos/${nom}.jpg`; await im.decode();
    const tx = new THREE.Texture(im); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.needsUpdate = true;
    const s = new THREE.Shape(); for (let i = 0; i < d.bord.length; i += 2) s[i ? 'lineTo' : 'moveTo']((d.bord[i] - d.l / 2) / d.l, (d.h / 2 - d.bord[i + 1]) / d.l);
    const geo = new THREE.ShapeGeometry(s), P = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) + .5, P.getY(i) * d.l / d.h + .5);
    const mat = new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide });
    r[nom] = () => { const g = new THREE.Group(), m = new THREE.Mesh(geo, mat); Object.assign(m.userData, { piece: 'photo-' + nom, perso: true, fin: 1.5 }); g.add(m); g.haut = d.h / d.l; g.place = (px, py) => [(px + d.marge - d.l / 2) / d.l, (d.h / 2 - py - d.marge) / d.l]; return g; };
  }
  return r;
}

/** Des photos entières, posées comme des cartes blanches à bord noir (format 4:5, sans découpe). Rend { nom: () => un objet de 1 de large }. */
export async function chargeCartes(base, noms, ratio = 1.25) {
  const r = {}, dos = new THREE.MeshBasicMaterial({ color: 0xffffff }), { rbox } = await import('../../tools/mascotte3d/decors.js');
  for (const nom of noms) {
    const im = new Image(); im.src = `${base}photos/${nom}.jpg`; await im.decode();
    const tx = new THREE.Texture(im); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.needsUpdate = true; const mat = new THREE.MeshBasicMaterial({ map: tx });
    r[nom] = () => { const g = new THREE.Group(), a = new THREE.Mesh(rbox(1.13, ratio + .13, .05, .05), dos), b = new THREE.Mesh(new THREE.PlaneGeometry(1, ratio), mat); b.position.z = .027; for (const m of [a, b]) { Object.assign(m.userData, { piece: 'carte-' + nom, perso: true, fin: 1.4 }); g.add(m); } return g; };
  }
  return r;
}
