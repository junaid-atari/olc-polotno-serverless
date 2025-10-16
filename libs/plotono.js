const { createInstance } = require('polotno-node');
const { getPolotnoApiKey } = require('./request');
const { emptyTmpDir } = require('./filesystem');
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
  let instance = null;

  try {
    const browser = await puppeteer.launch({
      args: [
        ...chromium.args,
        '--no-sandbox',
        '--hide-scrollbars',
        '--disable-web-security',
        '--allow-file-access-from-files',
        '--disable-dev-shm-usage',
      ],
      defaultViewport: chromium.defaultViewport,
      executablePath: await chromium.executablePath(),
      headless: 'new',
      ignoreHTTPSErrors: true,
      protocolTimeout: 60 * 60 * 1000,
    });

    instance = await createInstance({
      key: getPolotnoApiKey(),
      browser,
    });
  } catch (e) {
    if (instance) {
      // close instance
      await instance.close();
    }

    // cleanup tmp dir since the lambda is stateless
    emptyTmpDir();

    throw e;
  }

  try {
    return await instance.jsonToPDFBase64(json, options);
  } catch (e) {
    throw e;
  } finally {
    // close instance
    await instance.close();

    // cleanup tmp dir since the lambda is stateless
    emptyTmpDir();
  }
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
