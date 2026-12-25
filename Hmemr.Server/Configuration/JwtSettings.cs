namespace Hmemr.Server.Configuration;

public class JwtSettings
{
    public string Secret { get; set; } = "HmemrSuperSecretKeyForJwtTokenGeneration2026!";
    public string Issuer { get; set; } = "Hmemr.Server";
    public string Audience { get; set; } = "Hmemr.Client";
    public int ExpiryMinutes { get; set; } = 480;
}
