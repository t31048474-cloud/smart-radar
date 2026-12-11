import { EyeCheckProof } from '../../types';
import { audioService } from '../audio/AudioService';

export interface ScanResult {
  success: boolean;
  label: string;
  confidence: number;
  description: string;
  imageUrl: string;
  matchedKeywords: string[];
}

// Preset visual recognition templates for mock computer vision
const VISION_TEMPLATES = [
  {
    category: 'shopping',
    label: 'Whole Foods Oat Milk & Avocados',
    keywords: ['milk', 'groceries', 'avocado', 'shopping', 'food'],
    confidenceRange: [96.4, 99.2],
    description: 'Item matches grocery barcode #847291 and brand packaging signature.',
    sampleImage: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop&q=80',
  },
  {
    category: 'health',
    label: 'LifeCare Prescription Package #9942',
    keywords: ['medicine', 'pharmacy', 'prescription', 'pills', 'vitamins'],
    confidenceRange: [97.8, 99.6],
    description: 'Tamper-evident seal intact with matching QR prescription code.',
    sampleImage: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80',
  },
  {
    category: 'home',
    label: 'Central Smart Bolt: Locked',
    keywords: ['door', 'lock', 'package', 'porch', 'home', 'thermostat'],
    confidenceRange: [98.2, 99.9],
    description: 'Physical deadbolt rotation verified in vertical locked position.',
    sampleImage: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=600&auto=format&fit=crop&q=80',
  },
  {
    category: 'work',
    label: 'Apex Client NDA Document Pack',
    keywords: ['documents', 'nda', 'office', 'keys', 'paper', 'work'],
    confidenceRange: [95.0, 98.5],
    description: 'Signature lines verified on pages 1 through 6.',
    sampleImage: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=600&auto=format&fit=crop&q=80',
  },
  {
    category: 'default',
    label: 'Object Physical Proximity Verified',
    keywords: [],
    confidenceRange: [94.0, 97.5],
    description: 'Object geometry, timestamp and spatial coordinates verified on-device.',
    sampleImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80',
  }
];

class EyeCheckService {
  private history: EyeCheckProof[] = [];
  private readonly STORAGE_KEY = 'smart_radar_eye_check_proofs_v1';

  constructor() {
    this.loadHistory();
  }

  private loadHistory() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        this.history = JSON.parse(saved);
      } else {
        this.history = [
          {
            id: 'proof-1',
            imageUrl: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=600&auto=format&fit=crop&q=80',
            verifiedAt: '14:41',
            label: 'Central Smart Bolt: Locked',
            confidence: 98.4,
            verifiedBy: 'Alex Rivera',
          }
        ];
        this.saveHistory();
      }
    } catch {
      this.history = [];
    }
  }

  private saveHistory() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.history));
    } catch {
      // Storage save error
    }
  }

  public getHistory(): EyeCheckProof[] {
    return [...this.history];
  }

  public async requestCameraStream(): Promise<MediaStream | null> {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        return await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      } catch {
        return null;
      }
    }
    return null;
  }

  // Simulate on-device neural model inference on camera snapshot
  public async performScan(taskTitle: string, taskCategory?: string): Promise<ScanResult> {
    // Play scanning audio pulse
    audioService.playEyeCheckScan();

    // Match template based on title keywords or category
    const query = taskTitle.toLowerCase();
    let template = VISION_TEMPLATES.find((t) =>
      t.keywords.some((kw) => query.includes(kw)) || t.category === taskCategory
    );

    if (!template) {
      template = VISION_TEMPLATES[VISION_TEMPLATES.length - 1];
    }

    const minConf = template.confidenceRange[0];
    const maxConf = template.confidenceRange[1];
    const confidence = Number((minConf + Math.random() * (maxConf - minConf)).toFixed(1));

    return {
      success: true,
      label: template.label,
      confidence,
      description: template.description,
      imageUrl: template.sampleImage,
      matchedKeywords: template.keywords,
    };
  }

  public saveProof(proof: Omit<EyeCheckProof, 'id'>): EyeCheckProof {
    const newProof: EyeCheckProof = {
      ...proof,
      id: `proof-${Date.now()}`,
    };
    this.history.unshift(newProof);
    this.saveHistory();
    return newProof;
  }
}

export const eyeCheckService = new EyeCheckService();
