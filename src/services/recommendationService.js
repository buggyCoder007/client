/**
 * Recommendation Engine Service
 * Provides product recommendations based on various factors
 */

class RecommendationService {
  /**
   * Get recommended products based on the current product
   * @param {Object} currentProduct - The product being viewed
   * @param {Array} allProducts - Array of all available products
   * @param {number} maxRecommendations - Maximum number of recommendations to return
   * @returns {Array} Array of recommended products
   */
  static getRecommendations(currentProduct, allProducts, maxRecommendations = 4) {
    if (!currentProduct || !allProducts || allProducts.length === 0) {
      return [];
    }

    // Filter out the current product
    const otherProducts = allProducts.filter(product => product._id !== currentProduct._id);
    
    if (otherProducts.length === 0) {
      return [];
    }

    // Calculate recommendation scores for each product
    const scoredProducts = otherProducts.map(product => ({
      ...product,
      recommendationScore: this.calculateRecommendationScore(currentProduct, product)
    }));

    // Sort by recommendation score (highest first)
    const sortedProducts = scoredProducts.sort((a, b) => b.recommendationScore - a.recommendationScore);

    // Return top recommendations
    return sortedProducts.slice(0, maxRecommendations);
  }

  /**
   * Calculate recommendation score between two products
   * @param {Object} currentProduct - The product being viewed
   * @param {Object} candidateProduct - Product to score for recommendation
   * @returns {number} Recommendation score (0-100)
   */
  static calculateRecommendationScore(currentProduct, candidateProduct) {
    let score = 0;
    
    // 1. Name/Category Similarity (40 points)
    score += this.calculateNameSimilarity(currentProduct.name, candidateProduct.name) * 40;
    
    // 2. Price Similarity (30 points)
    score += this.calculatePriceSimilarity(currentProduct.price, candidateProduct.price) * 30;
    
    // 3. Description Similarity (20 points)
    score += this.calculateDescriptionSimilarity(currentProduct.description, candidateProduct.description) * 20;
    
    // 4. Random factor for variety (10 points)
    score += Math.random() * 10;

    return Math.round(score);
  }

  /**
   * Calculate similarity between product names
   * @param {string} name1 - First product name
   * @param {string} name2 - Second product name
   * @returns {number} Similarity score (0-1)
   */
  static calculateNameSimilarity(name1, name2) {
    const words1 = name1.toLowerCase().split(/\s+/);
    const words2 = name2.toLowerCase().split(/\s+/);
    
    // Common clothing/fashion keywords that indicate similar categories
    const categories = ['shirt', 't-shirt', 'jeans', 'jacket', 'dress', 'sweater', 'boots', 'shoes', 'sneakers', 'coat', 'blazer', 'shorts', 'cardigan', 'hoodie', 'watch', 'sunglasses', 'handbag'];
    
    let commonWords = 0;
    let categoryMatch = 0;
    
    // Check for common words
    words1.forEach(word1 => {
      words2.forEach(word2 => {
        if (word1 === word2) {
          commonWords++;
          // Higher weight for category words
          if (categories.includes(word1)) {
            categoryMatch += 2;
          }
        }
      });
    });
    
    // Check for similar categories
    const hasCategory1 = categories.some(cat => name1.toLowerCase().includes(cat));
    const hasCategory2 = categories.some(cat => name2.toLowerCase().includes(cat));
    
    if (hasCategory1 && hasCategory2) {
      const category1 = categories.find(cat => name1.toLowerCase().includes(cat));
      const category2 = categories.find(cat => name2.toLowerCase().includes(cat));
      if (category1 === category2) {
        categoryMatch += 3;
      }
    }
    
    const maxWords = Math.max(words1.length, words2.length);
    return Math.min(1, (commonWords + categoryMatch) / maxWords);
  }

  /**
   * Calculate similarity between product prices
   * @param {number} price1 - First product price
   * @param {number} price2 - Second product price
   * @returns {number} Similarity score (0-1)
   */
  static calculatePriceSimilarity(price1, price2) {
    const priceDiff = Math.abs(price1 - price2);
    const avgPrice = (price1 + price2) / 2;
    const priceRatio = priceDiff / avgPrice;
    
    // Return higher score for similar prices
    return Math.max(0, 1 - priceRatio);
  }

  /**
   * Calculate similarity between product descriptions
   * @param {string} desc1 - First product description
   * @param {string} desc2 - Second product description
   * @returns {number} Similarity score (0-1)
   */
  static calculateDescriptionSimilarity(desc1, desc2) {
    const words1 = desc1.toLowerCase().split(/\s+/);
    const words2 = desc2.toLowerCase().split(/\s+/);
    
    // Keywords that indicate similar style/material
    const styleKeywords = ['cotton', 'leather', 'wool', 'silk', 'denim', 'casual', 'formal', 'vintage', 'classic', 'modern', 'premium', 'comfortable', 'stylish', 'elegant'];
    
    let commonWords = 0;
    let styleMatches = 0;
    
    words1.forEach(word1 => {
      if (words2.includes(word1)) {
        commonWords++;
        if (styleKeywords.includes(word1)) {
          styleMatches += 2;
        }
      }
    });
    
    const maxWords = Math.max(words1.length, words2.length);
    return Math.min(1, (commonWords + styleMatches) / maxWords);
  }

  /**
   * Get trending products (can be enhanced with actual user behavior data)
   * @param {Array} allProducts - Array of all available products
   * @param {number} maxTrending - Maximum number of trending products to return
   * @returns {Array} Array of trending products
   */
  static getTrendingProducts(allProducts, maxTrending = 6) {
    if (!allProducts || allProducts.length === 0) {
      return [];
    }

    // For now, simulate trending based on price range and randomness
    // In a real app, this would be based on user interactions, views, purchases, etc.
    return allProducts
      .filter(product => product.price >= 2000 && product.price <= 15000) // Mid-range products tend to be popular
      .sort(() => Math.random() - 0.5) // Shuffle
      .slice(0, maxTrending);
  }
}

export default RecommendationService;
