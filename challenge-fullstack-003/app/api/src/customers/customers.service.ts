import { Injectable } from '@nestjs/common';
import { db } from '../db';
import { customers } from '../db/schema';

@Injectable()
export class CustomersService {
  async findAll() {
    return db.select().from(customers);
  }
}