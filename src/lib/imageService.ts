import { SlideImage } from '../types';

export interface ImageSearchResponse {
  images: SlideImage[];
}

export async function searchImages(query: string): Promise<SlideImage[]> {
  try {
    const keys = require('./db').getUserKeys();
    
    // We send request to our local Next.js API route to avoid CORS and hide keys from client network logs (partially, but header is fine)
    const response = await fetch(`/api/images?query=${encodeURIComponent(query)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-unsplash-key': keys.unsplashKey || '',
        'x-pexels-key': keys.pexelsKey || '',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch images from API');
    }

    const data: ImageSearchResponse = await response.json();
    return data.images;
  } catch (error) {
    console.error('Image search error:', error);
    return [];
  }
}
