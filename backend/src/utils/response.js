export function ok(res, message = 'Success', data = null) {
  return res.status(200).json({ success: true, code: 200, message, data });
}
export function created(res, message = 'Created', data = null) {
  return res.status(201).json({ success: true, code: 201, message, data });
}
export function bad(res, message = 'Bad request', code = 400) {
  return res.status(code).json({ success: false, code, message });
}
export function unauthorized(res, message = 'Unauthorized') {
  return res.status(401).json({ success: false, code: 401, message });
}
export function notFound(res, message = 'Not found') {
  return res.status(404).json({ success: false, code: 404, message });
}
export function serverError(res, message = 'Internal server error', error = null) {
  return res.status(500).json({ success: false, code: 500, message, error: process.env.NODE_ENV === 'production' ? undefined : String(error) });
}
