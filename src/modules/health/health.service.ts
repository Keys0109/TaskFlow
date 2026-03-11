import { Injectable } from '@nestjs/common';
import { Connection } from 'mongoose';
import { InjectConnection } from '@nestjs/mongoose';

@Injectable()
export class HealthService {
    constructor(@InjectConnection() private readonly connection: Connection) { }

    getHealth() {
        const dbState = this.connection.readyState;
        const dbStatus = ['disconnected', 'connected', 'connecting', 'disconnecting'];

        return {
            status: 'ok',
            uptime: process.uptime(),
            database: dbStatus[dbState] || 'unknown',
            timestamp: new Date().toISOString(),
        };
    }
}
