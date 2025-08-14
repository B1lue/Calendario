import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Appointment, 
  AppointmentFormData, 
  AppointmentStatus, 
  APPOINTMENT_STATUS_LABELS 
} from '@shared/calendar';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: AppointmentFormData) => void;
  appointment?: Appointment | null;
  defaultDate?: string;
}

export function AppointmentModal({
  isOpen,
  onClose,
  onSave,
  appointment,
  defaultDate,
}: AppointmentModalProps) {
  const [formData, setFormData] = useState<AppointmentFormData>({
    clientName: '',
    date: defaultDate || new Date().toISOString().split('T')[0],
    time: '',
    status: 'pending',
    observations: '',
  });

  useEffect(() => {
    if (appointment) {
      setFormData({
        clientName: appointment.clientName,
        date: appointment.date,
        time: appointment.time,
        status: appointment.status,
        observations: appointment.observations || '',
      });
    } else if (defaultDate) {
      setFormData(prev => ({
        ...prev,
        date: defaultDate,
        clientName: '',
        time: '',
        status: 'pending',
        observations: '',
      }));
    }
  }, [appointment, defaultDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientName.trim() || !formData.time.trim()) {
      return;
    }
    onSave(formData);
    onClose();
  };

  const handleClose = () => {
    setFormData({
      clientName: '',
      date: defaultDate || new Date().toISOString().split('T')[0],
      time: '',
      status: 'pending',
      observations: '',
    });
    onClose();
  };

  const isValid = formData.clientName.trim() && formData.time.trim();

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {appointment ? 'Editar Consulta' : 'Nova Consulta'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="clientName">Nome do Cliente *</Label>
            <Input
              id="clientName"
              value={formData.clientName}
              onChange={(e) => setFormData(prev => ({ ...prev, clientName: e.target.value }))}
              placeholder="Digite o nome do cliente"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Data *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="time">Horário *</Label>
              <Input
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value: AppointmentStatus) => 
                setFormData(prev => ({ ...prev, status: value }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(APPOINTMENT_STATUS_LABELS) as AppointmentStatus[]).map((status) => (
                  <SelectItem key={status} value={status}>
                    <div className="flex items-center gap-2">
                      <div 
                        className={`w-3 h-3 rounded-full ${
                          status === 'confirmed' ? 'bg-calendar-confirmed' :
                          status === 'pending' ? 'bg-calendar-pending' :
                          'bg-calendar-cancelled'
                        }`}
                      />
                      {APPOINTMENT_STATUS_LABELS[status]}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="observations">Observações</Label>
            <Textarea
              id="observations"
              value={formData.observations}
              onChange={(e) => setFormData(prev => ({ ...prev, observations: e.target.value }))}
              placeholder="Observações adicionais sobre a consulta..."
              rows={3}
            />
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="bg-gray-100 text-gray-700 hover:bg-gray-200"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={!isValid}
              className="bg-calendar-confirmed hover:bg-calendar-confirmed/90 text-white"
            >
              {appointment ? 'Salvar Alterações' : 'Criar Consulta'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
