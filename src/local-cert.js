/** Self-signed local HTTPS certificate generation without external tools.
 * Pure Node.js ASN.1 DER encoding keeps Windows, macOS and Linux on one code path.
 */
import { createPrivateKey, generateKeyPairSync, randomBytes, sign, X509Certificate } from 'node:crypto';
import net from 'node:net';

function encodeLength(length) {
  if (length < 0x80) return Buffer.from([length]);
  const bytes = []; let value = length;
  while (value > 0) { bytes.unshift(value & 0xff); value = Math.floor(value / 256); }
  return Buffer.from([0x80 | bytes.length, ...bytes]);
}

function der(tag, ...parts) {
  const body = Buffer.concat(parts.map(part => Buffer.isBuffer(part) ? part : Buffer.from(part)));
  return Buffer.concat([Buffer.from([tag]), encodeLength(body.length), body]);
}

function oid(value) {
  const arcs = String(value).split('.').map(Number);
  const bytes = [arcs[0] * 40 + arcs[1]];
  for (const arc of arcs.slice(2)) {
    if (arc === 0) { bytes.push(0); continue; }
    const chunks = []; let rest = arc;
    while (rest > 0) { chunks.unshift(rest & 0x7f); rest = Math.floor(rest / 128); }
    for (let i = 0; i < chunks.length; i++) bytes.push(i === chunks.length - 1 ? chunks[i] : chunks[i] | 0x80);
  }
  return der(0x06, Buffer.from(bytes));
}

function integer(value) {
  let bytes = Buffer.isBuffer(value) ? Buffer.from(value) : Buffer.from([value]);
  if (bytes.length === 0) bytes = Buffer.from([0]);
  if (bytes[0] & 0x80) bytes = Buffer.concat([Buffer.from([0]), bytes]);
  return der(0x02, bytes);
}

function timeValue(date) {
  const pad = number => String(number).padStart(2, '0');
  const year = date.getUTCFullYear();
  const body = pad(date.getUTCMonth() + 1) + pad(date.getUTCDate()) + pad(date.getUTCHours()) + pad(date.getUTCMinutes()) + pad(date.getUTCSeconds()) + 'Z';
  if (year >= 1950 && year < 2050) return der(0x17, Buffer.from(pad(year % 100) + body, 'ascii'));
  return der(0x18, Buffer.from(String(year).padStart(4, '0') + body, 'ascii'));
}

function nameNode(commonName) {
  const common = der(0x31, der(0x30, oid('2.5.4.3'), der(0x13, Buffer.from(commonName, 'ascii'))));
  const organization = der(0x31, der(0x30, oid('2.5.4.10'), der(0x0c, Buffer.from('Whale Voice Call', 'utf8'))));
  return der(0x30, common, organization);
}

function extension(extensionOid, value, critical = false) {
  const parts = [oid(extensionOid)];
  if (critical) parts.push(der(0x01, Buffer.from([0xff])));
  parts.push(der(0x04, value));
  return der(0x30, ...parts);
}

function pem(label, bytes) {
  const lines = bytes.toString('base64').match(/.{1,64}/g) || [];
  return '-----BEGIN ' + label + '-----\n' + lines.join('\n') + '\n-----END ' + label + '-----\n';
}

/**
 * Create a self-signed RSA leaf certificate for one IPv4 address with an IP SAN.
 * @param {string} ip IPv4 address used by the local phone portal.
 * @param {{ days?: number, now?: number }} [options] Certificate lifetime and clock override.
 * @returns {{ keyPem: string, certPem: string, createdAt: number, notBefore: number, notAfter: number }}
 */
export function createSelfSignedCertificate(ip, options = {}) {
  const address = String(ip || '').trim();
  if (net.isIPv4(address) !== true) throw new Error('local certificate requires an IPv4 address');
  const days = Number(options.days) > 0 ? Number(options.days) : 365;
  const now = Number.isFinite(Number(options.now)) ? Number(options.now) : Date.now();
  const notBefore = now - 5 * 60 * 1000;
  const notAfter = now + days * 86400000;
  const { publicKey, privateKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'der' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  const serial = randomBytes(16); serial[0] &= 0x7f; if (serial[0] === 0) serial[0] = 1;
  const algorithm = der(0x30, oid('1.2.840.113549.1.1.11'), der(0x05));
  const issuer = nameNode(address);
  const subject = nameNode(address);
  const validity = der(0x30, timeValue(new Date(notBefore)), timeValue(new Date(notAfter)));
  const ipBytes = address.split('.').map(part => Number(part));
  const subjectAlternativeName = der(0x30, der(0x87, Buffer.from(ipBytes)));
  const basicConstraints = der(0x30);
  const keyUsage = der(0x03, Buffer.from([5, 0xa0]));
  const extendedKeyUsage = der(0x30, oid('1.3.6.1.5.5.7.3.1'));
  const extensions = der(0xa3, der(0x30,
    extension('2.5.29.17', subjectAlternativeName),
    extension('2.5.29.19', basicConstraints),
    extension('2.5.29.15', keyUsage, true),
    extension('2.5.29.37', extendedKeyUsage),
  ));
  const tbsCertificate = der(0x30,
    der(0xa0, integer(2)),
    der(0x02, serial),
    algorithm,
    issuer,
    validity,
    subject,
    publicKey,
    extensions,
  );
  const signature = sign('sha256', tbsCertificate, privateKey);
  const certificate = der(0x30, tbsCertificate, algorithm, der(0x03, Buffer.concat([Buffer.from([0]), signature])));
  return { keyPem: privateKey, certPem: pem('CERTIFICATE', certificate), createdAt: now, notBefore, notAfter };
}

export function validateLocalCertificate({ certPem, keyPem, ip }) {
  try {
    const certificate = new X509Certificate(certPem);
    if (certificate.checkIP(ip) === undefined) return false;
    if (!certificate.checkPrivateKey(createPrivateKey(keyPem))) return false;
    const now = Date.now();
    return Date.parse(certificate.validFrom) <= now && Date.parse(certificate.validTo) > now;
  } catch { return false; }
}
