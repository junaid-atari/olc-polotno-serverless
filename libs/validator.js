const requiredProps = [
  'width',
  'height',
  'pages'
];

const requiredPageProps = [
  'id',
  'children'
];

const requiredChildProps = [
  'id',
  'type',
];

const isPlainObject = obj => {
  return obj && typeof obj === 'object' && obj?.constructor === Object;
};

const checkPageChildren = page => {
  if (!Array.isArray(page.children)) {
    throw new Error('Template page children must be an array and contain at least one child');
  }

  for (const child of page.children) {
    if (!isPlainObject(child)) {
      throw new Error('Template page child must be an object');
    }

    if (!requiredChildProps.every(prop => prop in child)) {
      throw new Error('Template json page children must contain all required properties');
    }
  }
};

const checkFonts = json => {
  if (!Object.hasOwn(json, 'fonts')) {
    return;
  }

  if (!Array.isArray(json.fonts)) {
    throw new Error('Fonts must be an array');
  }

  for (const font of json.fonts) {
    if (!isPlainObject(font)) {
      throw new Error('Template json font must be an object');
    }
  }
};

/**
 * Validate polotno json object
 * @param json Object to validate.
 */
const checkTemplateJson = json => {
  if (!isPlainObject(json)) {
    throw new Error('Template json must be an object');
  }

  if (!requiredProps.every(prop => prop in json)) {
    throw new Error('Template json must contain all required properties');
  }

  if ((
    !(Number.isInteger(json.width) && Number.isInteger(json.height))
    || !(json.width && json.height)
  )) {
    throw new Error('Template json must contain width and height properties');
  }

  checkFonts(json);

  if (!Array.isArray(json.pages) || !json.pages.length) {
    throw new Error('Template json must be an array and contain at least one page');
  }

  for (const page of json.pages) {
    if (!isPlainObject(page)) {
      throw new Error('Template json page must be an object');
    }

    if (!requiredPageProps.every(prop => prop in page)) {
      throw new Error('Template json page must contain all required properties');
    }

    checkPageChildren(page);
  }
};

module.exports = { checkTemplateJson };
