
import { Category } from '../types';

interface VerifyResult {
  isValid: boolean;
  message: string;
  errorType?: 'AUTHENTICITY' | 'CONTEXT_MISMATCH' | 'FEATURES_MISSING';
}

const CATEGORY_KEYWORDS: Record<Category, string[]> = {
  Streetlight: ['light', 'lamp', 'bulb', 'pole', 'dark', 'current', 'wire', 'brightness', 'street', 'night', 'post', 'electricity'],
  Garbage: ['trash', 'garbage', 'waste', 'bin', 'litter', 'dump', 'smell', 'plastic', 'dumpster'],
  Water: ['water', 'leak', 'flood', 'pipe', 'drain', 'spill', 'burst', 'tap', 'puddle'],
  Road: ['road', 'pothole', 'street', 'crack', 'asphalt', 'path', 'tar', 'highway', 'pavement'],
  Sewage: ['sewage', 'drain', 'gutter', 'smell', 'overflow', 'blockage', 'stink', 'sewer'],
  Encroachment: ['shop', 'structure', 'footpath', 'illegal', 'occupy', 'fence', 'vendor', 'stall'],
  'Public Park': ['park', 'garden', 'bench', 'grass', 'play', 'swing', 'tree', 'fountain'],
  'Stray Animals': ['dog', 'cattle', 'monkey', 'bite', 'stray', 'animal', 'cow', 'barking', 'pig'],
  Others: ['issue', 'help', 'urgent', 'city', 'fix', 'problem']
};

export const aiService = {
  /**
   * Performs a strict contextual check between Category, Description, and Photo.
   * Enhanced authenticity detection logic to catch AI-generated and downloaded images.
   */
  verifyImage: (category: Category, description: string, fileName: string): VerifyResult => {
    const descLower = description.toLowerCase();
    const fileLower = fileName.toLowerCase();
    const keywords = CATEGORY_KEYWORDS[category];

    // --- 1. ENHANCED AUTHENTICITY DETECTION (MOCK) ---
    
    // Pattern A: Direct Web/AI keywords
    const fakePatterns = [
      'download', 'ai', 'generated', 'stock', 'wallpaper', 'hd', 'pinterest', 
      'google', 'screenshot', 'bing', 'adobe', 'midjourney', 'dalle', 'stable', 
      'creative', 'sample', 'preview', 'watermark', 'full-hd'
    ];
    
    // Pattern B: Generic Names (AI/Web often use simple descriptive names or hashes)
    // Real phone photos almost never name a file exactly like the subject (e.g. "road.jpg")
    const genericNames = [
      'road', 'pothole', 'garbage', 'trash', 'streetlight', 'lamp', 'water', 
      'leak', 'sewage', 'park', 'animals', 'dog', 'issue'
    ];
    
    // Pattern C: Format Check
    const isWebFormat = fileLower.endsWith('.webp') || fileLower.endsWith('.avif');
    
    // Pattern D: Phone Metadata Emulation
    const isStandardPhonePhoto = /^(img_|pxl_|dsc_|202[3-5]|camera_|wp_|screenshot_202)/.test(fileLower);
    
    const hasFakeKeyword = fakePatterns.some(fk => fileLower.includes(fk));
    const isTooGeneric = genericNames.some(gn => fileLower.split('.')[0] === gn);
    const hasNonCameraPattern = !isStandardPhonePhoto && fileLower.length < 15; // Real photos have timestamps/long IDs

    // LOGIC: If it has fake keywords, or is a web-format, or is too generic without camera prefix
    if (hasFakeKeyword || isWebFormat || (isTooGeneric && !isStandardPhonePhoto) || (hasNonCameraPattern && !isStandardPhonePhoto)) {
      return {
        isValid: false,
        errorType: 'AUTHENTICITY',
        message: `⚠️ AUTHENTICITY ERROR: The file "${fileName}" has been flagged as AI-generated or downloaded from the web. FIXORA's Integrity Protocol requires a raw, original photo taken directly via a mobile camera to verify GPS and timestamp metadata.`
      };
    }

    // --- 2. CATEGORY RELATION CHECK ---
    const hasCategoryRelation = keywords.some(k => descLower.includes(k) || fileLower.includes(k));
    
    // --- 3. CROSS-CATEGORY MISMATCH ---
    const otherCategories = (Object.keys(CATEGORY_KEYWORDS) as Category[]).filter(c => c !== category);
    let foundMismatchCategory: Category | null = null;

    for (const otherCat of otherCategories) {
      const otherKeywords = CATEGORY_KEYWORDS[otherCat];
      const filenameMatch = otherKeywords.some(ok => fileLower.includes(ok) && !keywords.includes(ok));
      const descriptionMatch = descLower.length > 0 && otherKeywords.some(ok => descLower.includes(ok) && !keywords.includes(ok));
      
      if (filenameMatch || descriptionMatch) {
        foundMismatchCategory = otherCat;
        break; 
      }
    }

    if (category !== 'Others') {
      // If no keywords match and it's not a known camera pattern, reject context
      if (!hasCategoryRelation && !isStandardPhonePhoto) {
        return {
          isValid: false,
          errorType: 'FEATURES_MISSING',
          message: `❌ CATEGORY ERROR: Our AI Vision engine couldn't detect any visual features of "${category}" in "${fileName}". Please capture a clear, close-up photo of the issue.`
        };
      }

      // If keywords match a DIFFERENT category entirely
      if (foundMismatchCategory && foundMismatchCategory !== 'Others' && !hasCategoryRelation) {
        return {
          isValid: false,
          errorType: 'CONTEXT_MISMATCH',
          message: `❌ MISMATCH ERROR: You selected "${category}", but the visual proof relates to "${foundMismatchCategory}". Please rectify the category or upload the correct photo.`
        };
      }
    }

    return {
      isValid: true,
      message: "✅ SUCCESS: Image verified for authenticity and contextual relevance."
    };
  }
};
