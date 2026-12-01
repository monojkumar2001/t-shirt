import * as THREE from "three";

/** Mutates a Three.js texture for correct color and filtering. */
export function configureShowroomTexture(
  texture: THREE.Texture,
  anisotropy = 8,
) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
