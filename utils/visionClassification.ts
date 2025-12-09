/**
 * Vision-Based Waste Classification
 * Uses color, saturation, and visual characteristics to classify waste
 * Complements MobileNet for better accuracy on specific waste types
 */

interface ColorAnalysis {
  dominant: string;
  saturation: number;
  brightness: number;
  hue: number;
}

/**
 * Analyze image colors and visual characteristics
 */
export const analyzeImageColors = (imageElement: HTMLImageElement | HTMLCanvasElement): ColorAnalysis => {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');

  ctx.drawImage(imageElement, 0, 0, 100, 100);
  const imageData = ctx.getImageData(0, 0, 100, 100);
  const data = imageData.data;

  // Sample every 10th pixel for performance
  let r = 0, g = 0, b = 0, count = 0;
  for (let i = 0; i < data.length; i += 40) {
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
    count++;
  }

  r = Math.floor(r / count);
  g = Math.floor(g / count);
  b = Math.floor(b / count);

  // Calculate HSB (Hue, Saturation, Brightness)
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  // Brightness (0-100)
  const brightness = Math.round((max / 255) * 100);

  // Saturation (0-100)
  const saturation = max === 0 ? 0 : Math.round((delta / max) * 100);

  // Hue (0-360)
  let hue = 0;
  if (delta !== 0) {
    if (max === r) {
      hue = (60 * (((g - b) / delta) % 6) + 360) % 360;
    } else if (max === g) {
      hue = (60 * ((b - r) / delta + 2) + 360) % 360;
    } else {
      hue = (60 * ((r - g) / delta + 4) + 360) % 360;
    }
  }

  // Determine dominant color by hue
  let dominant = 'gray';
  if (saturation > 20) {
    if (hue < 30 || hue >= 330) dominant = 'red';
    else if (hue < 60) dominant = 'orange';
    else if (hue < 90) dominant = 'yellow';
    else if (hue < 150) dominant = 'green';
    else if (hue < 210) dominant = 'cyan';
    else if (hue < 270) dominant = 'blue';
    else if (hue < 330) dominant = 'magenta';
  } else {
    if (brightness < 33) dominant = 'black';
    else if (brightness < 66) dominant = 'gray';
    else dominant = 'white';
  }

  return { dominant, saturation, brightness, hue };
};

/**
 * Vision-based waste classification
 * Great for items with distinctive colors/patterns
 */
export const classifyByVision = (colorAnalysis: ColorAnalysis): { item: string; confidence: number } => {
  const { dominant, saturation, brightness, hue } = colorAnalysis;

  // Rose/Deep red flower detection: enhanced for full bloom roses and petals
  // Roses range from bright red (hue 0-10°) to deep red/crimson (hue 350-360°)
  // Can be darker than other flowers due to petal layering, so we accept lower brightness
  if ((hue < 30 || hue >= 330) && brightness > 25) {
    // Deep red/crimson roses: very high saturation indicates full, vibrant petals
    if (saturation > 70 && brightness > 40) {
      return { item: 'Rose', confidence: 95 }; // Deep red full bloom rose
    }
    // Medium saturation red = loose petals or slightly faded
    if (saturation > 40 && brightness > 30) {
      return { item: 'RosePetals', confidence: 90 }; // Rose petals (loose)
    }
    // Lower saturation but still red = aged/scattered petals
    if (saturation >= 20 && brightness > 25) {
      return { item: 'RosePetals', confidence: 80 }; // Scattered rose petals
    }
  }

  // Lemon detection: bright yellow (hue 45-65°) with high saturation and brightness
  if (hue >= 40 && hue < 70 && saturation > 50 && brightness > 80) {
    return { item: 'Lemon', confidence: 90 }; // Bright vibrant yellow
  }

  // Marigold detection: bright orange/yellow (hue 30-60°) with high saturation - temple sacred flower
  if (hue >= 30 && hue < 60 && saturation > 60 && brightness > 60) {
    return { item: 'Marigold', confidence: 85 }; // Bright orange/yellow marigolds
  }

  // Coconut/Shell detection: brown/tan/beige with low-medium saturation
  // Coconut shells have earthy tones (hue 20-60°) with muted colors
  if ((hue >= 20 && hue < 60) && saturation < 50 && brightness > 30 && brightness < 75) {
    return { item: 'Coconut', confidence: 85 }; // Brown/tan earthy tones
  }

  // Flower detection: vibrant colors with high saturation
  // Flowers typically have hues in ranges: red (0-30), orange (30-60), yellow (60-90), pink (330-360)
  if (saturation > 50 && brightness > 40) {
    if ((hue < 30 || hue >= 330) && saturation > 60) {
      // Red/pink flowers - very distinctive
      const confidence = saturation > 70 ? 95 : 85; // Very high confidence for deep red roses
      return { item: 'Flower', confidence };
    }
    if (hue >= 70 && hue < 100 && saturation > 55) {
      return { item: 'Flower', confidence: 88 }; // Yellow/orange flowers (not lemon range)
    }
    if (hue >= 100 && hue < 180 && saturation > 60) {
      return { item: 'Leafy', confidence: 82 }; // Green flowers/plants
    }
  }

  // Leafy/Green plants: green dominant with moderate-high saturation
  if (dominant === 'green' && saturation > 40 && brightness > 35) {
    return { item: 'Leafy', confidence: 80 };
  }

  // Plastic: often bright, synthetic colors with medium saturation
  if ((dominant === 'blue' || dominant === 'cyan') && saturation > 40) {
    return { item: 'Plastic', confidence: 70 };
  }

  // Metal: typically low saturation, reflective quality (gray/black)
  if ((dominant === 'gray' || dominant === 'black') && saturation < 30 && brightness > 20) {
    return { item: 'Metal', confidence: 65 };
  }

  // Textile: muted colors but NOT brown/earthy tones
  if (saturation > 20 && saturation < 50 && brightness > 30 && !(hue >= 20 && hue < 60)) {
    return { item: 'Textile', confidence: 60 };
  }

  return { item: 'Others', confidence: 40 };
};

/**
 * Hybrid visual + AI classification
 * Priority: MobileNet for fruits/foods > Vision for structural items
 */
export const hybridVisualClassify = (
  mobileNetResult: { item: string; confidence: number } | null,
  visionResult: { item: string; confidence: number }
): { item: string; confidence: number } => {
  // Fruit/Food items detected by MobileNet - trust it
  const fruitItems = ['Banana', 'Lemon', 'Apple', 'Orange', 'Mango', 'Grapes', 'Pineapple', 'Watermelon', 'Papaya'];
  const isFruit = mobileNetResult && fruitItems.includes(mobileNetResult.item);
  
  // If MobileNet detected a fruit, trust it (fruits are more accurately detected by MobileNet)
  if (isFruit && mobileNetResult!.confidence > 20) {

    return mobileNetResult!;
  }

  // If MobileNet is confident (non-fruit), trust it
  if (mobileNetResult && mobileNetResult.confidence > 60) {
    return mobileNetResult;
  }

  // If vision analysis is very confident, use it (for structural items like flowers/coconut)
  if (visionResult.confidence > 80) {
    return visionResult;
  }

  // Combine both if available
  if (mobileNetResult && mobileNetResult.confidence > 30) {
    const combined = Math.round(
      (mobileNetResult.confidence * 0.6 + visionResult.confidence * 0.4)
    );
    return {
      item: mobileNetResult.confidence > visionResult.confidence 
        ? mobileNetResult.item 
        : visionResult.item,
      confidence: combined
    };
  }

  // Use vision only
  return visionResult;
};
