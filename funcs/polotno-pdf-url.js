const { renderJsonToPdfBase64 } = require('../libs/plotono');
const { parseUrlBody } = require('./../libs/request');
const { initCredentials } = require('../libs/request');
const { getPolotnoJsonByPath, uploadPdfToS3 } = require('../libs/aws');

const getBodyFromEvent = (event) => {
  return 'body' in event ? event.body : event;
};

module.exports = async (event, context, callback) => {
  const rawBody = parseUrlBody(getBodyFromEvent(event));
  initCredentials(rawBody);

  const design = await getPolotnoJsonByPath(rawBody.file_path);
  const pdfString = await renderJsonToPdfBase64(design, {pixelRatio: rawBody.pixel_ratio});

  const path = await uploadPdfToS3(rawBody.file_path, pdfString);

  callback(null, {
    statusCode: 200,
    headers: {},
    body: JSON.stringify({path}),
  });
};


console.log
