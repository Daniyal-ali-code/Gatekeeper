import type { AuthenticatedActor } from './index';

// Augment Express so `req.user` is typed everywhere without casting.
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedActor;
    }
  }
}

export {};
