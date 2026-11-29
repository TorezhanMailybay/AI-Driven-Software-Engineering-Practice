import { useEffect, useMemo, useState } from 'react';
import { Building2, Clock as ClockIcon, CalendarDays } from 'lucide-react';
import { sampleRooms, sampleBookings } from '@/data/sampleData';
import type { Booking, Equipment, Room } from '@/types';
import type { Decision } from '@/lib/availability';
import { nowInMinutes, minutesToLabel, minutesToTimeStr } from '@/lib/time';
import { filterRooms, parseAttendees, resolveSelectedRoom } from '@/lib/roomFilter';
import { previewInterval, checkRequest } from '@/lib/request';
import { CheckForm } from '@/components/CheckForm';
import { ResultBanner } from '@/components/ResultBanner';
import { RoomTimeline } from '@/components/RoomTimeline';
import { RequirementsFilter } from '@/components/RequirementsFilter';
import { EmptyState } from '@/components/EmptyState';
import { RoomGrid } from '@/components/RoomGrid';
import { ExplainPanel } from '@/components/ExplainPanel';

export default function App() {
  const [rooms] = useState<Room[]>(sampleRooms);
  const [bookings] = useState<Booking[]>(sampleBookings); // AC5: never mutated

  const [currentTime, setCurrentTime] = useState(nowInMinutes());

  const [attendeesStr, setAttendeesStr] = useState('');
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment[]>([]);

  const [selectedRoom, setSelectedRoom] = useState(sampleRooms[0].id);
  const [startStr, setStartStr] = useState(minutesToTimeStr(nowInMinutes() + 30));
  const [endStr, setEndStr] = useState(minutesToTimeStr(nowInMinutes() + 90));

  const [checked, setChecked] = useState(false);

  // Live clock — updates every minute so the "now" marker and validation stay accurate
  useEffect(() => {
    const id = setInterval(() => setCurrentTime(nowInMinutes()), 60_000);
    return () => clearInterval(id);
  }, []);

  const visibleRooms = useMemo(
    () => filterRooms(rooms, { attendees: parseAttendees(attendeesStr), equipment: selectedEquipment }),
    [rooms, attendeesStr, selectedEquipment],
  );

  const activeRoom = useMemo<Room | null>(
    () => resolveSelectedRoom(visibleRooms, selectedRoom),
    [visibleRooms, selectedRoom],
  );

  const requestInterval = useMemo(
    () => previewInterval(startStr, endStr, currentTime),
    [startStr, endStr, currentTime],
  );

  const decision: Decision | null = useMemo(
    () => (checked && activeRoom ? checkRequest(startStr, endStr, activeRoom, bookings, currentTime) : null),
    [checked, activeRoom, startStr, endStr, bookings, currentTime],
  );

  const handleCheck = () => {
    if (!activeRoom) return;
    setChecked(true);
  };

  const handleReset = () => {
    setChecked(false);
    const base = nowInMinutes() + 30;
    setStartStr(minutesToTimeStr(base));
    setEndStr(minutesToTimeStr(base + 60));
  };

  const handleClearFilters = () => {
    setAttendeesStr('');
    setSelectedEquipment([]);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-5 sm:px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800 sm:text-xl">Smart Campus Room Availability Checker</h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              Check whether a room is free for your requested time slot.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Current time banner */}
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 shadow-sm">
          <ClockIcon className="h-4 w-4 text-blue-600" />
          <span>Current time: <span className="font-semibold text-slate-800">{minutesToLabel(currentTime)}</span></span>
          <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-slate-400">
            <CalendarDays className="h-3.5 w-3.5" />
            Today's schedule
          </span>
        </div>

        {/* Requirements filter */}
        <RequirementsFilter
          attendeesStr={attendeesStr}
          setAttendeesStr={setAttendeesStr}
          selectedEquipment={selectedEquipment}
          setSelectedEquipment={setSelectedEquipment}
          matchCount={visibleRooms.length}
          totalCount={rooms.length}
        />

        {visibleRooms.length === 0 ? (
          <EmptyState onClear={handleClearFilters} />
        ) : (
          <>
            {/* Form */}
            <div className="mt-6">
              <CheckForm
                rooms={visibleRooms}
                selectedRoom={activeRoom?.id ?? ''}
                setSelectedRoom={setSelectedRoom}
                startStr={startStr}
                setStartStr={(v) => {
                  setStartStr(v);
                  setChecked(false);
                }}
                endStr={endStr}
                setEndStr={(v) => {
                  setEndStr(v);
                  setChecked(false);
                }}
                onCheck={handleCheck}
                onReset={handleReset}
              />
            </div>

            {/* Result (AC5) */}
            <div className="mt-4">
              <ResultBanner decision={decision} />
              {decision && activeRoom && (
                <ExplainPanel
                  decision={decision}
                  roomLabel={activeRoom.name}
                  startTime={startStr}
                  endTime={endStr}
                />
              )}
            </div>

            {/* Timeline for selected room */}
            {activeRoom && (
              <div className="mt-6">
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                  {activeRoom.name} — today's bookings
                </h2>
                <RoomTimeline
                  room={activeRoom}
                  bookings={bookings}
                  requestInterval={requestInterval}
                  currentTime={currentTime}
                />
              </div>
            )}

            {/* Matching rooms overview */}
            <RoomGrid
              rooms={visibleRooms}
              bookings={bookings}
              activeRoomId={activeRoom?.id ?? ''}
              requestInterval={requestInterval}
              currentTime={currentTime}
            />
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-4 text-center text-xs text-slate-400 sm:px-6">
          Smart Campus Room Availability Checker &middot; Fictional sample data for demonstration
        </div>
      </footer>
    </div>
  );
}
