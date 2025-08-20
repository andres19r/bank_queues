export interface Ticket {
  id: string;
  ticket_number: number;
  service_start_at?: Date;
  service_end_at?: Date;
  handleAtDesk?: string; // Escritorio 1,
  handleAt?: Date;
  desk_id?: string;
  status: string; // default: waiting
  waiting_time_seconds?: number,
  service_time_seconds?: number,
  total_time_seconds?: number,
  priority: number; // def: 1
  customer_type: string; // def: regular
  service_type: string; // def: inquiry
}
