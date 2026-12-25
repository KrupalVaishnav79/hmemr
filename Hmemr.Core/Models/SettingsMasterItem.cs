namespace Hmemr.Core.Models;

/// <summary>
/// Stores DanpheEMR Settings master records by Category:
/// Bank | ExtReferral | Geolocation | PaymentMode | PriceCategory | ClinicalReaction | Printer | PrintExport | DynamicTemplate
/// </summary>
public class SettingsMasterItem : BaseEntity
{
    public string Category { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string SubValue { get; set; } = string.Empty; // e.g., IFSC/Branch, Country/State, Discount%, TemplateType
    public string ExtraInfo { get; set; } = string.Empty; // e.g., Phone, AccountNo, Header/Footer text
}
