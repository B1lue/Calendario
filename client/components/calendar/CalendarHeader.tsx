import { ChevronLeft, ChevronRight, Plus, Search, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { MONTHS_NAMES, AppointmentStatus, APPOINTMENT_STATUS_LABELS } from '@shared/calendar';

interface CalendarHeaderProps {
  currentDate: Date;
  viewMode: 'week' | 'month' | 'agenda';
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  onViewModeChange: (mode: 'week' | 'month' | 'agenda') => void;
  onAddAppointment: () => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  statusFilter?: AppointmentStatus | 'all';
  onStatusFilterChange?: (status: AppointmentStatus | 'all') => void;
  typeFilter?: 'all' | 'online' | 'presential';
  onTypeFilterChange?: (type: 'all' | 'online' | 'presential') => void;
}

export function CalendarHeader({
  currentDate,
  viewMode,
  onPreviousMonth,
  onNextMonth,
  onToday,
  onViewModeChange,
  onAddAppointment,
  searchQuery = '',
  onSearchChange,
  statusFilter = 'all',
  onStatusFilterChange,
  typeFilter = 'all',
  onTypeFilterChange,
}: CalendarHeaderProps) {
  const currentMonth = MONTHS_NAMES[currentDate.getMonth()];
  const currentYear = currentDate.getFullYear();

  return (
    <header className="bg-white border-b border-calendar-grid-border shadow-sm h-[60px] flex items-center justify-between px-6">
      {/* Left side - Navigation and date */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={onToday}
          className="bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200 rounded-md"
        >
          Hoje
        </Button>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onPreviousMonth}
            className="h-8 w-8 hover:bg-gray-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={onNextMonth}
            className="h-8 w-8 hover:bg-gray-100"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <h1 className="text-xl font-bold text-gray-900">
          {currentMonth} {currentYear}
        </h1>
      </div>

      {/* Right side - View mode and add button */}
      <div className="flex items-center gap-4">
        <div className="flex bg-gray-100 rounded-md p-1">
          {(['week', 'month', 'agenda'] as const).map((mode) => (
            <Button
              key={mode}
              variant="ghost"
              size="sm"
              onClick={() => onViewModeChange(mode)}
              className={cn(
                'text-sm font-medium transition-colors',
                viewMode === mode
                  ? 'bg-green-100 text-green-800 hover:bg-green-100'
                  : 'text-gray-600 hover:bg-gray-200'
              )}
            >
              {mode === 'week' && 'Semana'}
              {mode === 'month' && 'Mês'}
              {mode === 'agenda' && 'Agenda'}
            </Button>
          ))}
        </div>

        <Button
          onClick={onAddAppointment}
          size="icon"
          className="bg-calendar-confirmed hover:bg-calendar-confirmed/90 text-white rounded-full h-10 w-10"
        >
          <Plus className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
}
