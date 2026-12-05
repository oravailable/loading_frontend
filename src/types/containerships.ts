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
  is_creator?: 0 | 1;
  is_liked?: 0 | 1;
}

export interface CapacityRange { min: number; max: number }

export interface ContainershipAttribute {
  id: number;
  name: string;
  value: string;
  unit: string;
}
