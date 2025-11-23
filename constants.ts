import { Creator, DemoItem } from './types';

export const APP_NAME = "SrushSidTriv Vision Studio";
export const TAGLINE = "Three minds. One motion.";

export const CREATORS: Creator[] = [
  {
    name: "Srushti Bankar",
    role: "Final Year Student - B.Tech AI & DS",
    email: "srushtibankar17@gamil.com",
    instagram: "srush_17_",
    image: "" // No image, will use initials
  },
  {
    name: "Siddhi Mohite",
    role: "Final Year Student - B.Tech AI & DS",
    email: "siddhi.mohite@example.com", 
    image: "" // No image, will use initials
  },
  {
    name: "Triveni Nalawade",
    role: "Final Year Student - B.Tech AI & DS",
    email: "triveni.nalawade@example.com", 
    image: "" // No image, will use initials
  }
];

export const DEMO_ITEMS: DemoItem[] = [
  {
    id: '1',
    title: "Portrait Animation",
    prompt: "Make the girl smile and wave gently at the camera, photorealistic, 4k.",
    imageUrl: "https://picsum.photos/id/64/800/600",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4" 
  },
  {
    id: '2',
    title: "Cinematic Walk",
    prompt: "A cinematic shot of a woman walking down a neon city street, raining, slow motion.",
    imageUrl: "https://picsum.photos/id/338/800/600",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4" 
  },
  {
    id: '3',
    title: "Nature Motion",
    prompt: "Make the leaves rustle in the wind and the waterfall flow naturally.",
    imageUrl: "https://picsum.photos/id/28/800/600",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4" 
  }
];
