import { generateApi } from 'swagger-typescript-api';
import { resolve } from 'node:path';
import { readFile } from 'node:fs/promises';

const spec = JSON.parse(await readFile(resolve('openapi/containerships.json'), 'utf8'));
// Only the containerships domain is generated. Login/logout remain manual Axios.
spec.paths = Object.fromEntries(Object.entries(spec.paths).filter(([path]) => path.startsWith('/api/containerships')));

await generateApi({
  fileName: 'ContainershipsApi.ts',
  apiClassName: 'ContainershipsApi',
  output: resolve('src/api/generated'),
  spec,
  httpClientType: 'axios',
  generateResponses: true,
});
