export interface Creator {
  name: string;
  role: string;
  email: string;
  instagram?: string;
  image: string;
}

export interface DemoItem {
  id: string;
  title: string;
  prompt: string;
  imageUrl: string;
  videoUrl: string; // In a real scenario, this would be a path to an asset
}

export enum AppState {
  HOME = 'HOME',
  GENERATOR = 'GENERATOR',
  DEMO_GALLERY = 'DEMO_GALLERY',
  ABOUT = 'ABOUT'
}

export interface VideoGenerationState {
  status: 'idle' | 'uploading' | 'generating' | 'success' | 'error';
  progress?: number;
  resultUrl?: string;
  error?: string;
}
