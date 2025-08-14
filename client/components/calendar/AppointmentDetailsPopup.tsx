import { useEffect, useRef, useState } from 'react';
import { 
  X, 
  Clock, 
  Calendar, 
  MessageSquare, 
  Phone, 
  Mail, 
  MapPin, 
  Video,
  Edit2, 
  Trash2, 
  RotateCcw 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { 
  Appointment, 
  APPOINTMENT_STATUS_LABELS, 
  APPOINTMENT_STATUS_COLORS,
  DAYS_OF_WEEK,
  MONTHS_NAMES 
} from '@shared/calendar';

interface AppointmentDetailsPopupProps {
  appointment: Appointment;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (appointment: Appointment) => void;
  onDelete: (appointment: Appointment) => void;
  onReschedule: (appointment: Appointment) => void;
  position: { x: number; y: number };
}

export function AppointmentDetailsPopup({
  appointment,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onReschedule,
  position,
}: AppointmentDetailsPopupProps) {
  const popupRef = useRef<HTMLDivElement>(null);
  const [adjustedPosition, setAdjustedPosition] = useState(position);

  useEffect(() => {
    if (!isOpen || !popupRef.current) return;

    const popup = popupRef.current;
    const rect = popup.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let newX = position.x;
    let newY = position.y;

    // Adjust horizontal position if popup would go off screen
    if (position.x + 400 > viewportWidth) {
      newX = position.x - 400 - 20; // Position to the left with some margin
    }

    // Adjust vertical position if popup would go off screen
    if (position.y + rect.height > viewportHeight) {
      newY = position.y - rect.height - 20; // Position above with some margin
    }

    // Ensure popup doesn't go above the top of the screen
    if (newY < 20) {
      newY = 20;
    }

    setAdjustedPosition({ x: newX, y: newY });
  }, [isOpen, position]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Format the date for display
  const appointmentDate = new Date(appointment.date + 'T00:00:00');
  const dayOfWeek = DAYS_OF_WEEK[appointmentDate.getDay()];
  const dayNumber = appointmentDate.getDate();
  const month = MONTHS_NAMES[appointmentDate.getMonth()];
  const year = appointmentDate.getFullYear();
  const formattedTime = appointment.time.replace(':', 'h');

  const statusClasses = APPOINTMENT_STATUS_COLORS[appointment.status];

  const handleEdit = () => {
    onEdit(appointment);
    onClose();
  };

  const handleDelete = () => {
    if (confirm('Tem certeza que deseja excluir esta consulta?')) {
      onDelete(appointment);
      onClose();
    }
  };

  const handleReschedule = () => {
    onReschedule(appointment);
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" />
      
      {/* Popup */}
      <div
        ref={popupRef}
        className="fixed z-50 w-[400px] bg-white rounded-[10px] shadow-xl border border-gray-200 animate-in fade-in-0 zoom-in-95 duration-200"
        style={{
          left: adjustedPosition.x,
          top: adjustedPosition.y,
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b border-gray-100">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900 leading-tight">
              {formattedTime} – {appointment.clientName}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">
                {dayOfWeek}, {dayNumber} de {month} de {year} – {formattedTime}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="ml-3 p-1 rounded-md hover:bg-gray-100 transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Status */}
          <div className="flex items-center gap-2">
            <div className={cn('px-3 py-1 rounded-full text-sm font-medium', statusClasses)}>
              {APPOINTMENT_STATUS_LABELS[appointment.status]}
            </div>
          </div>

          {/* Observations */}
          {appointment.observations && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Observações</span>
              </div>
              <p className="text-sm text-gray-600 pl-6">{appointment.observations}</p>
            </div>
          )}

          {/* Contact Information */}
          <div className="space-y-3">
            {appointment.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-600">{appointment.phone}</span>
              </div>
            )}

            {appointment.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-600">{appointment.email}</span>
              </div>
            )}

            {appointment.isOnline && appointment.meetingLink ? (
              <div className="flex items-center gap-2">
                <Video className="h-4 w-4 text-gray-500" />
                <a 
                  href={appointment.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-800 underline"
                >
                  Link da videochamada
                </a>
              </div>
            ) : appointment.address && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-600">{appointment.address}</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 p-4 border-t border-gray-100">
          <Button
            onClick={handleEdit}
            size="sm"
            className="bg-calendar-confirmed hover:bg-calendar-confirmed/90 text-white"
          >
            <Edit2 className="h-4 w-4 mr-2" />
            Editar
          </Button>

          <Button
            onClick={handleReschedule}
            size="sm"
            variant="outline"
            className="border-blue-200 text-blue-600 hover:bg-blue-50"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reagendar
          </Button>

          <Button
            onClick={handleDelete}
            size="sm"
            variant="outline"
            className="border-red-200 text-red-600 hover:bg-red-50 ml-auto"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Cancelar
          </Button>
        </div>

        {/* Arrow pointing to the appointment card */}
        <div 
          className="absolute w-0 h-0 border-l-[8px] border-r-[8px] border-t-[8px] border-l-transparent border-r-transparent border-t-white"
          style={{
            bottom: '-8px',
            left: '50%',
            transform: 'translateX(-50%)',
          }}
        />
      </div>
    </>
  );
}
