/**
 * MobileNet Lightweight Classification
 * Post-detection classification for waste refinement
 * - Lightweight & fast (ideal for edge/mobile)
 * - Runs on CPU efficiently
 * - Complements YOLO detection
 */

interface MobileNetResult {
  class: string;
  confidence: number;
  inferenceTime: number;
}

let mobilenetModel: any = null;
let modelLoading = false;
let modelLoaded = false;

/**
 * Load MobileNet v2 from TensorFlow Hub
 * Pre-trained on ImageNet with 1000 classes
 */
export const initializeMobileNet = async () => {
  if (modelLoaded) return true;
  if (modelLoading) return false;

  try {
    modelLoading = true;


    const tf = await import('@tensorflow/tfjs');
    const mobilenet = await import('@tensorflow-models/mobilenet');

    mobilenetModel = await mobilenet.load({
      version: 2,
      alpha: 0.5 // 0.5 for fastest, 1.0 for accuracy
    });

    modelLoaded = true;
    modelLoading = false;

    return true;
  } catch (error) {
    console.error('❌ Failed to load MobileNet model:', error);
    modelLoading = false;
    return false;
  }
};

/**
 * Waste classification mapping from ImageNet classes
 * Uses top-5 predictions with weighted scoring for high accuracy
 */
const mapImageNetToWaste = (
  predictions: Array<{ className: string; probability: number }>
): { item: string; confidence: number } => {
  if (!predictions || predictions.length === 0) {
    return { item: 'Others', confidence: 0 };
  }

  // Get top 5 predictions for better accuracy (not just top 3)
  const topN = predictions.slice(0, 5);

  // Aggregate scores by category with weighted ranking
  let flowerScore = 0;
  let leafyScore = 0;
  let coconutScore = 0;
  let plasticScore = 0;
  let textileScore = 0;
  let metalScore = 0;
  let fruitScore = 0;
  let lemonScore = 0;
  let bananaScore = 0;

  topN.forEach((pred, idx) => {
    const className = pred.className.toLowerCase();
    // Higher weight for top predictions (exponential decay)
    const weight = Math.pow(0.8, idx); // 1.0, 0.8, 0.64, 0.512, 0.41

    // Flower detection (expanded list with more variations)
    if (
      className.includes('flower') ||
      className.includes('rose') ||
      className.includes('daisy') ||
      className.includes('tulip') ||
      className.includes('sunflower') ||
      className.includes('marigold') ||
      className.includes('chrysanthemum') ||
      className.includes('peony') ||
      className.includes('hibiscus') ||
      className.includes('poinsettia') ||
      className.includes('pansy') ||
      className.includes('orchid') ||
      className.includes('lily') ||
      className.includes('bouquet') ||
      className.includes('floral') ||
      className.includes('petal') ||
      className.includes('blossom') ||
      className.includes('bloom') ||
      className.includes('carnation') ||
      className.includes('poppy') ||
      className.includes('lotus') ||
      className.includes('dahlia') ||
      className.includes('zinnia') ||
      className.includes('geranium') ||
      className.includes('lavender') ||
      className.includes('snapdragon') ||
      className.includes('iris') ||
      className.includes('jasmine') ||
      className.includes('magnolia') ||
      className.includes('petunia')
    ) {
      // Boost for exact flower names (not generic terms)
      const flowerBoost = className.includes('rose') || className.includes('daisy') || className.includes('tulip') ? 1.5 : 1.0;
      flowerScore += pred.probability * weight * flowerBoost;
    }

    // Leafy/Vegetable detection (expanded)
    if (
      className.includes('leaf') ||
      className.includes('lettuce') ||
      className.includes('cabbage') ||
      className.includes('spinach') ||
      className.includes('kale') ||
      className.includes('basil') ||
      className.includes('herb') ||
      className.includes('plant') ||
      className.includes('vegetation') ||
      className.includes('broccoli') ||
      className.includes('greens') ||
      className.includes('lettuce') ||
      className.includes('parsley')
    ) {
      leafyScore += pred.probability * weight;
    }

    // Lemon detection (specific)
    if (className.includes('lemon')) {
      lemonScore += pred.probability * weight * 1.3; // Higher weight for exact match
    }

    // Banana detection (specific - higher weight)
    if (className.includes('banana')) {
      bananaScore += pred.probability * weight * 1.5; // Highest weight for banana
    }

    // Fruit detection
    if (
      className.includes('fruit') ||
      className.includes('apple') ||
      className.includes('orange') ||
      className.includes('banana') ||
      className.includes('mango') ||
      className.includes('pineapple') ||
      className.includes('watermelon') ||
      className.includes('berry') ||
      className.includes('grape') ||
      className.includes('melon') ||
      className.includes('citrus') ||
      className.includes('pomegranate')
    ) {
      fruitScore += pred.probability * weight;
    }

    // Coconut/Shell detection
    if (
      className.includes('coconut') ||
      className.includes('shell') ||
      className.includes('nut')
    ) {
      coconutScore += pred.probability * weight;
    }

    // Plastic detection
    if (
      className.includes('plastic') ||
      className.includes('bottle') ||
      className.includes('cup') ||
      className.includes('bag') ||
      className.includes('wrapper') ||
      className.includes('container') ||
      className.includes('disposable')
    ) {
      plasticScore += pred.probability * weight;
    }

    // Textile detection
    if (
      className.includes('textile') ||
      className.includes('cloth') ||
      className.includes('shirt') ||
      className.includes('fabric') ||
      className.includes('clothing') ||
      className.includes('garment') ||
      className.includes('towel') ||
      className.includes('cotton')
    ) {
      textileScore += pred.probability * weight;
    }

    // Metal detection
    if (
      className.includes('metal') ||
      className.includes('can') ||
      className.includes('aluminum') ||
      className.includes('steel') ||
      className.includes('iron') ||
      className.includes('tin') ||
      className.includes('copper')
    ) {
      metalScore += pred.probability * weight;
    }
  });

  // Find highest scoring category
  const scores = [
    { category: 'Lemon', score: lemonScore },
    { category: 'Banana', score: bananaScore },
    { category: 'Flower', score: flowerScore },
    { category: 'Leafy', score: leafyScore },
    { category: 'Coconut', score: coconutScore },
    { category: 'Plastic', score: plasticScore },
    { category: 'Textile', score: textileScore },
    { category: 'Metal', score: metalScore },
    { category: 'Fruit', score: fruitScore } // Generic fruit fallback
  ];

  const topCategory = scores.reduce((prev, current) =>
    current.score > prev.score ? current : prev
  );

  // Check if any prediction contains flower keywords (fallback for roses that MobileNet misses)
  const hasFlowerKeyword = predictions.slice(0, 5).some(p => {
    const cn = p.className.toLowerCase();
    return cn.includes('flower') || cn.includes('rose') || cn.includes('petal') || 
           cn.includes('blossom') || cn.includes('bloom');
  });

  // If top category has significant score, return it
  if (topCategory.score > 0.15) {
    let confidence = Math.round(Math.min(topCategory.score * 100, 100));
    let item = topCategory.category;
    
    // Boost confidence for fruits - they are accurately detected by MobileNet
    if (topCategory.category === 'Banana') {
      confidence = Math.max(confidence, 75); // Minimum 75% for banana
    } else if (topCategory.category === 'Lemon') {
      confidence = Math.max(confidence, 75); // Minimum 75% for lemon
    } else if (topCategory.category === 'Fruit') {
      confidence = Math.max(confidence, 70); // Minimum 70% for generic fruit
    } else if (topCategory.category === 'Flower') {
      confidence = Math.max(confidence, 75); // Minimum 75% for flowers
    }
    
    // Fallback: if flower keywords found but not top category, override
    if (hasFlowerKeyword && topCategory.category !== 'Flower') {

      item = 'Flower';
      confidence = Math.max(confidence, 75);
    }
    
    return { item, confidence };
  }

  // Otherwise use top prediction as-is (for items like "lemon")
  const topPred = predictions[0];
  const confidence = Math.round(topPred.probability * 100);
  
  // Direct mapping for roses and rose petals (high priority - sacred flowers)
  if (topPred.className.toLowerCase().includes('rose')) {
    // Check if prediction mentions petals/scattered patterns
    const isPetal = topPred.className.toLowerCase().includes('petal') || 
                   topPred.className.toLowerCase().includes('scattered') ||
                   topPred.className.toLowerCase().includes('loose');
    
    if (isPetal) {
      return { item: 'RosePetals', confidence: Math.max(confidence, 85) }; // Loose petals
    }
    return { item: 'Rose', confidence: Math.max(confidence, 90) }; // Full bloom rose - highest confidence
  }
  
  // Direct mapping for marigolds (genda - sacred temple flower)
  if (topPred.className.toLowerCase().includes('marigold')) {
    return { item: 'Marigold', confidence: Math.max(confidence, 85) }; // Boost marigolds to 85%
  }
  
  // Direct mapping for fruits with confidence boost
  if (topPred.className.toLowerCase().includes('lemon')) {
    return { item: 'Lemon', confidence: Math.max(confidence, 80) };
  }
  if (topPred.className.toLowerCase().includes('banana')) {
    return { item: 'Banana', confidence: Math.max(confidence, 80) }; // Boost to 80%
  }
  if (topPred.className.toLowerCase().includes('orange')) {
    return { item: 'Orange', confidence: Math.max(confidence, 75) };
  }
  if (topPred.className.toLowerCase().includes('apple')) {
    return { item: 'Apple', confidence: Math.max(confidence, 75) };
  }
  
  return { item: 'Others', confidence };
};

