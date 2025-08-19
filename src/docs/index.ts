import * as fs from 'fs';
import * as yaml from 'yamljs';

const swaggerContent = fs.readFileSync('./src/docs/swagger.yaml', 'utf8');
const swagger = yaml.load(swaggerContent);

export default swagger;
