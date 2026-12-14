// @ts-check
// Meta Pixel events. The pixel itself is loaded in en.html on the live domain only; elsewhere fbq doesn't exist and this does nothing.

/** @param {string} event @param {object} [params] Never put names, phones or emails in here. */
export function track(event, params) {
  /** @type {any} */ (window).fbq?.('track', event, params);
}
