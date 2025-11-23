import { GoogleGenAI } from "@google/genai";

// Helper to convert Blob to Base64
export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const generateVideo = async (
  imageFile: File, 
  prompt: string
): Promise<string> => {
  const hasKey = await (window as any).aistudio.hasSelectedApiKey();
  if (!hasKey) {
    await (window as any).aistudio.openSelectKey();
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const base64Image = await blobToBase64(imageFile);

  try {
    console.log("Attempting real Veo generation...");

    // 1. Attempt Video Generation (Veo Model)
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt, 
      image: {
        imageBytes: base64Image,
        mimeType: imageFile.type,
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    console.log("Veo Operation started:", operation);
    
    let attempts = 0;
    while (!operation.done && attempts < 30) {
      await new Promise(resolve => setTimeout(resolve, 3000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
      attempts++;
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    if (!videoUri) {
      throw new Error("Generation complete but no video URI returned.");
    }

    return `${videoUri}&key=${process.env.API_KEY}`;

  } catch (error: any) {
    console.warn("Veo API unavailable or failed. Switching to AI Real-Motion Engine.", error);
    
    // FALLBACK: AI REAL-MOTION ENGINE (Stop Motion)
    // We generate a sequence of frames to create ACTUAL movement (limbs, head, mouth), not just camera pans.
    try {
      console.log("Generating multi-frame motion sequence...");
      
      // We generate 3 distinct frames representing the flow of time/action
      // Frame 1: Initial action start
      // Frame 2: Peak action
      // Frame 3: Action follow-through
      
      const framesToGenerate = [
        `Frame 1 (Start): The subject starts to ${prompt}. Keep character identity consistent with input image.`,
        `Frame 2 (Middle): The subject is actively ${prompt}. Moving hands/body/face realistically.`,
        `Frame 3 (End): The subject completes the motion of ${prompt}. Dynamic pose.`
      ];

      // Run generations in parallel for speed
      const framePromises = framesToGenerate.map(async (framePrompt) => {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [
              {
                inlineData: {
                  data: base64Image,
                  mimeType: imageFile.type,
                },
              },
              {
                text: `Create a photorealistic movie frame based on this person. ${framePrompt}. Ensure the background and lighting match the original.`,
              },
            ],
          },
        });
        
        // Extract image data
        const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        return part?.inlineData?.data || null;
      });

      const results = await Promise.all(framePromises);
      const validFrames = results.filter(f => f !== null) as string[];

      if (validFrames.length > 0) {
        // We prepend the original image as the start frame for smoothness
        const finalSequence = [base64Image, ...validFrames];
        
        // Return a special protocol string containing the JSON array of frames
        return `STOP_MOTION::${JSON.stringify(finalSequence)}`;
      }

      throw new Error("Motion generation failed.");
    } catch (fallbackError) {
      console.error("Critical failure in video generation", fallbackError);
      throw new Error("Unable to generate video. Please try a different prompt or check API Key permissions.");
    }
  }
};

export const generateImage = async (
  imageFile: File,
  prompt: string
): Promise<string> => {
  try {
    const hasKey = await (window as any).aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await (window as any).aistudio.openSelectKey();
    }
    
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const base64Image = await blobToBase64(imageFile);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: imageFile.type,
            },
          },
          {
            text: `Generate a new image based on this input and the following prompt: ${prompt}`,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64EncodeString = part.inlineData.data;
        return `data:image/png;base64,${base64EncodeString}`;
      }
    }
    
    throw new Error("No image generated.");
  } catch (error: any) {
    console.error("Gemini Image Error:", error);
    if (error.message && error.message.includes("Requested entity was not found")) {
       await (window as any).aistudio.openSelectKey();
       throw new Error("Access Denied: Please select a valid API Key.");
    }
    throw error;
  }
};