import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import apiClient from '../shared/apiClient';

const createEmptyPatient = () => ({
  salutation: 'Mr.',
  firstName: '',
  middleName: '',
  lastName: '',
  previousLastName: '',
  dateOfBirth: '',
  age: 30,
  ageUnit: 'Y',
  gender: 'Male',
  phoneNumber: '',
  landLineNumber: '',
  phoneAcceptsText: false,
  email: '',
  countryName: 'India',
  stateDistrict: '',
  municipalityCity: '',
  wardNumber: '',
  address: '',
  bloodGroup: 'O+',
  ethnicGroup: '',
  maritalStatus: 'UnMarried',
  occupation: '',
  employerInfo: '',
  race: '',
  panNumber: '',
  passportNumber: '',
  isDialysis: false,
  dialysisCode: '',
  addresses: [
    { addressType: 'Permanent', street1: '', street2: '', countryName: 'India', stateDistrict: '', city: '', zipCode: '' },
  ],
  guarantor: {
    guarantorSelf: false,
    patientRelationship: '',
    guarantorName: '',
    guarantorGender: 'Male',
    guarantorPhoneNumber: '',
    guarantorDateOfBirth: '',
    guarantorCountry: 'India',
    guarantorState: '',
    guarantorCity: '',
    guarantorStreet1: '',
    guarantorStreet2: '',
    guarantorZIPCode: '',
  },
  insurances: [],
  kinEmergencyContacts: [],
});

