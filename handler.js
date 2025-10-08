'use strict';

/**
 * Renders a PDF file using the Plotono node (puppeteer) API.
 * @param {Object} event - The event payload from the API Gateway
 * {@link https://github.com/awsdocs/aws-lambda-developer-guide/blob/main/sample-apps/nodejs-apig/event.json Sample}
 * @param {*} context - The context object from the API Gateway
 * @param {Function} callback - The callback function to call with the response from the API Gateway
 * @returns {Promise<void>}
 */
module.exports.polotnoRender = require('./funcs/polotno-render');

module.exports.polotnoRenderUrl = require('./funcs/polotno-render-url');

module.exports.polotnoPdfUrl = require('./funcs/polotno-pdf-url');
