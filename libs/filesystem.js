const os = require('node:os');
const fse = require('fs-extra');

/**
 * Cleanup the temp directory
 */
const emptyTmpDir = () => {
  fse.emptyDirSync(os.tmpdir());
};

module.exports = { emptyTmpDir };
