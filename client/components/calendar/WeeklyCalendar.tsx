import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Appointment, DAYS_OF_WEEK } from '@shared/calendar';

interface WeeklyCalendarProps {
  currentDate: Date;
  appointments: Appointment[];
  onTimeSlotClick: (date: string, time: string) => void;
  onAppointmentShowDetails: (appointment: Appointment, event: React.MouseEvent) => void;
  onAppointmentEdit: (appointment: Appointment) => void;
  onAppointmentDelete: (appointment: Appointment) => void;
}

// Generate time slots from 6:00 to 22:00 in 30-minute intervals
const generateTimeSlots = () => {
  const slots: string[] = [];
  for (let hour = 6; hour <= 22; hour++) {
    slots.push(`${hour.toString().padStart(2, '0')}:00`);
    if (hour < 22) {
      slots.push(`${hour.toString().padStart(2, '0')}:30`);
    }
  }
  return slots;
};

const TIME_SLOTS = generateTimeSlots();
const SLOT_HEIGHT = 32; // Height of each 30-minute slot in pixels

export function WeeklyCalendar({
  currentDate,
  appointments,
  onTimeSlotClick,
  onAppointmentShowDetails,
  onAppointmentEdit,
  onAppointmentDelete,
}: WeeklyCalendarProps) {
  const weekDays = useMemo(() => {
    const startOfWeek = new Date(currentDate);
    const dayOfWeek = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      
      days.push({
        date: dateStr,
        dayNumber: date.getDate(),
        dayName: DAYS_OF_WEEK[i],
        monthName: date.toLocaleDateString('pt-BR', { month: 'short' }),
        isToday: dateStr === new Date().toISOString().split('T')[0],
        appointments: appointments.filter(apt => apt.date === dateStr),
      });
    }
    return days;
  }, [currentDate, appointments]);

  const getAppointmentPosition = (appointment: Appointment) => {
    const [hours, minutes] = appointment.time.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes;
    const startMinutes = 6 * 60; // 6:00 AM start time
    const relativeMinutes = totalMinutes - startMinutes;
    const top = (relativeMinutes / 30) * SLOT_HEIGHT;
    
    // Assuming 1-hour appointments by default, can be made configurable
    const duration = 60; // minutes
    const height = (duration / 30) * SLOT_HEIGHT;
    
    return { top, height };
  };

  const getCurrentTimePosition = () => {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const totalMinutes = hours * 60 + minutes;
    const startMinutes = 6 * 60; // 6:00 AM start time
    const relativeMinutes = totalMinutes - startMinutes;
    
    if (relativeMinutes < 0 || relativeMinutes > 16 * 60) return null; // Outside visible hours
    
    return (relativeMinutes / 30) * SLOT_HEIGHT;
  };

  const currentTimeTop = getCurrentTimePosition();
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-white border border-calendar-grid-border rounded-lg shadow-sm overflow-hidden">
      {/* Week header */}
      <div className="grid grid-cols-8 border-b border-calendar-grid-border bg-calendar-header-bg">
        {/* Time column header */}
        <div className="py-4 px-2 text-sm font-medium text-gray-700 border-r border-calendar-grid-border">
          
        </div>
        
        {/* Day headers */}
        {weekDays.map((day) => (
          <div
            key={day.date}
            className={cn(
              'py-4 px-2 text-center border-r border-calendar-grid-border last:border-r-0',
              day.isToday && 'bg-green-50 border-green-200'
            )}
          >
            <div className="text-sm font-medium text-gray-700">{day.dayName}</div>
            <div className={cn(
              'text-lg font-bold mt-1',
              day.isToday ? 'text-green-700' : 'text-gray-900'
            )}>
              {day.dayNumber} {day.monthName}
            </div>
          </div>
        ))}
      </div>

      {/* All-day events row */}
      <div className="grid grid-cols-8 border-b border-calendar-grid-border bg-gray-50 min-h-[48px]">
        <div className="py-2 px-2 text-xs text-gray-500 border-r border-calendar-grid-border">
          Todo dia
        </div>
        {weekDays.map((day) => (
          <div
            key={`allday-${day.date}`}
            className="py-2 px-1 border-r border-calendar-grid-border last:border-r-0 min-h-[44px]"
          >
            {/* All-day events would go here */}
          </div>
        ))}
      </div>

      {/* Time grid */}
      <div className="relative overflow-auto max-h-[600px]">
        <div className="grid grid-cols-8">
          {/* Time column */}
          <div className="border-r border-calendar-grid-border bg-calendar-header-bg">
            {TIME_SLOTS.map((time, index) => (
              <div
                key={time}
                className={cn(
                  'py-1 px-2 text-xs text-gray-600 text-right border-b border-calendar-grid-border',
                  index % 2 === 0 ? 'font-medium' : 'text-gray-400'
                )}
                style={{ height: SLOT_HEIGHT }}
              >
                {index % 2 === 0 ? time : ''}
              </div>
            ))}
          </div>

          {/* Day columns */}
          {weekDays.map((day) => (
            <div
              key={day.date}
              className="relative border-r border-calendar-grid-border last:border-r-0"
            >
              {/* Time slots for this day */}
              {TIME_SLOTS.map((time, timeIndex) => (
                <div
                  key={`${day.date}-${time}`}
                  onClick={() => onTimeSlotClick(day.date, time)}
                  className={cn(
                    'border-b border-calendar-grid-border cursor-pointer hover:bg-blue-50 transition-colors',
                    timeIndex % 2 === 0 ? 'border-gray-200' : 'border-gray-100'
                  )}
                  style={{ height: SLOT_HEIGHT }}
                />
              ))}

              {/* Appointments for this day */}
              {day.appointments.map((appointment) => {
                const { top, height } = getAppointmentPosition(appointment);
                const statusColors = {
                  confirmed: 'bg-calendar-confirmed text-calendar-confirmed-foreground',
                  pending: 'bg-calendar-pending text-calendar-pending-foreground',
                  cancelled: 'bg-calendar-cancelled text-calendar-cancelled-foreground',
                };

                return (
                  <div
                    key={appointment.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onAppointmentShowDetails(appointment, e);
                    }}
                    className={cn(
                      'absolute left-1 right-1 rounded-md p-1 cursor-pointer shadow-sm border border-white/20 z-10',
                      'hover:shadow-md transition-shadow',
                      statusColors[appointment.status]
                    )}
                    style={{
                      top: `${top}px`,
                      height: `${height}px`,
                      minHeight: '24px',
                    }}
                  >
                    <div className="text-xs font-bold">
                      {appointment.time}
                    </div>
                    <div className="text-xs truncate">
                      {appointment.clientName}
                    </div>
                    {appointment.isOnline && (
                      <div className="text-xs">💻</div>
                    )}
                    {!appointment.isOnline && appointment.address && (
                      <div className="text-xs">📍</div>
                    )}
                  </div>
                );
              })}

              {/* Current time indicator */}
              {day.isToday && currentTimeTop !== null && (
                <div
                  className="absolute left-0 right-0 z-20 border-t-2 border-red-500"
                  style={{ top: `${currentTimeTop}px` }}
                >
                  <div className="absolute -left-1 -top-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
