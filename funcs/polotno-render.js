const { parseBody, initCredentials } = require('../libs/request');
const { renderJsonToPdfBase64 } = require('../libs/plotono');

module.exports = async (event, context, callback) => {
  const rawBody = parseBody(event);
  initCredentials(rawBody);

  const json = await renderJsonToPdfBase64(rawBody.design, { pixelRatio: rawBody.pixel_ratio });

  callback(null, {
    statusCode: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
    body: JSON.stringify({ json }),
  });
};
