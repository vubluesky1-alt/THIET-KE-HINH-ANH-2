
export type DesignType = '2D' | '3D';
export type DesignType2D = 'KV' | 'Flyer' | 'Invitation';
export type DesignType3D = 'Booth' | 'Games' | 'Stage' | 'Photobooth';

export interface InspirationImage {
  base64: string;
  mimeType: string;
}

export interface DesignBrief {
  brand: string;
  targetAudience: {
    age: string;
    gender: string;
    location: string;
  };
  designStyle: string;
  designType: DesignType | '';
  designDetails2D: {
    type: DesignType2D | '';
    size: string;
    shape: string;
  };
  designDetails3D: {
    type: DesignType3D | '';
    length: string;
    width: string;
    height: string;
    depth: string;
    components: {
      backdrop: boolean;
      standee: boolean;
      tvShelf: boolean;
      games: boolean;
      displayShelf: boolean;
      other: boolean;
    };
    otherComponents: string;
    shape: string;
  };
  inspirationImages: InspirationImage[];
}

export interface DesignOption {
  id: number;
  imageUrl: string; // base64 data URL
  prompt: string;
  refinementText: string;
  refinementImage: InspirationImage | null;
}
