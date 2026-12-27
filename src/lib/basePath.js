// Next adds basePath to router.push and <Link>, but not to window.location, <a href> or
// <img src>. Use this for those.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const withBasePath = (path) => `${BASE_PATH}${path}`;
