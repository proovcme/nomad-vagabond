import { paintTerrainPixels } from './islandGenerator.js';

self.onmessage = ({data:{id, options, samples, size}}) => {
  try {
    const pixels = paintTerrainPixels(options, samples, size);
    self.postMessage({id, pixels}, [pixels.buffer]);
  } catch (error) {
    self.postMessage({id, error:error.message});
  }
};
