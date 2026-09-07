import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { describe, it, beforeAll, afterAll, expect } from 'vitest';

describe('Aplicação (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /customers deve retornar a lista de clientes', async () => {
    const response = await request(app.getHttpServer()).get('/customers');

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  it('GET /service-orders/:id com id inexistente deve retornar 404', async () => {
    const response = await request(app.getHttpServer()).get('/service-orders/os_9999');

    expect(response.status).toBe(404);
  });
});