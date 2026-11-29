import { Users } from 'lucide-react';
import type { Equipment } from '@/types';
import { ALL_EQUIPMENT } from '@/lib/roomFilter';

const EQUIPMENT_LABELS: Record<Equipment, string> = {
  projector: 'Projector',
  whiteboard: 'Whiteboard',
  computers: 'Computers',
  'video-conference': 'Video conference',
};

interface RequirementsFilterProps {
  attendeesStr: string;
  setAttendeesStr: (v: string) => void;
  selectedEquipment: Equipment[];
  setSelectedEquipment: (v: Equipment[]) => void;
  matchCount: number;
  totalCount: number;
}

export function RequirementsFilter({
  attendeesStr,
  setAttendeesStr,
  selectedEquipment,
  setSelectedEquipment,
  matchCount,
  totalCount,
}: RequirementsFilterProps) {
  const toggle = (item: Equipment) => {
    setSelectedEquipment(
      selectedEquipment.includes(item)
        ? selectedEquipment.filter((e) => e !== item)
        : [...selectedEquipment, item],
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Filter by requirements</h2>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Attendees</label>
          <div className="relative">
            <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="number"
              min={0}
              value={attendeesStr}
              onChange={(e) => setAttendeesStr(e.target.value)}
              placeholder="Any"
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-600">Equipment</span>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {ALL_EQUIPMENT.map((item) => (
              <label
                key={item}
                className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600"
              >
                <input
                  type="checkbox"
                  checked={selectedEquipment.includes(item)}
                  onChange={() => toggle(item)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-200"
                />
                {EQUIPMENT_LABELS[item]}
              </label>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        {matchCount} of {totalCount} rooms match
      </p>
    </div>
  );
}
