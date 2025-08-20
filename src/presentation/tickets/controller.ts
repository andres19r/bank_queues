import { Request, Response } from "express";
import { TicketService } from "../services/ticket.service";

export class TicketController {
  // DI - WssService
  constructor(private readonly ticketService = new TicketService()) {}

  public getTickets = async (req: Request, res: Response) => {
    res.json(this.ticketService.getAllTickets());
  };

  public getLastTicketNumber = async (req: Request, res: Response) => {
    res.json(await this.ticketService.getLastTicketNumber());
  };

  public pendingTickets = async (req: Request, res: Response) => {
    res.json(await this.ticketService.getPendingTickets());
  };

  public createTicket = async (req: Request, res: Response) => {
    res.status(201).json(await this.ticketService.createTicket());
  };

  public drawTicket = async (req: Request, res: Response) => {
    const { desk } = req.params;
    res.json(await this.ticketService.drawTicket(desk));
  };

  public ticketFinished = async (req: Request, res: Response) => {
    const { ticketId } = req.params;

    res.json(await this.ticketService.onFinishedTicket(ticketId));
  };

  public workingOn = async (req: Request, res: Response) => {
    res.json(await this.ticketService.getLastWorkingOnTickets());
  };
}
