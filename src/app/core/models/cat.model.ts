export interface Cat {
  id: string;
  url: string;
  width: number;
  height: number;
  breeds?: Breed[] | string[];
  categories?: string[];
}

export interface Breed {
  id: string;
  name: string;
  description: string;
  origin: string;
  life_span: string;
  temperament: string;
  weight: Weight;
  wikipedia_url?: string;
  reference_image_id?: string;
}

export interface Weight {
  imperial: string;
  metric: string;
}

export interface CatApiResponse {
  success: boolean;
  data: Cat[];
  total?: number;
  timestamp?: string;
}