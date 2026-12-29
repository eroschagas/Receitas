interface AdSenseOptions {
  clientId?: string;
  enabled: boolean;
  isProduction: boolean;
  isIndexable: boolean;
}

export class AdSenseConfiguration {
  private readonly clientId: string | undefined;
  private readonly canPublish: boolean;
  private readonly enabled: boolean;

  constructor(options: AdSenseOptions) {
    const clientId = options.clientId?.trim();
    this.clientId =
      clientId && /^ca-pub-\d{16}$/.test(clientId) ? clientId : undefined;
    this.canPublish = options.isProduction && options.isIndexable;
    this.enabled = options.enabled;
  }

  get verificationClientId(): string | undefined {
    return this.canPublish ? this.clientId : undefined;
  }

  get scriptUrl(): string | undefined {
    const clientId = this.verificationClientId;
    return this.enabled && clientId
      ? `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`
      : undefined;
  }

  get adsTxt(): string | undefined {
    const clientId = this.verificationClientId;
    return clientId
      ? `google.com, ${clientId.slice(3)}, DIRECT, f08c47fec0942fa0\n`
      : undefined;
  }
}
