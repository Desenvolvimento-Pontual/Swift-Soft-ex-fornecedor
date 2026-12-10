"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const express_1 = require("express");
const app_module_1 = require("./app.module");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("./prisma/prisma.service");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, { bufferLogs: true });
    app.useGlobalPipes(new common_1.ValidationPipe({ whitelist: true, transform: true }));
    const config = app.get(config_1.ConfigService);
    const port = config.get('PORT', 3020);
    const maxMb = config.get('MAX_FILE_SIZE_MB', 600);
    app.use((0, express_1.json)({ limit: `${maxMb}mb` }));
    app.use((0, express_1.urlencoded)({ extended: true, limit: `${maxMb}mb` }));
    const prisma = app.get(prisma_service_1.PrismaService);
    await prisma.enableShutdownHooks(app);
    await app.listen(port);
    console.log(`Storage up on http://localhost:${port}`);
}
bootstrap();
//# sourceMappingURL=main.js.map