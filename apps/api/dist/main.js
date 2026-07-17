"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.enableCors();
    const webDistPath = (0, node_path_1.join)(__dirname, '../../web/dist');
    if ((0, node_fs_1.existsSync)(webDistPath)) {
        app.useStaticAssets(webDistPath, { index: false });
        const expressApp = app.getHttpAdapter().getInstance();
        expressApp.use((req, res, next) => {
            if (req.path.startsWith('/api/')) {
                next();
                return;
            }
            if (req.path.includes('.')) {
                next();
                return;
            }
            res.sendFile((0, node_path_1.join)(webDistPath, 'index.html'));
        });
        common_1.Logger.log(`Serving frontend from: ${webDistPath}`, 'Bootstrap');
    }
    const port = process.env.PORT ?? 3000;
    await app.listen(port);
    common_1.Logger.log(`Application is running on: http://localhost:${String(port)}`, 'Bootstrap');
}
void bootstrap();
//# sourceMappingURL=main.js.map