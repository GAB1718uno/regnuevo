import dotenv from 'dotenv';
import path from 'path';
import Server from './models/server';

dotenv.config({ path: process.env.ENV_PATH || path.resolve(__dirname, '../../.env') });

const server = new Server();

server.listen();
