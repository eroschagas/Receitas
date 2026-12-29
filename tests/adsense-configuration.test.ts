import { test } from "node:test";
import assert from "node:assert/strict";
import { AdSenseConfiguration } from "../src/domain/AdSenseConfiguration";

const options = {
  clientId: "ca-pub-1234567890123456",
  enabled: false,
  isProduction: true,
  isIndexable: true,
};

test("verifica o editor sem carregar publicidade antes da ativação", () => {
  const configuration = new AdSenseConfiguration(options);
  assert.equal(configuration.verificationClientId, options.clientId);
  assert.equal(configuration.scriptUrl, undefined);
  assert.equal(
    configuration.adsTxt,
    "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n",
  );
});

test("carrega o script oficial somente com ativação explícita em produção pública", () => {
  const configuration = new AdSenseConfiguration({ ...options, enabled: true });
  assert.equal(
    configuration.scriptUrl,
    `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${options.clientId}`,
  );
});

test("não publica identificação ou script em desenvolvimento e previews", () => {
  [
    { isProduction: false, isIndexable: true },
    { isProduction: true, isIndexable: false },
    { isProduction: false, isIndexable: false },
  ].forEach((environment) => {
    const configuration = new AdSenseConfiguration({
      ...options,
      ...environment,
      enabled: true,
    });
    assert.equal(configuration.verificationClientId, undefined);
    assert.equal(configuration.scriptUrl, undefined);
    assert.equal(configuration.adsTxt, undefined);
  });
});

test("ignora IDs ausentes, inválidos ou contendo código", () => {
  [
    undefined,
    "",
    " ",
    "pub-1234567890123456",
    "ca-pub-1234",
    "ca-pub-12345678901234567",
    'ca-pub-1234567890123456"><script>',
  ].forEach((clientId) => {
    const configuration = new AdSenseConfiguration({
      ...options,
      clientId,
      enabled: true,
    });
    assert.equal(configuration.verificationClientId, undefined);
    assert.equal(configuration.scriptUrl, undefined);
    assert.equal(configuration.adsTxt, undefined);
  });
});
