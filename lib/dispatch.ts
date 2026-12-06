// One Vercel function can serve several endpoints. The free plan allows only 12 functions,
// so related endpoints share one function and are picked by the ?type= query.
type Handler = (req: any, res: any) => unknown | Promise<unknown>;

export function makeDispatcher(handlers: Record<string, Handler>) {
  return async (req: any, res: any) => {
    const raw = req.query?.type;
    const type = Array.isArray(raw) ? raw[0] : raw;
    if (typeof type !== 'string' || !Object.hasOwn(handlers, type)) return res.status(404).json({ error: 'Not found' });
    try {
      return await handlers[type](req, res);
    } catch {
      return res.status(500).json({ error: 'Something went wrong' });
    }
  };
}
