// /v1 and /v1/*: the previous version, closed except for a few subscribers (functions/_lib/oldversion.js)
import { oldPage } from '../_lib/oldversion.js';
export const onRequest = oldPage;
