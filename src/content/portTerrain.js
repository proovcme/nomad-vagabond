// The town models were authored on smaller ellipses. Their buildings keep
// those dimensions while the surrounding ground extends beyond the town.
export const portTerrain = {
  dover: {
    coastModelRadii: [102, 66],
    terrain: { style: 'industrial', radiusX: 228, radiusZ: 78, topY: 1.6, depth: 88, cliffRelief: .45 },
  },
  boulogne: {
    coastModelRadii: [118, 87],
    terrain: { style: 'forest', radiusX: 242, radiusZ: 109, depth: 105, cliffRelief: .45, millFields: true, river: true },
  },
};
