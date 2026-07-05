import { ok, created, bad, notFound, serverError } from '../utils/response.js';

export async function createReport(req, res) {
  try {
    const { reason, description, targetUserId, targetPostId } = req.body || {};
    if (!reason) return bad(res, 'Reason is required');
    const report = { id: Date.now(), reason, description: description || '', targetUserId, targetPostId, status: 'open', createdAt: new Date().toISOString() };
    return created(res, 'Report created', report);
  } catch (e) {
    return serverError(res, 'Failed to create report', e);
  }
}

export async function getReports(req, res) {
  try {
    const reports = [];
    return ok(res, 'Reports fetched', reports);
  } catch (e) {
    return serverError(res, 'Failed to fetch reports', e);
  }
}

export async function getReportById(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id) return bad(res, 'Invalid id');
    const report = null;
    if (!report) return notFound(res, 'Report not found');
    return ok(res, 'Report fetched', report);
  } catch (e) {
    return serverError(res, 'Failed to fetch report', e);
  }
}

export async function updateReport(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id) return bad(res, 'Invalid id');
    return ok(res, 'Report updated');
  } catch (e) {
    return serverError(res, 'Failed to update report', e);
  }
}

export async function deleteReport(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id) return bad(res, 'Invalid id');
    return ok(res, 'Report deleted');
  } catch (e) {
    return serverError(res, 'Failed to delete report', e);
  }
}
