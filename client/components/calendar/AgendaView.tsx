import { useMemo, useState } from 'react';
import { 
  Calendar, 
  Clock, 
  Phone, 
  Mail, 
  MapPin, 
  Video,
  Edit2, 
  Check, 
  X, 
  RotateCcw,
  Download,
  Search,
  CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { 
  Appointment, 
  AppointmentStatus, 
  APPOINTMENT_STATUS_LABELS,
  MONTHS_NAMES,
  DAYS_OF_WEEK 
} from '@shared/calendar';

interface AgendaViewProps {
  appointments: Appointment[];
  onAppointmentEdit: (appointment: Appointment) => void;
  onAppointmentDelete: (appointment: Appointment) => void;
  onAppointmentShowDetails: (appointment: Appointment, event: React.MouseEvent) => void;
  onAppointmentStatusChange: (appointmentId: string, status: AppointmentStatus) => void;
  searchQuery?: string;
  statusFilter?: AppointmentStatus | 'all';
}

type PeriodFilter = '7' | '14' | '30' | 'custom';

export function AgendaView({
  appointments,
  onAppointmentEdit,
  onAppointmentDelete,
  onAppointmentShowDetails,
  onAppointmentStatusChange,
  searchQuery = '',
  statusFilter = 'all',
}: AgendaViewProps) {
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('7');
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);
  const [completedAppointments, setCompletedAppointments] = useState<Set<string>>(new Set());

  const filteredAndGroupedAppointments = useMemo(() => {
    const today = new Date();
    const endDate = new Date();
    
    // Calculate end date based on period filter
    switch (periodFilter) {
      case '7':
        endDate.setDate(today.getDate() + 7);
        break;
      case '14':
        endDate.setDate(today.getDate() + 14);
        break;
      case '30':
        endDate.setDate(today.getDate() + 30);
        break;
      default:
        endDate.setDate(today.getDate() + 30);
    }

    // Filter appointments
    let filtered = appointments.filter(appointment => {
      const appointmentDate = new Date(appointment.date);
      const isInDateRange = appointmentDate >= today && appointmentDate <= endDate;
      
      const matchesStatus = statusFilter === 'all' || appointment.status === statusFilter;
      
      const matchesSearch = !localSearchQuery || 
        appointment.clientName.toLowerCase().includes(localSearchQuery.toLowerCase()) ||
        (appointment.observations && appointment.observations.toLowerCase().includes(localSearchQuery.toLowerCase()));

      return isInDateRange && matchesStatus && matchesSearch;
    });

    // Sort by date and time
    filtered.sort((a, b) => {
      const dateCompare = a.date.localeCompare(b.date);
      if (dateCompare !== 0) return dateCompare;
      return a.time.localeCompare(b.time);
    });

    // Group by date
    const grouped: { [date: string]: Appointment[] } = {};
    filtered.forEach(appointment => {
      if (!grouped[appointment.date]) {
        grouped[appointment.date] = [];
      }
      grouped[appointment.date].push(appointment);
    });

    return grouped;
  }, [appointments, periodFilter, statusFilter, localSearchQuery]);

  const formatDateHeader = (dateStr: string) => {
    const date = new Date(dateStr + 'T00:00:00');
    const dayOfWeek = DAYS_OF_WEEK[date.getDay()];
    const dayNumber = date.getDate();
    const month = MONTHS_NAMES[date.getMonth()];
    const year = date.getFullYear();
    
    return `${dayOfWeek}, ${dayNumber} ${month} ${year}`;
  };

  const handleMarkCompleted = (appointmentId: string) => {
    const newCompleted = new Set(completedAppointments);
    if (newCompleted.has(appointmentId)) {
      newCompleted.delete(appointmentId);
    } else {
      newCompleted.add(appointmentId);
    }
    setCompletedAppointments(newCompleted);
  };

  const handleQuickAction = (appointment: Appointment, action: 'confirm' | 'cancel') => {
    const newStatus: AppointmentStatus = action === 'confirm' ? 'confirmed' : 'cancelled';
    onAppointmentStatusChange(appointment.id, newStatus);
  };

  const handleExport = () => {
    // Simple CSV export - in real app, this would be more sophisticated
    const csvContent = Object.entries(filteredAndGroupedAppointments)
      .flatMap(([date, dayAppointments]) => 
        dayAppointments.map(apt => 
          `${date},${apt.time},${apt.clientName},${APPOINTMENT_STATUS_LABELS[apt.status]},${apt.observations || ''}`
        )
      )
      .join('\n');
    
    const header = 'Data,Horário,Cliente,Status,Observações\n';
    const fullCsv = header + csvContent;
    
    const blob = new Blob([fullCsv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'agenda-consultas.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const totalAppointments = Object.values(filteredAndGroupedAppointments).flat().length;

  return (
    <div className="bg-white border border-calendar-grid-border rounded-lg shadow-sm">
      {/* Header with filters */}
      <div className="p-4 border-b border-calendar-grid-border bg-calendar-header-bg">
        <div className="flex items-center gap-4 mb-4">
          <Select value={periodFilter} onValueChange={(value: PeriodFilter) => setPeriodFilter(value)}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Próximos 7 dias</SelectItem>
              <SelectItem value="14">Próximos 14 dias</SelectItem>
              <SelectItem value="30">Próximos 30 dias</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar por nome ou observações..."
              value={localSearchQuery}
              onChange={(e) => setLocalSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <Button
            onClick={handleExport}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Exportar
          </Button>
        </div>

        <div className="text-sm text-gray-600">
          {totalAppointments} consultas encontradas
        </div>
      </div>

      {/* Appointments list */}
      <div className="max-h-[600px] overflow-auto">
        {Object.keys(filteredAndGroupedAppointments).length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>Nenhuma consulta encontrada para o período selecionado.</p>
          </div>
        ) : (
          Object.entries(filteredAndGroupedAppointments).map(([date, dayAppointments]) => (
            <div key={date} className="border-b border-calendar-grid-border last:border-b-0">
              {/* Date header */}
              <div className="sticky top-0 bg-gray-50 px-4 py-2 border-b border-gray-200 z-10">
                <h3 className="font-medium text-gray-900">{formatDateHeader(date)}</h3>
                <p className="text-sm text-gray-500">{dayAppointments.length} consultas</p>
              </div>

              {/* Appointments for this date */}
              <div className="divide-y divide-gray-100">
                {dayAppointments.map((appointment) => {
                  const isCompleted = completedAppointments.has(appointment.id);
                  const statusColors = {
                    confirmed: 'bg-green-100 text-green-800',
                    pending: 'bg-yellow-100 text-yellow-800',
                    cancelled: 'bg-red-100 text-red-800',
                  };

                  return (
                    <div
                      key={appointment.id}
                      className={cn(
                        'p-4 hover:bg-gray-50 transition-colors cursor-pointer',
                        isCompleted && 'opacity-60'
                      )}
                      onClick={(e) => onAppointmentShowDetails(appointment, e)}
                    >
                      <div className="flex items-center gap-4">
                        {/* Completion checkbox */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkCompleted(appointment.id);
                          }}
                          className="text-gray-400 hover:text-green-600"
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                          ) : (
                            <div className="h-5 w-5 border-2 border-gray-300 rounded-full" />
                          )}
                        </button>

                        {/* Time */}
                        <div className="font-mono text-sm font-medium text-gray-700 w-16">
                          {appointment.time}
                        </div>

                        {/* Main content */}
                        <div className="flex-1 min-w-0">
                          <div className={cn(
                            'font-semibold text-gray-900',
                            isCompleted && 'line-through'
                          )}>
                            {appointment.clientName}
                          </div>
                          {appointment.observations && (
                            <div className="text-sm text-gray-600 truncate">
                              {appointment.observations}
                            </div>
                          )}
                          
                          {/* Contact icons */}
                          <div className="flex items-center gap-2 mt-1">
                            {appointment.phone && (
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  window.open(`tel:${appointment.phone}`);
                                }}
                                className="text-gray-400 hover:text-blue-600"
                                title={`Ligar para ${appointment.phone}`}
                              >
                                <Phone className="h-4 w-4" />
                              </button>
                            )}
                            {appointment.email && (
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  window.open(`mailto:${appointment.email}`);
                                }}
                                className="text-gray-400 hover:text-blue-600"
                                title={`Email para ${appointment.email}`}
                              >
                                <Mail className="h-4 w-4" />
                              </button>
                            )}
                            {appointment.isOnline ? (
                              <Video className="h-4 w-4 text-blue-500" title="Consulta online" />
                            ) : appointment.address && (
                              <MapPin className="h-4 w-4 text-gray-500" title="Consulta presencial" />
                            )}
                          </div>
                        </div>

                        {/* Status badge */}
                        <div className={cn(
                          'px-3 py-1 rounded-full text-xs font-medium',
                          statusColors[appointment.status]
                        )}>
                          {APPOINTMENT_STATUS_LABELS[appointment.status]}
                        </div>

                        {/* Quick actions */}
                        <div className="flex items-center gap-1">
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              onAppointmentEdit(appointment);
                            }}
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            title="Editar consulta"
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>

                          {appointment.status === 'pending' && (
                            <>
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleQuickAction(appointment, 'confirm');
                                }}
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-green-600 hover:text-green-700"
                                title="Confirmar consulta"
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleQuickAction(appointment, 'cancel');
                                }}
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                                title="Cancelar consulta"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </>
                          )}

                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              onAppointmentEdit(appointment); // For now, use edit modal for rescheduling
                            }}
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            title="Reagendar consulta"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