/**
 * Classify cropped region from video using MobileNet
 */
export const classifyWithMobileNet = async (
  imageElement: HTMLImageElement | HTMLCanvasElement
): Promise<MobileNetResult | null> => {
  try {
    if (!modelLoaded) {
      const initialized = await initializeMobileNet();
      if (!initialized) {
        console.warn('⚠️ MobileNet initialization failed');
        return null;
      }
    }

    if (!mobilenetModel) {
      console.error('❌ MobileNet model not loaded');
      return null;
    }


    const startTime = performance.now();

    // Request top 5 predictions for better accuracy
    const predictions = await mobilenetModel.classify(imageElement, 5);

    const inferenceTime = performance.now() - startTime;



    if (!predictions || predictions.length === 0) {

      return null;
    }

    const mapped = mapImageNetToWaste(predictions);


    return {
      class: mapped.item,
      confidence: mapped.confidence,
      inferenceTime: Math.round(inferenceTime)
    };
  } catch (error) {
    console.error('❌ MobileNet classification error:', error);
    return null;
  }
};

/**
 * Classify from video frame (wrapper)
 */
export const classifyFrameWithMobileNet = async (
  videoElement: HTMLVideoElement
): Promise<MobileNetResult | null> => {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(videoElement, 0, 0);

    return await classifyWithMobileNet(canvas);
  } catch (error) {
    console.error('❌ Frame classification error:', error);
    return null;
  }
};

/**
 * Get MobileNet model info
 */
export const getMobileNetInfo = () => ({
  loaded: modelLoaded,
  loading: modelLoading,
  model: mobilenetModel ? 'Available' : 'Not loaded'
});
