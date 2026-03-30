export interface Star {
  id: string;
  content: string;
  author_name: string;
  parent_id: string | null;
  lat: number | null;
  lng: number | null;
  x: number;
  y: number;
  is_launched: boolean;
  color: string;
  created_at: string;
  user_id?: string;
}
