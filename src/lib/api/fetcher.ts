import { toastError } from "../helpers/toastError";

const request = async (uri: string, init: RequestInit) => {
  try {
    const res = await fetch(uri, init);

    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Something went wrong. Please try again.");

    return await res.json();
  } catch (error) {
    console.error(error);
    toastError(error);
  }
};

/** Resolves to null when something doesn't exist and to undefined on an error. */
export const fetcher = {
  get: (uri: string) => request(uri, { method: "GET" }),
  post: ({
    uri,
    body,
    headers,
  }: {
    uri: string;
    body?: BodyInit;
    headers?: HeadersInit;
  }) => request(uri, { method: "POST", body, headers }),
  put: (uri: string, body?: BodyInit) => request(uri, { method: "PUT", body }),
  delete: (uri: string, body?: BodyInit) =>
    request(uri, { method: "DELETE", body }),
};
