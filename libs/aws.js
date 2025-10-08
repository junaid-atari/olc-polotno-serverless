const { Buffer } = require('node:buffer');
const { S3Client, GetObjectCommand, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getS3Credentials } = require('./request');

let clientInstance = null;

const getClient = (isNew = false) => {
  if (isNew) {
    clientInstance = null;
  }

  if (!clientInstance) {
    clientInstance = new S3Client({
      accessKeyId: getS3Credentials().accessKey,
      secretAccessKey: getS3Credentials().secretKey,
      region: getS3Credentials().region,
    });
  }

  return clientInstance;
};

/**
 * Get S3 object by the given path
 * @param path - The S3 file path
 * @param parseJson - Encode
 * @returns {Promise<object>}
 */
const getObjectByPath = async (path, parseJson = false) => {
  const client = getClient();

  const params = {
    Bucket: getS3Credentials().bucket,
    Key: path,
  };

  const command = new GetObjectCommand(params);

  try {
    const data = await client.send(command);

    if (parseJson) {
      const json = await streamToString(data.Body);
      return JSON.parse(json);
    }
    return data;
  } catch (e) {
    throw e;
  }
};

/**
 * Get S3 object by the given path
 * @param path - The S3 file path
 * @param content - The content of the file to be uploaded
 * @returns {Promise<object>}
 */
const putObject = async (path, content) => {
  const client = getClient();

  const params = {
    Bucket: getS3Credentials().bucket,
    Key: path,
    Body: content,
  };

  const command = new PutObjectCommand(params);

  try {
    return client.send(command);
  } catch (e) {
    throw e;
  }
};

/**
 * Get S3 object by the given path
 * @param path - The S3 file path
 * @returns {Promise<object>} - The JSON object
 */
const getBatchJsonFileByPath = async (path) => {
  return getObjectByPath(path, true);
};

/**
 * Get S3 object by the given path
 * @param path - The S3 file path
 * @returns {Promise<object>} - The JSON object
 */
const getBatchJsonLayoutFileByPath = async (path) => {
  const layoutFilePath = String(path).replace(/-[^-]+\.json$/, '-layout.json');
  return getObjectByPath(layoutFilePath, true);
};

const getPolotnoJsonByPath = async (path) => {
  const layout = await getBatchJsonLayoutFileByPath(path);
  const design = await getBatchJsonFileByPath(path);

  return { ...layout, ...design };
};

const getPolotnoJsonByPathStandalone = async (path) => {
  return getBatchJsonFileByPath(path);
};

/**
 * Upload the given base64 string to S3
 * @param {string} path - S3 file path
 * @param {string} content - Content to be uploaded to S3
 * @returns {Promise<string>} - The file path
 */
const uploadPdfBase64StringToS3 = async (path, content) => {
  const filePath = String(path).replace('.json', '-polotno.txt');
  await putObject(filePath, content);
  return filePath;
};

/**
 * Upload the given base64 string to S3
 * @param {string} path - S3 file path
 * @param {string} data - PDF Base64 string
 * @returns {Promise<string>} - The file path
 */
const uploadPdfToS3 = async (path, data) => {
  const filePath = String(path).replace('.json', '.pdf');
  await putObject(filePath, Buffer.from(data, 'base64'));
  return filePath;
};
const streamToString = async stream => {
  // lets have a ReadableStream as a stream variable
  const chunks = [];

  for await (const chunk of stream) {
    chunks.push(Buffer.from(chunk));
  }

  return Buffer.concat(chunks).toString('utf-8');
};

module.exports = {
  getClient,
  getObjectByPath,
  getPolotnoJsonByPath,
  getPolotnoJsonByPathStandalone,
  putObject,
  uploadPdfBase64StringToS3,
  uploadPdfToS3
};
