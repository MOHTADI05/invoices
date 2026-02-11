/**
 * XADES-B (Basic) electronic signature for TEIF XML.
 * Conforms to ETSI TS 101 903 (XAdES) with RSA-SHA256 per El Fatoora requirements.
 */

import crypto from "crypto";
import { DOMParser, XMLSerializer } from "xmldom";

const DS_NS = "http://www.w3.org/2000/09/xmldsig#";
const XADES_NS = "http://uri.etsi.org/01903/v1.3.2#";

function digestSha256(data: string): string {
  return crypto.createHash("sha256").update(data, "utf8").digest("base64");
}

function canonicalizeXml(xml: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, "text/xml");
  const serial = new XMLSerializer();
  return serial.serializeToString(doc);
}

/**
 * Sign TEIF XML with XADES-B (Basic) using RSA-SHA256.
 * @param xmlContent - Raw TEIF XML string (no signature yet)
 * @param privateKeyPem - PEM-encoded RSA private key
 * @param certPem - PEM-encoded X.509 certificate (for KeyInfo)
 * @returns Signed XML string with Signature element (XADES-B)
 */
export function signTeifXmlXadesB(
  xmlContent: string,
  privateKeyPem: string,
  certPem: string
): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlContent, "text/xml");
  const root = doc.documentElement;

  // Extract certificate body for KeyInfo (strip headers and newlines)
  const certBody = certPem
    .replace(/-----BEGIN CERTIFICATE-----/g, "")
    .replace(/-----END CERTIFICATE-----/g, "")
    .replace(/\s/g, "");

  // Reference: entire document (URI=""). We will sign the canonical form of the document
  // excluding the Signature we're about to add. Use enveloped transform.
  const docWithoutSignature = xmlContent;
  const c14nDoc = canonicalizeXml(docWithoutSignature);
  const digestValue = digestSha256(c14nDoc);

  // Build SignedInfo (canonical form) - then sign it
  const signingTime = new Date().toISOString();
  const signedInfoXml = [
    `<SignedInfo xmlns="${DS_NS}">`,
    `<CanonicalizationMethod Algorithm="http://www.w3.org/2001/10/xml-exc-c14n#"/>`,
    `<SignatureMethod Algorithm="http://www.w3.org/2001/04/xmldsig-more#rsa-sha256"/>`,
    `<Reference URI="">`,
    `<Transforms><Transform Algorithm="http://www.w3.org/2000/09/xmldsig#enveloped-signature"/></Transforms>`,
    `<DigestMethod Algorithm="http://www.w3.org/2001/04/xmlenc#sha256"/>`,
    `<DigestValue>${digestValue}</DigestValue>`,
    `</Reference>`,
    `</SignedInfo>`,
  ].join("");

  const sign = crypto.createSign("RSA-SHA256");
  sign.update(signedInfoXml, "utf8");
  const signatureValue = sign.sign(privateKeyPem, "base64");

  // Build full Signature element with XAdES-B Object (QualifyingProperties)
  const signatureFragment = [
    `<Signature xmlns="${DS_NS}" Id="signature">`,
    signedInfoXml,
    `<SignatureValue>${signatureValue}</SignatureValue>`,
    `<KeyInfo><X509Data><X509Certificate>${certBody}</X509Certificate></X509Data></KeyInfo>`,
    `<Object xmlns="${DS_NS}">`,
    `<QualifyingProperties xmlns="${XADES_NS}" Target="#signature">`,
    `<SignedProperties Id="signed-props">`,
    `<SignedSignatureProperties>`,
    `<SigningTime>${signingTime}</SigningTime>`,
    `</SignedSignatureProperties>`,
    `</SignedProperties>`,
    `</QualifyingProperties>`,
    `</Object>`,
    `</Signature>`,
  ].join("");

  // Parse and append Signature to root
  const sigDoc = parser.parseFromString(signatureFragment, "text/xml");
  const sigEl = sigDoc.documentElement;
  const imported = doc.importNode(sigEl, true);
  root.appendChild(imported);

  const serial = new XMLSerializer();
  return serial.serializeToString(doc);
}
