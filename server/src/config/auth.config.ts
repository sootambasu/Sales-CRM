export const authConfig = {
    tenantId: process.env.AZURE_AD_TENANT_ID || '',
    clientId: process.env.AZURE_AD_CLIENT_ID || '',
    clientSecret: process.env.AZURE_AD_CLIENT_SECRET || '',
    authority: process.env.AZURE_AD_AUTHORITY || `https://login.microsoftonline.com/${process.env.AZURE_AD_TENANT_ID || ''}`,
    jwksUri: `https://login.microsoftonline.com/${process.env.AZURE_AD_TENANT_ID || ''}/discovery/v2.0/keys`,
    issuer: `https://login.microsoftonline.com/${process.env.AZURE_AD_TENANT_ID || ''}/v2.0`,
    audience: process.env.AZURE_AD_CLIENT_ID || '',
};
