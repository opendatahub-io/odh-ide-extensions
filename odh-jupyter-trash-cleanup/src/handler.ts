import { URLExt } from '@jupyterlab/coreutils';

import { ServerConnection } from '@jupyterlab/services';

/**
 * Call the API extension
 *
 * @param endPoint API REST end point for the extension
 * @param init Initial values for the request
 * @returns The response body interpreted as JSON
 */
export async function requestAPI<T>(
  endPoint = '',
  init: RequestInit = {}
): Promise<T> {
  // Make request to Jupyter API
  const settings = ServerConnection.makeSettings();
  const requestUrl = URLExt.join(
    settings.baseUrl,
    'odh-jupyter-trash-cleanup', // API Namespace
    endPoint
  );

  let response: Response;
  try {
    response = await ServerConnection.makeRequest(requestUrl, init, settings);
  } catch (error) {
    throw new ServerConnection.NetworkError(error as any);
  }

  let data: any = await response.text();

  if (data.length > 0) {
    try {
      data = JSON.parse(data);
    } catch {
      // Avoid logging the Response object (CWE-532); headers may contain secrets.
      console.warn('JSON parse failed:', {
        status: response.status,
        statusText: response.statusText,
        url: response.url
      });
      // Deterministic shape so callers can detect non-JSON payloads.
      data = { raw: data };
    }
  }

  if (!response.ok) {
    throw new ServerConnection.ResponseError(
      response,
      data.message || data.raw || data
    );
  }

  return data;
}
