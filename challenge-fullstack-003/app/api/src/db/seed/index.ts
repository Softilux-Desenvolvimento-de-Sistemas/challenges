import 'dotenv/config';
import { db } from '../index';
import { customers, technicians, serviceOrders, serviceOrderItems } from '../schema';
import customersData from './customers.json';
import techniciansData from './technicians.json';
import serviceOrdersData from './service-orders.json';

async function seedCustomers() {
  await db.insert(customers).values(customersData);
  console.log(`${customersData.length} clientes inseridos.`);
}

async function seedTechnicians() {
  await db.insert(technicians).values(techniciansData);
  console.log(`${techniciansData.length} técnicos inseridos.`);
}

async function seedServiceOrders() {
  for (const order of serviceOrdersData) {
    const { items, ...orderWithoutItems } = order;

    await db.insert(serviceOrders).values(orderWithoutItems);

    if (items.length > 0) {
      const itemsToInsert = items.map((item) => ({
        ...item,
        serviceOrderId: order.id,
      }));

      await db.insert(serviceOrderItems).values(itemsToInsert);
    }
  }

  console.log(`${serviceOrdersData.length} ordens de serviço inseridas.`);
}

async function main() {
  await seedCustomers();
  await seedTechnicians();
  await seedServiceOrders();
}

main();