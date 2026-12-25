namespace Hmemr.Core.Models;

public class HospitalSettings : BaseEntity
{
    public string HospitalName { get; set; } = "HMEMR General Hospital";
    public string Tagline { get; set; } = "Compassionate Care & Modern Medicine";
    public string Address { get; set; } = "100 Health Avenue, Ahmedabad, Gujarat";
    public string Phone { get; set; } = "+91 98765 43210";
    public string Email { get; set; } = "info@hmemr.local";
    public string Website { get; set; } = "https://hmemr.local";
    public decimal TaxRatePercent { get; set; } = 0;
    public string CurrencySymbol { get; set; } = "₹";
}
