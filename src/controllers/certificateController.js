const Certificate = require('../models/Certificate');
const { success, error } = require('../utils/apiResponse');

exports.getMyCertificates = async (req, res) => {
  const certs = await Certificate.find({ student: req.user.id })
    .populate('course', 'title thumbnail instructor')
    .sort('-issuedAt');
  success(res, certs);
};

exports.getCertificate = async (req, res) => {
  const cert = await Certificate.findById(req.params.id)
    .populate('course', 'title thumbnail instructor')
    .populate('student', 'name avatar');
  if (!cert) return error(res, 'Certificate not found', 404);
  success(res, cert);
};

exports.verifyCertificate = async (req, res) => {
  const cert = await Certificate.findOne({ certificateId: req.params.certId })
    .populate('course', 'title instructor')
    .populate('student', 'name');
  if (!cert) return error(res, 'Invalid certificate', 404);
  success(res, { valid: true, certificate: cert });
};
