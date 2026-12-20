// Analytic counterpart of archCloudSeaVertexShader. Its render grid is
// coarser than this sample, so leave a margin around the pressure hull.
export const CLOUD_DECK=-135;
export function cloudTop(p,t,low=false){
  if(low)return CLOUD_DECK;
  return CLOUD_DECK+24*(.65*Math.sin(p.x*.006+p.z*.009-t*.104)
    +.35*Math.sin(p.x*.014-p.z*.006-t*.078));
}
