const { createInstance } = require('polotno-node');
const { getPolotnoApiKey } = require('./request');
const { checkTemplateJson } = require('./validator');

/**
 * @typedef {object} PDFOptions
 * @property {boolean} [htmlTextRenderEnabled] - HTML text rendering is enabled
 * @property {number} [pixelRatio=1] - Pixel ratio
 * @property {boolean} [textVerticalResizeEnabled] - Text vertical resize is enabled
 * @property {boolean} [ignoreBackground] - Ignore background
 * @property {string} [textOverflow] - Text overflow
 * @property {boolean} [includeBleed] - Include bleed
 * @property {boolean} [skipFontError] - Skip font error
 */

const renderJSON = async (json, options = {}) => {
  const instance = await createInstance({
    key: getPolotnoApiKey(),
  });

  const base64 = await instance.jsonToPDFBase64(json, options);

  // close instance
  await instance.close();

  return base64;
};

/**
 * Renders the JSON into a PDF base64 string
 * @param {Object} json - The json input
 * @param {PDFOptions} [options] - Additional options
 * @returns {Promise<string>} The PDF base64 string
 * @throws {Error} Failed to render JSON
 */
const renderJsonToPdfBase64 = async (json, options = {}) => {
  checkTemplateJson(json); // validate json object

  return renderJSON(json, options);
};

module.exports = { renderJsonToPdfBase64 };
