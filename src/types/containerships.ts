export interface Containership {
  id: number;
  name: string;
  ship_type: string;
  short_description: string;
  capacity: number;
  draft: number;
  image_url: string;
  video_url: string;
  likes_count: number;
  status: 'published';
}

export interface CapacityRange { min: number; max: number }
