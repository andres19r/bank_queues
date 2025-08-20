import { UuidAdapter } from "../../config/uuid.adapter";
import { TicketModel } from "../../data/mongo/models/ticket.model";
import { Ticket } from "../../domain/interfaces/ticket";
import { WssService } from "./wss.service";

export class TicketService {
  constructor(private readonly wssService = WssService.instance) {}

  public async getAllTickets() {
    return await TicketModel.find({});
  }

  public async getPendingTickets() {
    return await TicketModel.find({ status: "waiting" }).exec();
  }

  public async getLastWorkingOnTickets() {
    const lastWorkingOnTickets = await TicketModel.find({status: 'in_service'})
      .sort({ _id: -1 })
      .limit(4)
      .exec();
    return lastWorkingOnTickets;
  }

  public async getLastTicketNumber() {
    const lastTicket = await TicketModel.findOne()
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    return lastTicket ? lastTicket.ticket_number : 0;
  }

  public async createTicket() {
    const ticketNum = (await this.getLastTicketNumber()) || 0;
    const ticket: Ticket = {
      id: UuidAdapter.v4(),
      ticket_number: ticketNum + 1,
      handleAt: undefined,
      handleAtDesk: undefined,
      status: "waiting",
      priority: 1,
      customer_type: "regular",
      service_type: "inquiry",
    };
    const newTicket = await TicketModel.create({ ...ticket });

    this.onTicketNumberChanged();

    return newTicket;
  }

  public async drawTicket(desk: string) {
    const now = new Date();
    const ticket = await TicketModel.findOneAndUpdate(
      { status: "waiting" },
      {
        $set: {
          status: "in_service",
          handleAt: now,
          service_start_at: now,
          handleAtDesk: desk,
        },
      },
      { new: true, sort: { createdAt: 1 } },
    )
      .lean()
      .exec();
    if (!ticket)
      return { status: "error", message: "No hay tickets pendientes" };
    const waitingTime = Math.floor(
      (now.getTime() - ticket.createdAt.getTime()) / 1000,
    );
    await TicketModel.updateOne(
      { _id: ticket._id },
      { $set: { waiting_time_minutes: waitingTime } },
    );

    this.onTicketNumberChanged();
    this.onWorkingOnChanged();

    return {
      status: "ok",
      ticket: { ...ticket, waiting_time_minutes: waitingTime },
    };
  }

  public async onFinishedTicket(num: string) {
    const now = new Date()
    const ticket = await TicketModel.findOneAndUpdate(
      { ticket_number: num },
      { $set: { status: "completed", service_end_at: now } },
    ).lean().exec();

    if (!ticket) return { status: "error", message: "Ticket no encontrado" };

    const serviceTime = Math.floor((now.getTime() - ticket.service_start_at!.getTime()) / 1000)
    const totalTime = serviceTime + ticket.waiting_time_minutes!

    await TicketModel.updateOne(
      { _id: ticket._id },
      { $set: {service_time_minutes: serviceTime, total_time_minutes: totalTime} }
    )
    return { status: "ok" };
  }

  private async onTicketNumberChanged() {
    const pendingTickets = await this.getPendingTickets();
    this.wssService.sendMessage(
      "on-ticket-count-changed",
      pendingTickets.length,
    );
  }

  private async onWorkingOnChanged() {
    const lastWorkingOnTickets = await this.getLastWorkingOnTickets();
    this.wssService.sendMessage("on-working-changed", lastWorkingOnTickets);
  }
}
