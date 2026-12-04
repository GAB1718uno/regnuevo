"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const server_1 = __importDefault(require("./models/server"));
dotenv_1.default.config({ path: process.env.ENV_PATH || path_1.default.resolve(__dirname, '../../.env') });
const server = new server_1.default();
server.listen();
//# sourceMappingURL=app.js.map