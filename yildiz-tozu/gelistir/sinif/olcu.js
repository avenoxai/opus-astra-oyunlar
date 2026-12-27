// Dünyanın ölçüleri (metre). Her modül yerini buradan alır.
// Köken: tahta duvarının dibinin ortası. +x sağ, +y yukarı, +z öğrencilere doğru.
import * as THREE from 'three';
export const SINIF = { x0: -4, x1: 4, z0: 0, z1: 9.4, h: 3.3, duvar: 0.35, boyaY: 1.9 };   // boyaY: yağlı boyanın üst sınırı
export const TAHTA = { x0: -2.1, x1: 2.1, y0: 0.86, y1: 2.26, z: 0.04, cerceve: 0.06, cerceveZ: 0.062 };  // yazı yüzeyi z=0.04
export const OLUK = { y: 0.80, z0: 0.04, z1: 0.14 };                                        // tebeşir oluğu (tahtanın altında)
export const PENCERE = { y0: 0.95, y1: 2.75, goz: [[1.6, 3.6], [4.2, 6.2], [6.8, 8.8]] };   // x=-4 duvarında, z aralıkları
// Güneşe doğru birim yön (sınıfın öğleden sonrası). Işık pencerelerden girer, tahtayı ve sıraları yalar.
const az = 35 * Math.PI / 180, yk = 10.5 * Math.PI / 180;
export const GUNES = new THREE.Vector3(-Math.cos(az) * Math.cos(yk), Math.sin(yk), Math.sin(az) * Math.cos(yk));

