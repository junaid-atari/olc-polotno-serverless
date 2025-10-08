const oPath = require('object-path');

/**
 * Check if the object is an object.
 * @param {object} obj - The object to check.
 * @returns {boolean} - True if the object is an object.
 */
const isObject = obj => {
  return typeof obj === 'object' && !Array.isArray(obj) && obj !== null;
};

const toDesignParam = accessor => {
  const design = accessor.get('design');

  if (!design) {
    throw new Error('Missing required field: design');
  }

  try {
    return JSON.parse(design);
  } catch (e) {
    throw new Error('Field: design must be a JSON');
  }
};

const toS3FilePathKeyParam = accessor => {
  const value = String(accessor.get('file_path', '') || '').trim();

  if (!value) {
    throw new Error('Missing required field: file_path');
  }

  return value;
};

/**
 * @typedef {Record<string, any>} RequestBody
 * @property {string} api_key - Polotno API key
 * @property {object} design - The design JSON
 * @property {number} pixel_ratio - The pixel ratio
 */

/**
 * Validate and parse the body of an event object.
 * @param {Record<string, any>} event - The event object to parse.
 * @returns {RequestBody} - The parsed body object.
 */
const parseBody = event => {
  if (!isObject(event)) {
    throw new Error('Body must be an object');
  }

  const accessor = oPath(event);

  return {
    design: toDesignParam(accessor),
    api_key: /*accessor.get('api_key', '').trim() ||*/ process.env.PLOTONO_API_KEY,
    pixel_ratio: Number(accessor.get('pixel_ratio', 2)) || 2,
  };
};

/**
 * @typedef {Record<string, any>} ParseUrlBodyResponse
 * @property {string} file_path - File path
 * @property {string} bucket_name - Bucket name
 * @property {number} pixel_ratio - Pixel ratio
 * @property {string} region - Region
 * @property {string} access_key_id - Access key id
 * @property {string} secret_access_key - Secret access key
 */

/**
 * Validate and parse the body of an event object.
 * @param {Record<string, any>} event - The event object to parse.
 * @returns {ParseUrlBodyResponse} - The parsed body object.
 */

const parseUrlBody = event => {
  if (!isObject(event)) {
    throw new Error('Body must be an object');
  }

  const accessor = oPath(event);

  return {
    file_path: toS3FilePathKeyParam(accessor),
    //api_key: accessor.get('api_key', '').trim() || process.env.PLOTONO_API_KEY,
    pixel_ratio: Number(accessor.get('pixel_ratio', 2)) || 2,
    //access_key_id: accessor.get('s3_access_key_id', '').trim() || process.env.S3_ACCESS_KEY_ID,
    //secret_access_key: accessor.get('s3_secret_access_key', '').trim() || process.env.S3_SECRET_ACCESS_KEY,
    //region: accessor.get('s3_region', '').trim() || process.env.S3_REGION,
    bucket_name: accessor.get('bucket_name', '').trim() || process.env.S3_BUCKET,
  };
};

/**
 * Initialize the credentials.
 * @param body - The event body.
 */
const initCredentials = body => {
  const { bucket_name = '' } = body;

  process.env.PLOTONO_API_KEY_CUSTOM = process.env.PLOTONO_API_KEY;
  process.env.S3_BUCKET_CUSTOM = String(bucket_name || '').trim() || process.env.S3_BUCKET;
  process.env.S3_REGION_CUSTOM = process.env.S3_REGION;
  process.env.S3_ACCESS_KEY_ID_CUSTOM = process.env.S3_ACCESS_KEY_ID;
  process.env.S3_SECRET_ACCESS_KEY_CUSTOM = process.env.S3_SECRET_ACCESS_KEY;
};

/**
 * Get polotno API key
 * @returns {string}
 */
const getPolotnoApiKey = () => {
  if (Object.hasOwn(process.env, 'PLOTONO_API_KEY_CUSTOM')
    && String(process.env.PLOTONO_API_KEY_CUSTOM || '').trim()) {
    return process.env.PLOTONO_API_KEY_CUSTOM;
  }

  return process.env.PLOTONO_API_KEY;
};

/**
 * Get S3 credentials from the env variable.
 * @returns {{bucket:string,accessKey:string,secretKey:string,region:string}} - The S3 credentials
 */
const getS3Credentials = () => {
  const accessor = oPath(process.env);

  return {
    accessKey: accessor.get('S3_ACCESS_KEY_ID_CUSTOM', '').trim()
      || process.env.S3_ACCESS_KEY_ID,
    secretKey: accessor.get('S3_SECRET_ACCESS_KEY_CUSTOM', '').trim()
      || process.env.S3_SECRET_ACCESS_KEY,
    bucket: accessor.get('S3_BUCKET_CUSTOM', '').trim()
      || process.env.S3_BUCKET,
    region: accessor.get('S3_REGION_CUSTOM', '').trim()
      || process.env.S3_REGION,
  };
};

module.exports = {
  isObject,
  parseBody,
  parseUrlBody,
  getS3Credentials,
  initCredentials,
  getPolotnoApiKey,
};
