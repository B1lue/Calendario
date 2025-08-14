import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { CalendarDay, Appointment, DAYS_OF_WEEK } from '@shared/calendar';
import { AppointmentCard } from './AppointmentCard';

interface MonthlyCalendarProps {
  currentDate: Date;
  appointments: Appointment[];
  onDayClick: (date: string) => void;
  onAppointmentEdit: (appointment: Appointment) => void;
  onAppointmentDelete: (appointment: Appointment) => void;
  onAppointmentShowDetails: (appointment: Appointment, event: React.MouseEvent) => void;
}

export function MonthlyCalendar({
  currentDate,
  appointments,
  onDayClick,
  onAppointmentEdit,
  onAppointmentDelete,
  onAppointmentShowDetails,
}: MonthlyCalendarProps) {
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Get first day of the month and how many days in the month
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay(); // 0 = Sunday
    
    // Get days from previous month to fill the first week
    const daysFromPrevMonth = startingDayOfWeek;
    const prevMonth = new Date(year, month - 1, 0);
    const daysInPrevMonth = prevMonth.getDate();
    
    // Generate calendar days
    const days: CalendarDay[] = [];
    
    // Previous month days
    for (let i = daysFromPrevMonth - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const date = new Date(year, month - 1, day);
      const dateStr = date.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        dayNumber: day,
        isCurrentMonth: false,
        appointments: appointments.filter(apt => apt.date === dateStr),
      });
    }
    
    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateStr = date.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        dayNumber: day,
        isCurrentMonth: true,
        appointments: appointments.filter(apt => apt.date === dateStr),
      });
    }
    
    // Next month days to complete the grid (42 days = 6 weeks)
    const remainingDays = 42 - days.length;
    for (let day = 1; day <= remainingDays; day++) {
      const date = new Date(year, month + 1, day);
      const dateStr = date.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        dayNumber: day,
        isCurrentMonth: false,
        appointments: appointments.filter(apt => apt.date === dateStr),
      });
    }
    
    // Group days into weeks
    const weeks: CalendarDay[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }
    
    return weeks;
  }, [currentDate, appointments]);

  const today = new Date().toISOString().split('T')[0];

  const handleDayCellClick = (e: React.MouseEvent, date: string) => {
    // Only trigger if clicking on empty area (not on appointments)
    const target = e.target as HTMLElement;
    if (target.classList.contains('day-cell') || target.classList.contains('day-number')) {
      onDayClick(date);
    }
  };

  return (
    <div className="bg-white border border-calendar-grid-border rounded-lg shadow-sm">
      {/* Days of week header */}
      <div className="grid grid-cols-7 bg-calendar-header-bg border-b border-calendar-grid-border">
        {DAYS_OF_WEEK.map((day) => (
          <div
            key={day}
            className="py-3 px-4 text-sm font-medium text-gray-700 text-center"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7">
        {calendarDays.map((week, weekIndex) =>
          week.map((day, dayIndex) => (
            <div
              key={`${weekIndex}-${dayIndex}`}
              onClick={(e) => day.isCurrentMonth && handleDayCellClick(e, day.date)}
              className={cn(
                'min-h-[120px] border-r border-b border-calendar-grid-border p-2 transition-colors relative day-cell cursor-pointer',
                'hover:border-calendar-hover-blue',
                !day.isCurrentMonth && 'bg-gray-50/50 text-gray-400 cursor-default',
                day.date === today && 'bg-blue-50',
                dayIndex === 6 && 'border-r-0', // Remove right border from last column
                weekIndex === calendarDays.length - 1 && 'border-b-0' // Remove bottom border from last row
              )}
            >
              {/* Day number */}
              <div className="flex justify-end mb-1 day-number">
                <span
                  className={cn(
                    'text-sm font-medium day-number',
                    day.date === today && 'bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs'
                  )}
                >
                  {day.dayNumber}
                </span>
              </div>

              {/* Appointments */}
              <div className="space-y-1 appointments-container">
                {day.appointments.slice(0, 3).map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    isCompact
                    onEdit={onAppointmentEdit}
                    onDelete={onAppointmentDelete}
                    onShowDetails={onAppointmentShowDetails}
                  />
                ))}

                {day.appointments.length > 3 && (
                  <div className="text-xs text-gray-500 font-medium px-1 more-appointments">
                    +{day.appointments.length - 3} mais
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
