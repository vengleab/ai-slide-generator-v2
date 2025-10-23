export interface SlideContent {
  title: string;
  points: string[];
  image_prompt: string;
  imageUrl?: string;
}

declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}
