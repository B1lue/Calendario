import { Edit2, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Appointment, APPOINTMENT_STATUS_COLORS } from '@shared/calendar';

interface AppointmentCardProps {
  appointment: Appointment;
  isCompact?: boolean;
  onEdit?: (appointment: Appointment) => void;
  onDelete?: (appointment: Appointment) => void;
  onShowDetails?: (appointment: Appointment, event: React.MouseEvent) => void;
}

export function AppointmentCard({
  appointment,
  isCompact = true,
  onEdit,
  onDelete,
  onShowDetails,
}: AppointmentCardProps) {
  const statusClasses = APPOINTMENT_STATUS_COLORS[appointment.status];

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit?.(appointment);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(appointment);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent bubbling to day cell
    if (isCompact && onShowDetails) {
      onShowDetails(appointment, e);
    } else {
      onEdit?.(appointment);
    }
  };

  return (
    <div
      className={cn(
        'group relative rounded-sm p-1.5 mb-1 cursor-pointer transition-shadow hover:shadow-md event-card',
        statusClasses,
        isCompact ? 'text-xs' : 'text-sm'
      )}
      onClick={handleCardClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <div className="font-medium truncate event-title">
            {appointment.time} – {appointment.clientName}
          </div>
        </div>
        
        {!isCompact && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
            <button
              onClick={handleEdit}
              className="p-1 rounded hover:bg-black/10 transition-colors"
            >
              <Edit2 className="h-3 w-3" />
            </button>
            <button
              onClick={handleDelete}
              className="p-1 rounded hover:bg-black/10 transition-colors"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
      
      {!isCompact && appointment.observations && (
        <div className="mt-1 text-xs opacity-75 truncate">
          {appointment.observations}
        </div>
      )}
    </div>
  );
}
