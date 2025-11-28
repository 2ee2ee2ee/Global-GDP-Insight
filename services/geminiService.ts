import { 
  GoogleGenAI, 
  GenerateContentResponse,
  Chat,
  Type,
  Modality,
  LiveServerMessage
} from "@google/genai";

// Ensure API Key exists
const API_KEY = process.env.API_KEY || '';

class GeminiService {
  private ai: GoogleGenAI;
  private chatSession: Chat | null = null;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: API_KEY });
  }

  // 1. Text Chat (Gemini 3 Pro)
  async initChat(systemInstruction?: string) {
    this.chatSession = this.ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: systemInstruction || "You are an expert global economist assistant. Use the provided context about countries and GDP to answer questions.",
        thinkingConfig: { thinkingBudget: 1024 } 
      }
    });
  }

  async sendMessage(message: string): Promise<string> {
    if (!this.chatSession) await this.initChat();
    
    // Check for "Search" intent to use Grounding
    if (message.toLowerCase().includes("current") || message.toLowerCase().includes("news") || message.toLowerCase().includes("search")) {
        // One-off request for grounded search
        const response = await this.ai.models.generateContent({
            model: 'gemini-2.5-flash', // Flash for speed with tools
            contents: message,
            config: {
                tools: [{ googleSearch: {} }]
            }
        });
        
        // Append grounding chunks if available
        let text = response.text || "";
        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (chunks) {
            text += "\n\nSources:\n" + chunks.map((c: any) => c.web?.uri).filter(Boolean).join("\n");
        }
        return text;
    }

    // Standard Chat
    try {
      const response: GenerateContentResponse = await this.chatSession!.sendMessage({ message });
      return response.text || "I couldn't generate a response.";
    } catch (e) {
      console.error(e);
      return "Error communicating with Gemini.";
    }
  }

  // 2. Image Generation (Nano Banana Pro / Gemini 3 Pro Image)
  async generateImage(prompt: string, size: "1K" | "2K" | "4K" = "1K", aspectRatio: string = "1:1"): Promise<string | null> {
    try {
      // Check for paid key for gemini-3-pro-image-preview
      if ((window as any).aistudio && !await (window as any).aistudio.hasSelectedApiKey()) {
          await (window as any).aistudio.openSelectKey();
      }

      // Re-instantiate to use potential new key
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
            parts: [{ text: prompt }]
        },
        config: {
            imageConfig: {
                imageSize: size,
                aspectRatio: aspectRatio
            }
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    } catch (e) {
      console.error("Image Gen Error", e);
      throw e;
    }
  }

  // 3. Image Editing (Gemini 2.5 Flash Image)
  async editImage(base64Image: string, prompt: string): Promise<string | null> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash-image', // Nano Banana
        contents: {
          parts: [
            { inlineData: { mimeType: 'image/png', data: base64Image } },
            { text: prompt }
          ]
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    } catch (e) {
      console.error("Image Edit Error", e);
      return null;
    }
  }

  // 4. Video Generation (Veo)
  async generateVideo(prompt: string, aspectRatio: '16:9' | '9:16' = '16:9'): Promise<string | null> {
    try {
        // Check for paid key
        if ((window as any).aistudio && !await (window as any).aistudio.hasSelectedApiKey()) {
            await (window as any).aistudio.openSelectKey();
        }

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

        let operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: aspectRatio
            }
        });

        // Polling
        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000));
            operation = await ai.operations.getVideosOperation({ operation });
        }

        const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!uri) return null;

        // Fetch actual bytes using current API_KEY
        const vidResponse = await fetch(`${uri}&key=${process.env.API_KEY}`);
        const blob = await vidResponse.blob();
        return URL.createObjectURL(blob);

    } catch (e) {
        console.error("Veo Error", e);
        return null;
    }
  }

  // 5. TTS (Gemini 2.5 Flash TTS)
  async speak(text: string): Promise<AudioBuffer | null> {
    try {
        const response = await this.ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) return null;

        const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
        const binaryString = atob(base64Audio);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        
        return await outputAudioContext.decodeAudioData(bytes.buffer);
    } catch (e) {
        console.error("TTS Error", e);
        return null;
    }
  }

  // 6. Live API Helper
  async connectLive(
    onAudioData: (buffer: AudioBuffer) => void, 
    onClose: () => void
  ): Promise<(blob: any) => void> {
    const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
    let nextStartTime = 0;

    const sessionPromise = this.ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
            onopen: () => console.log("Live Session Open"),
            onmessage: async (message: LiveServerMessage) => {
                const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                if (base64Audio) {
                    const binaryString = atob(base64Audio);
                    const bytes = new Uint8Array(binaryString.length);
                    for(let i=0; i<binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
                    
                    // Simple decode for demonstration (Live API sends PCM)
                    const dataInt16 = new Int16Array(bytes.buffer);
                    const buffer = outputAudioContext.createBuffer(1, dataInt16.length, 24000);
                    const channelData = buffer.getChannelData(0);
                    for (let i = 0; i < dataInt16.length; i++) {
                        channelData[i] = dataInt16[i] / 32768.0;
                    }

                    nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
                    const source = outputAudioContext.createBufferSource();
                    source.buffer = buffer;
                    source.connect(outputAudioContext.destination);
                    source.start(nextStartTime);
                    nextStartTime += buffer.duration;
                    
                    onAudioData(buffer); // Visualizer callback
                }
            },
            onclose: (e) => {
                console.log("Live Closed");
                onClose();
            },
            onerror: (e) => console.error("Live Error", e)
        },
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
            }
        }
    });

    return (pcmBlob: any) => {
        sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
    };
  }
}

export const gemini = new GeminiService();