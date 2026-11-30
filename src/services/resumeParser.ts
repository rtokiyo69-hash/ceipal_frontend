export interface ParsedResumeData {
  personal_info?: {
    full_name?: string | null;
    email?: string | null;
    phone?: string | null;
    location?: string | null;
    linkedin_url?: string | null;
  };
  summary?: string | null;
  skills?: string[];
  total_experience_years?: number | null;
  experience?: Array<{
    title?: string | null;
    company?: string | null;
    start_date?: string | null;
    end_date?: string | null;
    is_current?: boolean | null;
    description?: string | null;
  }>;
  education?: Array<{
    degree?: string | null;
    institution?: string | null;
    start_year?: number | null;
    end_year?: number | null;
  }>;
  certifications?: Array<{
    name?: string | null;
    issuer?: string | null;
  }>;
}

interface ResumeParseJob {
  id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  parsed_data: ParsedResumeData | null;
  error_message: string | null;
}

const API_BASE_URL = (import.meta.env.VITE_CORE_API_URL || '').replace(/\/+$/, '');
const RESUME_API_URL = `${API_BASE_URL}/api/v1/resumes`;
const POLL_INTERVAL_MS = 1000;
const PARSE_TIMEOUT_MS = 180000;

async function readApiResponse<T>(response: Response): Promise<T> {
  const body = await response.text();
  let payload: unknown;

  if (body) {
    try {
      payload = JSON.parse(body);
    } catch (error) {
      if (response.ok) {
        throw new Error('The resume parser returned an invalid response.', { cause: error });
      }
    }
  }

  if (!response.ok) {
    const detail = payload && typeof payload === 'object' && 'detail' in payload && typeof payload.detail === 'string'
      ? payload.detail
      : `Resume parsing failed (HTTP ${response.status}).`;
    throw new Error(detail);
  }

  if (!payload || typeof payload !== 'object') {
    throw new Error('The resume parser returned an empty response.');
  }

  return payload as T;
}

async function fetchResumeApi(url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Could not connect to the resume parser. Check that the Core API is running and configured.', { cause: error });
    }
    throw error;
  }
}

export async function parseResumeFile(file: File): Promise<ParsedResumeData> {
  const formData = new FormData();
  formData.append('file', file);

  const uploadResponse = await fetchResumeApi(`${RESUME_API_URL}/parse`, {
    method: 'POST',
    body: formData
  });
  let job = await readApiResponse<ResumeParseJob>(uploadResponse);
  const deadline = Date.now() + PARSE_TIMEOUT_MS;

  while (job.status === 'queued' || job.status === 'processing') {
    if (Date.now() >= deadline) {
      throw new Error('Resume parsing is taking longer than expected. Please try again later.');
    }

    await new Promise((resolve) => window.setTimeout(resolve, POLL_INTERVAL_MS));
    const jobResponse = await fetchResumeApi(`${RESUME_API_URL}/jobs/${encodeURIComponent(job.id)}`);
    job = await readApiResponse<ResumeParseJob>(jobResponse);
  }

  if (job.status === 'failed') {
    throw new Error(job.error_message || 'The resume could not be parsed. Please try another file.');
  }

  if (!job.parsed_data) {
    throw new Error('The parser completed but did not return any extracted fields.');
  }

  return job.parsed_data;
}
