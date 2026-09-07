import { Injectable } from '@nestjs/common';
import { db } from '../db';
import { technicians } from '../db/schema';

@Injectable()
export class TechniciansService {
  async findAll() {
    return db.select().from(technicians);
  }
}