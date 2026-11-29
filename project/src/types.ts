export type Equipment = 'projector' | 'whiteboard' | 'computers' | 'video-conference';

export interface Booking {
  id: string;
  roomId: string;
  start: number; // minutes from 00:00
  end: number;   // minutes from 00:00
  owner: string;
}

export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  blocked: boolean;
  equipment: Equipment[];
}
