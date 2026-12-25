namespace Hmemr.Core.Models;

public class PatientAddress
{
    public string AddressType { get; set; } = "Permanent"; // Permanent, Temporary
    public string Street1 { get; set; } = string.Empty;
    public string Street2 { get; set; } = string.Empty;
    public string CountryName { get; set; } = "India";
    public string StateDistrict { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string ZipCode { get; set; } = string.Empty;
}

public class PatientGuarantor
{
    public bool GuarantorSelf { get; set; }
    public string PatientRelationship { get; set; } = string.Empty;
    public string GuarantorName { get; set; } = string.Empty;
    public string GuarantorGender { get; set; } = string.Empty;
    public string GuarantorPhoneNumber { get; set; } = string.Empty;
    public DateTime? GuarantorDateOfBirth { get; set; }
    public string GuarantorCountry { get; set; } = "India";
    public string GuarantorState { get; set; } = string.Empty;
    public string GuarantorCity { get; set; } = string.Empty;
    public string GuarantorStreet1 { get; set; } = string.Empty;
    public string GuarantorStreet2 { get; set; } = string.Empty;
    public string GuarantorZIPCode { get; set; } = string.Empty;
}

public class PatientInsurance
{
    public bool HasInsurance { get; set; }
    public string InsuranceProviderName { get; set; } = string.Empty;
    public string InsuranceNumber { get; set; } = string.Empty;
    public string CardNumber { get; set; } = string.Empty;
    public string IMISCode { get; set; } = string.Empty;
    public decimal InitialBalance { get; set; }
    public decimal CurrentBalance { get; set; }
    public string SubscriberFirstName { get; set; } = string.Empty;
    public string SubscriberLastName { get; set; } = string.Empty;
    public DateTime? SubscriberDOB { get; set; }
    public string SubscriberGender { get; set; } = string.Empty;
    public string SubscriberIDCardType { get; set; } = string.Empty;
    public string SubscriberIDCardNumber { get; set; } = string.Empty;
}

public class KinEmergencyContact
{
    public string KinContactType { get; set; } = "Emergency Contact"; // Emergency Contact, Next of Kin
    public string KinFirstName { get; set; } = string.Empty;
    public string KinLastName { get; set; } = string.Empty;
    public string KinPhoneNumber { get; set; } = string.Empty;
    public string RelationShip { get; set; } = string.Empty;
    public string KinComment { get; set; } = string.Empty;
}

public class Patient : BaseEntity
{
    public string PatientCode { get; set; } = string.Empty; // UHID e.g. PAT-2026-0001

    // Basic Info (matching DanpheEMR BasicInfo)
    public string Salutation { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string MiddleName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string PreviousLastName { get; set; } = string.Empty;
    public DateTime? DateOfBirth { get; set; }
    public int Age { get; set; }
    public string AgeUnit { get; set; } = "Y"; // Y, M, D
    public string Gender { get; set; } = "Male"; // Male, Female, Others
    public string PhoneNumber { get; set; } = string.Empty;
    public string LandLineNumber { get; set; } = string.Empty;
    public bool PhoneAcceptsText { get; set; }
    public string Email { get; set; } = string.Empty;

    // Location
    public string CountryName { get; set; } = "India";
    public string StateDistrict { get; set; } = string.Empty;
    public string MunicipalityCity { get; set; } = string.Empty;
    public string WardNumber { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;

    // Demographics & IDs
    public string BloodGroup { get; set; } = string.Empty;
    public string EthnicGroup { get; set; } = string.Empty;
    public string MaritalStatus { get; set; } = string.Empty; // Married, UnMarried
    public string Occupation { get; set; } = string.Empty;
    public string EmployerInfo { get; set; } = string.Empty;
    public string Race { get; set; } = string.Empty;
    public string PANNumber { get; set; } = string.Empty;
    public string PassportNumber { get; set; } = string.Empty;
    public bool IsDialysis { get; set; }
    public string DialysisCode { get; set; } = string.Empty;

    // Additional Registration Tabs (DanpheEMR)
    public List<PatientAddress> Addresses { get; set; } = new();
    public PatientGuarantor Guarantor { get; set; } = new();
    public List<PatientInsurance> Insurances { get; set; } = new();
    public List<KinEmergencyContact> KinEmergencyContacts { get; set; } = new();

    public string FullName => string.Join(" ", new[] { Salutation, FirstName, MiddleName, LastName }
        .Where(s => !string.IsNullOrWhiteSpace(s)));
}
