const { parseUrlBody } = require('./../libs/request');
const { getPolotnoJsonByPathStandalone, uploadPdfToS3 } = require('../libs/aws');
const { renderJsonToPdfBase64 } = require('../libs/plotono');
const { initCredentials } = require('../libs/request');

const getBodyFromEvent = (event) => {
  return 'body' in event ? event.body : event;
};

module.exports = async (event, context, callback) => {
  const rawBody = parseUrlBody(getBodyFromEvent(event));
  initCredentials(rawBody);

  const design = await getPolotnoJsonByPathStandalone(rawBody.file_path);
  const pdfString = await renderJsonToPdfBase64(design, {pixelRatio: rawBody.pixel_ratio});
  const path = await uploadPdfToS3(rawBody.file_path, pdfString);

  callback(null, {
    statusCode: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
    body: JSON.stringify({ path }),
  });
};