const TABS = [
  { id: 'basic', label: 'Basic Information' },
  { id: 'address', label: 'Address' },
  { id: 'guarantor', label: 'Guarantor' },
  { id: 'insurance', label: 'Insurance' },
  { id: 'kin', label: 'Kin / Emergency Contact' },
];

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState('list'); // 'list' | 'form'
  const [editingId, setEditingId] = useState(null);
  const [activeTab, setActiveTab] = useState('basic');
  const [form, setForm] = useState(createEmptyPatient());
  const [saving, setSaving] = useState(false);

  const loadPatients = async (q = '') => {
    const { data } = await apiClient.get('/patients', { params: q ? { search: q } : {} });
    setPatients(data);
  };

  const [searchParams] = useSearchParams();

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    if (searchParams.get('action') === 'register') {
      openNewForm();
    } else if (!editingId) {
      setMode('list');
    }
  }, [searchParams]);

  const openNewForm = () => {
    setEditingId(null);
    setForm(createEmptyPatient());
    setActiveTab('basic');
    setMode('form');
  };

  const openEditForm = (p) => {
    setEditingId(p.id);
    setForm({
      ...createEmptyPatient(),
      ...p,
      dateOfBirth: p.dateOfBirth ? p.dateOfBirth.split('T')[0] : '',
      guarantor: {
        ...createEmptyPatient().guarantor,
        ...(p.guarantor || {}),
        guarantorDateOfBirth: p.guarantor?.guarantorDateOfBirth ? p.guarantor.guarantorDateOfBirth.split('T')[0] : '',
      },
      addresses: p.addresses?.length ? p.addresses : createEmptyPatient().addresses,
      insurances: p.insurances || [],
      kinEmergencyContacts: p.kinEmergencyContacts || [],
    });
    setActiveTab('basic');
    setMode('form');
  };

  // Auto-calculate Age when DOB changes
  const handleDobChange = (dobStr) => {
    let nextAge = form.age;
    let nextUnit = 'Y';
    if (dobStr) {
      const dob = new Date(dobStr);
      const today = new Date();
      const diffMs = today - dob;
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      if (diffDays < 31) {
        nextAge = Math.max(0, diffDays);
        nextUnit = 'D';
      } else if (diffDays < 365) {
        nextAge = Math.floor(diffDays / 30);
        nextUnit = 'M';
      } else {
        nextAge = Math.floor(diffDays / 365.25);
        nextUnit = 'Y';
      }
    }
    setForm({ ...form, dateOfBirth: dobStr, age: nextAge, ageUnit: nextUnit });
  };

  // Auto-calculate DOB when Age or AgeUnit changes
  const handleAgeChange = (ageVal, unitVal = form.ageUnit) => {
    const num = Number(ageVal) || 0;
    const d = new Date();
    if (unitVal === 'Y') d.setFullYear(d.getFullYear() - num);
    else if (unitVal === 'M') d.setMonth(d.getMonth() - num);
    else d.setDate(d.getDate() - num);
    setForm({ ...form, age: num, ageUnit: unitVal, dateOfBirth: d.toISOString().split('T')[0] });
  };

  const handleGuarantorSelf = (checked) => {
    if (!checked) {
      setForm({ ...form, guarantor: { ...form.guarantor, guarantorSelf: false } });
      return;
    }
    setForm({
      ...form,
      guarantor: {
        ...form.guarantor,
        guarantorSelf: true,
        patientRelationship: 'Self',
        guarantorName: `${form.firstName} ${form.middleName} ${form.lastName}`.replace(/\s+/g, ' ').trim(),
        guarantorGender: form.gender,
        guarantorPhoneNumber: form.phoneNumber,
        guarantorDateOfBirth: form.dateOfBirth,
        guarantorCountry: form.countryName,
        guarantorState: form.stateDistrict,
        guarantorCity: form.municipalityCity,
        guarantorStreet1: form.address,
      },
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        age: Number(form.age) || 0,
        dateOfBirth: form.dateOfBirth ? new Date(form.dateOfBirth).toISOString() : null,
        guarantor: {
          ...form.guarantor,
          guarantorDateOfBirth: form.guarantor.guarantorDateOfBirth
            ? new Date(form.guarantor.guarantorDateOfBirth).toISOString()
            : null,
        },
        insurances: form.insurances.map((ins) => ({
          ...ins,
          initialBalance: Number(ins.initialBalance) || 0,
          currentBalance: Number(ins.currentBalance) || 0,
          subscriberDOB: ins.subscriberDOB ? new Date(ins.subscriberDOB).toISOString() : null,
        })),
      };

      if (editingId) {
        await apiClient.put(`/patients/${editingId}`, payload);
      } else {
        await apiClient.post('/patients', payload);
      }
      setMode('list');
      loadPatients(search);
    } finally {
      setSaving(false);
    }
  };

  // List helpers for Address, Insurance, Kin
  const addAddress = () =>
    setForm({
      ...form,
      addresses: [...form.addresses, { addressType: 'Temporary', street1: '', street2: '', countryName: 'India', stateDistrict: '', city: '', zipCode: '' }],
    });

  const updateAddress = (idx, field, val) => {
    const list = [...form.addresses];
    list[idx][field] = val;
    setForm({ ...form, addresses: list });
  };

  const addInsurance = () =>
    setForm({
      ...form,
      insurances: [
        ...form.insurances,
        {
          hasInsurance: true,
          insuranceProviderName: '',
          insuranceNumber: '',
          cardNumber: '',
          imisCode: '',
          initialBalance: 0,
          currentBalance: 0,
          subscriberFirstName: form.firstName,
          subscriberLastName: form.lastName,
          subscriberDOB: form.dateOfBirth,
          subscriberGender: form.gender,
          subscriberIDCardType: 'Aadhaar / National ID',
          subscriberIDCardNumber: '',
        },
      ],
    });

  const updateInsurance = (idx, field, val) => {
    const list = [...form.insurances];
    list[idx][field] = val;
    setForm({ ...form, insurances: list });
  };

  const addKin = () =>
    setForm({
      ...form,
      kinEmergencyContacts: [
        ...form.kinEmergencyContacts,
        { kinContactType: 'Emergency Contact', kinFirstName: '', kinLastName: '', kinPhoneNumber: '', relationShip: '', kinComment: '' },
      ],
    });

  const updateKin = (idx, field, val) => {
    const list = [...form.kinEmergencyContacts];
    list[idx][field] = val;
    setForm({ ...form, kinEmergencyContacts: list });
  };

  if (mode === 'form') {
    return (
      <div>
        <div className="page-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMode('list')}>
              <ArrowLeft size={16} /> Back
            </button>
            <h1>{editingId ? `Edit Patient (${form.patientCode})` : 'Register Patient'}</h1>
          </div>
        </div>

        {/* DanpheEMR 5-Tab Navigation */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`btn ${activeTab === t.id ? '' : 'btn-secondary'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="card">
          {/* TAB 1: BASIC INFORMATION */}
          {activeTab === 'basic' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3 style={{ margin: 0, borderBottom: '1px solid #e2e8f0', paddingBottom: 8 }}>Basic Information</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Salutation</label>
                  <select className="select" value={form.salutation} onChange={(e) => setForm({ ...form, salutation: e.target.value })}>
                    <option value="">-- Select --</option>
                    {['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Master', 'Baby'].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>First Name *</label>
                  <input className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Middle Name</label>
                  <input className="input" value={form.middleName} onChange={(e) => setForm({ ...form, middleName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input className="input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
                </div>

                <div className="form-group">
                  <label>Date Of Birth</label>
                  <input className="input" type="date" value={form.dateOfBirth} onChange={(e) => handleDobChange(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Age *</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input className="input" type="number" min="0" max="150" value={form.age} onChange={(e) => handleAgeChange(e.target.value)} required />
                    <select className="select" style={{ width: 95 }} value={form.ageUnit} onChange={(e) => handleAgeChange(form.age, e.target.value)}>
                      <option value="Y">Years</option>
                      <option value="M">Months</option>
                      <option value="D">Days</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Gender *</label>
                  <select className="select" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} required>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Others">Others</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Phone Number *</label>
                  <input className="input" value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} required />
                </div>

                <div className="form-group">
                  <label>LandLine Number</label>
                  <input className="input" value={form.landLineNumber} onChange={(e) => setForm({ ...form, landLineNumber: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Country *</label>
                  <input className="input" value={form.countryName} onChange={(e) => setForm({ ...form, countryName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>District / State *</label>
                  <input className="input" value={form.stateDistrict} onChange={(e) => setForm({ ...form, stateDistrict: e.target.value })} required />
                </div>

                <div className="form-group">
                  <label>Municipality / City</label>
                  <input className="input" value={form.municipalityCity} onChange={(e) => setForm({ ...form, municipalityCity: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Ward Number</label>
                  <input className="input" value={form.wardNumber} onChange={(e) => setForm({ ...form, wardNumber: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Blood Group</label>
                  <select className="select" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
                    <option value="">-- Select --</option>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => <option key={bg}>{bg}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label>Marital Status</label>
                  <select className="select" value={form.maritalStatus} onChange={(e) => setForm({ ...form, maritalStatus: e.target.value })}>
                    <option value="UnMarried">UnMarried</option>
                    <option value="Married">Married</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Ethnic Group / Caste</label>
                  <input className="input" value={form.ethnicGroup} onChange={(e) => setForm({ ...form, ethnicGroup: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Occupation</label>
                  <input className="input" value={form.occupation} onChange={(e) => setForm({ ...form, occupation: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Employer Info</label>
                  <input className="input" value={form.employerInfo} onChange={(e) => setForm({ ...form, employerInfo: e.target.value })} />
                </div>

                <div className="form-group">
                  <label>Previous Last Name</label>
                  <input className="input" value={form.previousLastName} onChange={(e) => setForm({ ...form, previousLastName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Race</label>
                  <input className="input" value={form.race} onChange={(e) => setForm({ ...form, race: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>PAN Number</label>
                  <input className="input" value={form.panNumber} onChange={(e) => setForm({ ...form, panNumber: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Passport Number</label>
                  <input className="input" value={form.passportNumber} onChange={(e) => setForm({ ...form, passportNumber: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', paddingTop: 6 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
                  <input type="checkbox" checked={form.phoneAcceptsText} onChange={(e) => setForm({ ...form, phoneAcceptsText: e.target.checked })} />
                  Notifications (Phone Accepts Text / SMS)
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
                  <input type="checkbox" checked={form.isDialysis} onChange={(e) => setForm({ ...form, isDialysis: e.target.checked })} />
                  Dialysis Patient
                </label>
                {form.isDialysis && (
                  <input
                    className="input"
                    style={{ width: 200 }}
                    placeholder="Dialysis Code"
                    value={form.dialysisCode}
                    onChange={(e) => setForm({ ...form, dialysisCode: e.target.value })}
                  />
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ADDRESS */}
          {activeTab === 'address' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>Patient Addresses</h3>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addAddress}>+ Add Address</button>
              </div>
              {form.addresses.map((addr, idx) => (
                <div key={idx} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 14 }}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Address Type</label>
                      <select className="select" value={addr.addressType} onChange={(e) => updateAddress(idx, 'addressType', e.target.value)}>
                        <option>Permanent</option>
                        <option>Temporary</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Street 1</label>
                      <input className="input" value={addr.street1} onChange={(e) => updateAddress(idx, 'street1', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Street 2</label>
                      <input className="input" value={addr.street2} onChange={(e) => updateAddress(idx, 'street2', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Country</label>
                      <input className="input" value={addr.countryName} onChange={(e) => updateAddress(idx, 'countryName', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>State / District</label>
                      <input className="input" value={addr.stateDistrict} onChange={(e) => updateAddress(idx, 'stateDistrict', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>City</label>
                      <input className="input" value={addr.city} onChange={(e) => updateAddress(idx, 'city', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Zip Code</label>
                      <input className="input" value={addr.zipCode} onChange={(e) => updateAddress(idx, 'zipCode', e.target.value)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: GUARANTOR */}
          {activeTab === 'guarantor' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>Guarantor Information</h3>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
                  <input type="checkbox" checked={form.guarantor.guarantorSelf} onChange={(e) => handleGuarantorSelf(e.target.checked)} />
                  Self (Same as Patient)
                </label>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Relationship with Patient</label>
                  <input className="input" value={form.guarantor.patientRelationship} onChange={(e) => setForm({ ...form, guarantor: { ...form.guarantor, patientRelationship: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>Guarantor Name</label>
                  <input className="input" value={form.guarantor.guarantorName} onChange={(e) => setForm({ ...form, guarantor: { ...form.guarantor, guarantorName: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select className="select" value={form.guarantor.guarantorGender} onChange={(e) => setForm({ ...form, guarantor: { ...form.guarantor, guarantorGender: e.target.value } })}>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Others</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input className="input" value={form.guarantor.guarantorPhoneNumber} onChange={(e) => setForm({ ...form, guarantor: { ...form.guarantor, guarantorPhoneNumber: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input className="input" type="date" value={form.guarantor.guarantorDateOfBirth} onChange={(e) => setForm({ ...form, guarantor: { ...form.guarantor, guarantorDateOfBirth: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <input className="input" value={form.guarantor.guarantorCountry} onChange={(e) => setForm({ ...form, guarantor: { ...form.guarantor, guarantorCountry: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>State / District</label>
                  <input className="input" value={form.guarantor.guarantorState} onChange={(e) => setForm({ ...form, guarantor: { ...form.guarantor, guarantorState: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>City</label>
                  <input className="input" value={form.guarantor.guarantorCity} onChange={(e) => setForm({ ...form, guarantor: { ...form.guarantor, guarantorCity: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>Street 1</label>
                  <input className="input" value={form.guarantor.guarantorStreet1} onChange={(e) => setForm({ ...form, guarantor: { ...form.guarantor, guarantorStreet1: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>ZIP Code</label>
                  <input className="input" value={form.guarantor.guarantorZIPCode} onChange={(e) => setForm({ ...form, guarantor: { ...form.guarantor, guarantorZIPCode: e.target.value } })} />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: INSURANCE */}
          {activeTab === 'insurance' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>Insurance Information</h3>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addInsurance}>+ Add Insurance</button>
              </div>
              {form.insurances.length === 0 && <div style={{ color: '#64748b' }}>No insurance added. Click "+ Add Insurance" to add policy details.</div>}
              {form.insurances.map((ins, idx) => (
                <div key={idx} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 14 }}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Insurance Provider</label>
                      <input className="input" value={ins.insuranceProviderName} onChange={(e) => updateInsurance(idx, 'insuranceProviderName', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Insurance / Policy Number</label>
                      <input className="input" value={ins.insuranceNumber} onChange={(e) => updateInsurance(idx, 'insuranceNumber', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Card Number</label>
                      <input className="input" value={ins.cardNumber} onChange={(e) => updateInsurance(idx, 'cardNumber', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>IMIS Code</label>
                      <input className="input" value={ins.imisCode} onChange={(e) => updateInsurance(idx, 'imisCode', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Initial Balance</label>
                      <input className="input" type="number" value={ins.initialBalance} onChange={(e) => updateInsurance(idx, 'initialBalance', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Current Balance</label>
                      <input className="input" type="number" value={ins.currentBalance} onChange={(e) => updateInsurance(idx, 'currentBalance', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Subscriber First Name</label>
                      <input className="input" value={ins.subscriberFirstName} onChange={(e) => updateInsurance(idx, 'subscriberFirstName', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Subscriber Last Name</label>
                      <input className="input" value={ins.subscriberLastName} onChange={(e) => updateInsurance(idx, 'subscriberLastName', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Subscriber ID Card Type</label>
                      <input className="input" value={ins.subscriberIDCardType} onChange={(e) => updateInsurance(idx, 'subscriberIDCardType', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Subscriber ID Number</label>
                      <input className="input" value={ins.subscriberIDCardNumber} onChange={(e) => updateInsurance(idx, 'subscriberIDCardNumber', e.target.value)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: KIN / EMERGENCY CONTACT */}
          {activeTab === 'kin' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>Kin / Emergency Contacts</h3>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addKin}>+ Add Contact</button>
              </div>
              {form.kinEmergencyContacts.length === 0 && <div style={{ color: '#64748b' }}>No emergency contacts added.</div>}
              {form.kinEmergencyContacts.map((kin, idx) => (
                <div key={idx} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 14 }}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Contact Type</label>
                      <select className="select" value={kin.kinContactType} onChange={(e) => updateKin(idx, 'kinContactType', e.target.value)}>
                        <option>Emergency Contact</option>
                        <option>Next of Kin</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>First Name</label>
                      <input className="input" value={kin.kinFirstName} onChange={(e) => updateKin(idx, 'kinFirstName', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Last Name</label>
                      <input className="input" value={kin.kinLastName} onChange={(e) => updateKin(idx, 'kinLastName', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Phone Number</label>
                      <input className="input" value={kin.kinPhoneNumber} onChange={(e) => updateKin(idx, 'kinPhoneNumber', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Relationship</label>
                      <input className="input" value={kin.relationShip} onChange={(e) => updateKin(idx, 'relationShip', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Comment</label>
                      <input className="input" value={kin.kinComment} onChange={(e) => updateKin(idx, 'kinComment', e.target.value)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22, paddingTop: 14, borderTop: '1px solid #e2e8f0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setMode('list')}>Cancel</button>
            <button type="submit" className="btn" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Patient' : 'Register Patient'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Patient Registration & Directory</h1>
        <button className="btn" onClick={openNewForm}>
          <Plus size={16} /> Register Patient
        </button>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 10 }}>
        <input
          className="input"
          placeholder="Search by name, UHID (PAT-...), phone, or PAN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-secondary" onClick={() => loadPatients(search)}>
          <Search size={16} /> Search
        </button>
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>UHID</th>
              <th>Patient Name</th>
              <th>Gender / Age</th>
              <th>Phone</th>
              <th>Blood Group</th>
              <th>City / Address</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.length === 0 ? (
              <tr><td colSpan="7">No patients found.</td></tr>
            ) : (
              patients.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.patientCode}</strong></td>
                  <td>{p.salutation} {p.firstName} {p.middleName} {p.lastName}</td>
                  <td>{p.gender} / {p.age}{p.ageUnit || 'Y'}</td>
                  <td>{p.phoneNumber}</td>
                  <td><span className="badge">{p.bloodGroup || '-'}</span></td>
                  <td>{p.municipalityCity || p.stateDistrict || p.address}</td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEditForm(p)}>
                      <Edit2 size={14} /> Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
