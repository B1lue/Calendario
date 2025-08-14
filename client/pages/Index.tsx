import { useState } from 'react';
import { CalendarHeader } from '@/components/calendar/CalendarHeader';
import { MonthlyCalendar } from '@/components/calendar/MonthlyCalendar';
import { AppointmentModal } from '@/components/calendar/AppointmentModal';
import { AppointmentDetailsPopup } from '@/components/calendar/AppointmentDetailsPopup';
import { Appointment, AppointmentFormData } from '@shared/calendar';

// Mock data for demonstration
const mockAppointments: Appointment[] = [
  {
    id: '1',
    clientName: 'Maria Silva',
    date: '2024-12-15',
    time: '09:00',
    status: 'confirmed',
    observations: 'Primeira consulta - avaliação nutricional',
    phone: '(11) 99999-1234',
    email: 'maria.silva@email.com',
    address: 'Rua das Flores, 123 - São Paulo/SP',
  },
  {
    id: '2',
    clientName: 'João Santos',
    date: '2024-12-15',
    time: '10:30',
    status: 'pending',
    observations: 'Retorno - acompanhamento',
    phone: '(11) 98888-5678',
    email: 'joao.santos@email.com',
    isOnline: true,
    meetingLink: 'https://zoom.us/j/123456789',
  },
  {
    id: '3',
    clientName: 'Ana Costa',
    date: '2024-12-16',
    time: '14:00',
    status: 'cancelled',
    observations: 'Cancelado pelo paciente',
    phone: '(11) 97777-9012',
    email: 'ana.costa@email.com',
  },
  {
    id: '4',
    clientName: 'Carlos Oliveira',
    date: '2024-12-17',
    time: '08:30',
    status: 'confirmed',
    phone: '(11) 96666-3456',
    address: 'Av. Paulista, 1000 - São Paulo/SP',
  },
  {
    id: '5',
    clientName: 'Lucia Mendes',
    date: '2024-12-17',
    time: '11:00',
    status: 'pending',
    email: 'lucia.mendes@email.com',
    isOnline: true,
    meetingLink: 'https://meet.google.com/abc-defg-hij',
  },
  {
    id: '6',
    clientName: 'Roberto Lima',
    date: '2024-12-18',
    time: '15:30',
    status: 'confirmed',
    observations: 'Consulta de seguimento - dieta vegetariana',
    phone: '(11) 95555-7890',
    email: 'roberto.lima@email.com',
    address: 'Rua Augusta, 456 - São Paulo/SP',
  },
];

export default function Index() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'week' | 'month' | 'agenda'>('month');
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [detailsPopup, setDetailsPopup] = useState<{
    appointment: Appointment;
    position: { x: number; y: number };
  } | null>(null);

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleAddAppointment = () => {
    setDetailsPopup(null); // Close details popup first
    setEditingAppointment(null);
    setSelectedDate('');
    setIsModalOpen(true);
  };

  const handleDayClick = (date: string) => {
    setDetailsPopup(null); // Close details popup first
    setSelectedDate(date);
    setEditingAppointment(null);
    setIsModalOpen(true);
  };

  const handleAppointmentEdit = (appointment: Appointment) => {
    setDetailsPopup(null); // Close details popup first
    setEditingAppointment(appointment);
    setSelectedDate('');
    setIsModalOpen(true);
  };

  const handleAppointmentDelete = (appointment: Appointment) => {
    if (confirm('Tem certeza que deseja excluir esta consulta?')) {
      setAppointments(prev => prev.filter(apt => apt.id !== appointment.id));
    }
  };

  const handleAppointmentShowDetails = (appointment: Appointment, event: React.MouseEvent) => {
    setIsModalOpen(false); // Close modal if open
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    setDetailsPopup({
      appointment,
      position: {
        x: rect.left + rect.width / 2,
        y: rect.top - 10, // Position above the card
      },
    });
  };

  const handleCloseDetailsPopup = () => {
    setDetailsPopup(null);
  };

  const handleReschedule = (appointment: Appointment) => {
    setDetailsPopup(null); // Close details popup first
    // For now, open the edit modal with the appointment
    // In a real app, this could open a separate reschedule interface
    setEditingAppointment(appointment);
    setIsModalOpen(true);
  };

  const handleSaveAppointment = (formData: AppointmentFormData) => {
    if (editingAppointment) {
      // Update existing appointment
      setAppointments(prev => prev.map(apt => 
        apt.id === editingAppointment.id 
          ? { ...apt, ...formData }
          : apt
      ));
    } else {
      // Create new appointment
      const newAppointment: Appointment = {
        id: Date.now().toString(),
        ...formData,
      };
      setAppointments(prev => [...prev, newAppointment]);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-[1200px] bg-white shadow-lg">
        <CalendarHeader
          currentDate={currentDate}
          viewMode={viewMode}
          onPreviousMonth={handlePreviousMonth}
          onNextMonth={handleNextMonth}
          onToday={handleToday}
          onViewModeChange={setViewMode}
          onAddAppointment={handleAddAppointment}
        />

        <div className="p-6">
          {viewMode === 'month' && (
            <MonthlyCalendar
              currentDate={currentDate}
              appointments={appointments}
              onDayClick={handleDayClick}
              onAppointmentEdit={handleAppointmentEdit}
              onAppointmentDelete={handleAppointmentDelete}
              onAppointmentShowDetails={handleAppointmentShowDetails}
            />
          )}

          {viewMode === 'week' && (
            <div className="bg-white rounded-lg border border-calendar-grid-border p-8 text-center">
              <h2 className="text-lg font-medium text-gray-600">Visualização Semanal</h2>
              <p className="text-gray-500 mt-2">Em desenvolvimento</p>
            </div>
          )}

          {viewMode === 'agenda' && (
            <div className="bg-white rounded-lg border border-calendar-grid-border p-8 text-center">
              <h2 className="text-lg font-medium text-gray-600">Visualização Agenda</h2>
              <p className="text-gray-500 mt-2">Em desenvolvimento</p>
            </div>
          )}
        </div>

        <AppointmentModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveAppointment}
          appointment={editingAppointment}
          defaultDate={selectedDate}
        />

        {detailsPopup && (
          <AppointmentDetailsPopup
            appointment={detailsPopup.appointment}
            isOpen={true}
            onClose={handleCloseDetailsPopup}
            onEdit={handleAppointmentEdit}
            onDelete={handleAppointmentDelete}
            onReschedule={handleReschedule}
            position={detailsPopup.position}
          />
        )}
      </div>
    </div>
  );
}
