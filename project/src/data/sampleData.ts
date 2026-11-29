import type { Booking, Room } from '@/types';

export const sampleRooms: Room[] = [
  { id: 'A-101', name: 'A-101', building: 'Arts Building', capacity: 40, blocked: false, equipment: ['projector', 'whiteboard'] },
  { id: 'A-102', name: 'A-102', building: 'Arts Building', capacity: 30, blocked: false, equipment: ['whiteboard'] },
  { id: 'B-201', name: 'B-201', building: 'Business Block', capacity: 60, blocked: true, equipment: ['projector', 'video-conference'] },
  { id: 'C-110', name: 'C-110', building: 'Computer Center', capacity: 25, blocked: false, equipment: ['computers', 'whiteboard'] },
  { id: 'D-301', name: 'D-301', building: 'Design Wing', capacity: 50, blocked: false, equipment: ['projector', 'whiteboard', 'video-conference'] },
];

export const sampleBookings: Booking[] = [
  { id: 'b1', roomId: 'A-101', start: 9 * 60, end: 10 * 60 + 30, owner: 'Dr. Lee' },
  { id: 'b2', roomId: 'A-101', start: 14 * 60, end: 15 * 60, owner: 'Prof. Garcia' },
  { id: 'b3', roomId: 'A-102', start: 11 * 60, end: 12 * 60, owner: 'Dr. Patel' },
  { id: 'b4', roomId: 'C-110', start: 13 * 60, end: 14 * 60, owner: 'Ms. Chen' },
  { id: 'b5', roomId: 'C-110', start: 16 * 60, end: 17 * 60 + 30, owner: 'Mr. Kim' },
  { id: 'b6', roomId: 'D-301', start: 10 * 60, end: 11 * 60, owner: 'Dr. Rivera' },
  { id: 'b7', roomId: 'D-301', start: 13 * 60 + 30, end: 14 * 60 + 30, owner: 'Prof. Wright' },
];
