import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CreditCard, FileText, Plus, Printer, Tag, Wallet } from 'lucide-react';
import apiClient from '../shared/apiClient';
import { useAuth } from '../shared/AuthContext';

export default function Billing() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('invoices'); // 'invoices' | 'deposits' | 'services'
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);
  const [services, setServices] = useState([]);
  const [deposits, setDeposits] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');

  // Create Invoice Modal
  const [showBillModal, setShowBillModal] = useState(false);
  const [depositBalance, setDepositBalance] = useState(0);
  const [billForm, setBillForm] = useState({
    patientId: '',
    billType: 'OPD',
    discount: 0,
    depositDeducted: 0,
    paidAmount: 0,
    paymentMode: 'Cash',
    remarks: '',
    items: [{ serviceName: 'OPD Consultation', category: 'Consultation', quantity: 1, unitPrice: 500 }],
  });

  // Deposit Modal
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [depositForm, setDepositForm] = useState({
    patientId: '',
    amount: 1000,
    depositType: 'Deposit',
    paymentMode: 'Cash',
    remarks: '',
  });

  // Service Master Modal
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [serviceForm, setServiceForm] = useState({
    serviceName: '',
    category: 'Lab',
    price: 0,
    taxPercent: 0,
  });

  // Printable Receipt
  const [printBill, setPrintBill] = useState(null);

  const loadData = async () => {
    const [bRes, pRes, sRes, dRes] = await Promise.all([
      apiClient.get('/billing'),
      apiClient.get('/patients'),
      apiClient.get('/billing/services'),
      apiClient.get('/billing/deposits'),
    ]);
    setBills(bRes.data);
    setPatients(pRes.data);
    setServices(sRes.data);
    setDeposits(dRes.data);
  };

  const [searchParams] = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get('tab');
    setActiveTab(tab === 'deposits' || tab === 'services' ? tab : 'invoices');
  }, [searchParams]);

  useEffect(() => {
    loadData();
  }, []);

  const handlePatientSelectForBill = async (patientId) => {
    setBillForm({ ...billForm, patientId, depositDeducted: 0 });
    if (patientId) {
      const { data } = await apiClient.get(`/billing/deposits/balance/${patientId}`);
      setDepositBalance(data.balance || 0);
    } else {
      setDepositBalance(0);
    }
  };

  const addServiceFromMaster = (serviceId) => {
    const srv = services.find((s) => s.id === serviceId);
    if (!srv) return;
    setBillForm({
      ...billForm,
      items: [
        ...billForm.items,
        { serviceName: srv.serviceName, category: srv.category, quantity: 1, unitPrice: srv.price },
      ],
    });
  };

  const addBlankItem = () => {
    setBillForm({
      ...billForm,
      items: [...billForm.items, { serviceName: '', category: 'Lab', quantity: 1, unitPrice: 0 }],
    });
  };

  const updateItem = (idx, field, val) => {
    const items = [...billForm.items];
    items[idx][field] = field === 'quantity' || field === 'unitPrice' ? Number(val) : val;
    setBillForm({ ...billForm, items });
  };

  const subTotal = billForm.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
  const netTotal = Math.max(0, subTotal - Number(billForm.discount || 0));

  const handleCreateBill = async (e) => {
    e.preventDefault();
    const { data } = await apiClient.post('/billing', {
      ...billForm,
      discount: Number(billForm.discount) || 0,
      depositDeducted: Number(billForm.depositDeducted) || 0,
      paidAmount: Number(billForm.paidAmount) || 0,
    });
    setShowBillModal(false);
    setPrintBill(data);
    loadData();
  };

  const collectDue = async (bill) => {
    const due = Math.max(0, bill.totalAmount - bill.paidAmount);
    if (due <= 0) return;
    await apiClient.post(`/billing/${bill.id}/pay`, { paidAmount: due, paymentMode: 'Cash' });
    loadData();
  };

  const handleCreateDeposit = async (e) => {
    e.preventDefault();
    await apiClient.post('/billing/deposits', { ...depositForm, amount: Number(depositForm.amount) });
    setShowDepositModal(false);
    loadData();
  };

  const handleCreateService = async (e) => {
    e.preventDefault();
    await apiClient.post('/billing/services', {
      ...serviceForm,
      price: Number(serviceForm.price),
      taxPercent: Number(serviceForm.taxPercent),
    });
    setShowServiceModal(false);
    setServiceForm({ serviceName: '', category: 'Lab', price: 0, taxPercent: 0 });
    loadData();
  };

  const filteredBills = statusFilter ? bills.filter((b) => b.paymentStatus === statusFilter) : bills;

  return (
    <div>
      <div className="page-header">
        <h1>Billing, Deposits & Price Master</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {activeTab === 'invoices' && (
            <button className="btn" onClick={() => setShowBillModal(true)}>
              <Plus size={16} /> Create Invoice
            </button>
          )}
          {activeTab === 'deposits' && (
            <button className="btn" onClick={() => setShowDepositModal(true)}>
              <Plus size={16} /> Record Deposit / Refund
            </button>
          )}
          {activeTab === 'services' && (user?.role === 'Admin' || user?.role === 'BillingStaff') && (
            <button className="btn" onClick={() => setShowServiceModal(true)}>
              <Plus size={16} /> Add Service Item
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <button className={`btn ${activeTab === 'invoices' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('invoices')}>
          <FileText size={16} /> Invoices ({bills.length})
        </button>
        <button className={`btn ${activeTab === 'deposits' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('deposits')}>
          <Wallet size={16} /> Deposits / Advance ({deposits.length})
        </button>
        <button className={`btn ${activeTab === 'services' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('services')}>
          <Tag size={16} /> Service Price Master ({services.length})
        </button>
      </div>

      {/* TAB 1: INVOICES */}
      {activeTab === 'invoices' && (
        <>
          <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#64748b' }}>Status:</span>
            {['', 'Paid', 'Partial', 'Pending'].map((st) => (
              <button
                key={st || 'all'}
                className={`btn btn-sm ${statusFilter === st ? '' : 'btn-secondary'}`}
                onClick={() => setStatusFilter(st)}
              >
                {st || 'All'}
              </button>
            ))}
          </div>

          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Type</th>
                  <th>Patient</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Due</th>
                  <th>Status</th>
                  <th>Mode</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.length === 0 ? (
                  <tr><td colSpan="9">No invoices found.</td></tr>
                ) : (
                  filteredBills.map((b) => {
                    const due = Math.max(0, b.totalAmount - b.paidAmount);
                    return (
                      <tr key={b.id}>
                        <td><strong>{b.invoiceNumber}</strong></td>
                        <td><span className="badge">{b.billType || 'OPD'}</span></td>
                        <td>{b.patientName} ({b.patientCode})</td>
                        <td>₹{b.totalAmount}</td>
                        <td>₹{b.paidAmount}</td>
                        <td style={{ color: due > 0 ? '#dc2626' : '#16a34a', fontWeight: 600 }}>₹{due}</td>
                        <td>
                          <span className={`badge ${b.paymentStatus === 'Paid' ? 'badge-success' : b.paymentStatus === 'Partial' ? 'badge-info' : 'badge-warning'}`}>
                            {b.paymentStatus}
                          </span>
                        </td>
                        <td>{b.paymentMode}</td>
                        <td style={{ display: 'flex', gap: 6 }}>
                          {due > 0 && (
                            <button className="btn btn-sm" onClick={() => collectDue(b)}>
                              <CreditCard size={13} /> Collect Due
                            </button>
                          )}
                          <button className="btn btn-secondary btn-sm" onClick={() => setPrintBill(b)} title="Print Invoice">
                            <Printer size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* TAB 2: DEPOSITS */}
      {activeTab === 'deposits' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Receipt #</th>
                <th>Patient</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Mode</th>
                <th>Remarks</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {deposits.length === 0 ? (
                <tr><td colSpan="7">No deposit transactions recorded yet.</td></tr>
              ) : (
                deposits.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.receiptNumber}</strong></td>
                    <td>{d.patientName} ({d.patientCode})</td>
                    <td>
                      <span className={`badge ${d.depositType === 'Deposit' ? 'badge-success' : 'badge-warning'}`}>
                        {d.depositType}
                      </span>
                    </td>
                    <td><strong>₹{d.amount}</strong></td>
                    <td>{d.paymentMode}</td>
                    <td>{d.remarks}</td>
                    <td>{new Date(d.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: SERVICE PRICE MASTER */}
      {activeTab === 'services' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Service Name</th>
                <th>Category</th>
                <th>Price (₹)</th>
                <th>Tax (%)</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.serviceCode}</strong></td>
                  <td>{s.serviceName}</td>
                  <td><span className="badge badge-info">{s.category}</span></td>
                  <td>₹{s.price}</td>
                  <td>{s.taxPercent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CREATE INVOICE MODAL */}
      {showBillModal && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 740 }}>
            <h3 style={{ marginTop: 0 }}>Create Invoice</h3>
            <form onSubmit={handleCreateBill} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Patient *</label>
                  <select className="select" value={billForm.patientId} onChange={(e) => handlePatientSelectForBill(e.target.value)} required>
                    <option value="">-- Select Patient --</option>
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Bill Type</label>
                  <select className="select" value={billForm.billType} onChange={(e) => setBillForm({ ...billForm, billType: e.target.value })}>
                    <option value="OPD">OPD</option>
                    <option value="IPD">IPD</option>
                    <option value="Provisional">Provisional</option>
                  </select>
                </div>
              </div>

              {billForm.patientId && (
                <div style={{ background: '#f0fdfa', border: '1px solid #99f6e4', padding: 10, borderRadius: 8, fontSize: 13 }}>
                  Available Patient Deposit Balance: <strong>₹{depositBalance}</strong>
                </div>
              )}

              <div className="form-group">
                <label>Quick Add from Service Price Master</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <select className="select" onChange={(e) => { addServiceFromMaster(e.target.value); e.target.value = ''; }} defaultValue="">
                    <option value="">-- Select Service to Add --</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>[{s.category}] {s.serviceName} — ₹{s.price}</option>
                    ))}
                  </select>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={addBlankItem}>+ Custom Item</button>
                </div>
              </div>

              <div>
                {billForm.items.map((item, idx) => (
                  <div key={idx} className="form-grid" style={{ marginBottom: 8 }}>
                    <input className="input" placeholder="Service Name" value={item.serviceName} onChange={(e) => updateItem(idx, 'serviceName', e.target.value)} required />
                    <input className="input" placeholder="Category" value={item.category} onChange={(e) => updateItem(idx, 'category', e.target.value)} />
                    <input className="input" type="number" min="1" placeholder="Qty" value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', e.target.value)} required />
                    <input className="input" type="number" min="0" placeholder="Price" value={item.unitPrice} onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)} required />
                  </div>
                ))}
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Discount (₹)</label>
                  <input className="input" type="number" min="0" value={billForm.discount} onChange={(e) => setBillForm({ ...billForm, discount: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Deduct from Deposit (₹)</label>
                  <input className="input" type="number" min="0" max={depositBalance} value={billForm.depositDeducted} onChange={(e) => setBillForm({ ...billForm, depositDeducted: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Paid Now (₹) [Net: ₹{netTotal}]</label>
                  <input className="input" type="number" min="0" value={billForm.paidAmount} onChange={(e) => setBillForm({ ...billForm, paidAmount: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Payment Mode</label>
                  <select className="select" value={billForm.paymentMode} onChange={(e) => setBillForm({ ...billForm, paymentMode: e.target.value })}>
                    <option>Cash</option>
                    <option>UPI</option>
                    <option>Card</option>
                    <option>Insurance</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowBillModal(false)}>Cancel</button>
                <button type="submit" className="btn">Generate Invoice (₹{netTotal})</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECORD DEPOSIT MODAL */}
      {showDepositModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Record Patient Deposit / Refund</h3>
            <form onSubmit={handleCreateDeposit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Patient *</label>
                <select className="select" value={depositForm.patientId} onChange={(e) => setDepositForm({ ...depositForm, patientId: e.target.value })} required>
                  <option value="">-- Select Patient --</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Type</label>
                  <select className="select" value={depositForm.depositType} onChange={(e) => setDepositForm({ ...depositForm, depositType: e.target.value })}>
                    <option value="Deposit">Deposit (Advance)</option>
                    <option value="Refund">Refund</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Amount (₹)</label>
                  <input className="input" type="number" min="1" value={depositForm.amount} onChange={(e) => setDepositForm({ ...depositForm, amount: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Payment Mode</label>
                  <select className="select" value={depositForm.paymentMode} onChange={(e) => setDepositForm({ ...depositForm, paymentMode: e.target.value })}>
                    <option>Cash</option>
                    <option>UPI</option>
                    <option>Card</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Remarks</label>
                <input className="input" value={depositForm.remarks} onChange={(e) => setDepositForm({ ...depositForm, remarks: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowDepositModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save Receipt</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD SERVICE MODAL */}
      {showServiceModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Add Service to Price Master</h3>
            <form onSubmit={handleCreateService} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Service Name *</label>
                <input className="input" value={serviceForm.serviceName} onChange={(e) => setServiceForm({ ...serviceForm, serviceName: e.target.value })} required />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Category</label>
                  <select className="select" value={serviceForm.category} onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}>
                    <option>Consultation</option>
                    <option>Lab</option>
                    <option>Radiology</option>
                    <option>Procedure</option>
                    <option>BedCharge</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input className="input" type="number" min="0" value={serviceForm.price} onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })} required />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowServiceModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save Service</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE INVOICE RECEIPT */}
      {printBill && (
        <div className="modal-backdrop">
          <div className="modal">
            <div style={{ border: '1px solid #cbd5e1', padding: 20, borderRadius: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: 10, marginBottom: 12 }}>
                <div>
                  <h2 style={{ margin: 0 }}>HMEMR HOSPITAL INVOICE</h2>
                  <div style={{ fontSize: 13, color: '#64748b' }}>{printBill.billType} Receipt • {printBill.invoiceNumber}</div>
                </div>
                <div style={{ textAlign: 'right', fontSize: 13 }}>
                  <div><strong>Date:</strong> {new Date(printBill.createdAt).toLocaleDateString()}</div>
                  <div><strong>Status:</strong> {printBill.paymentStatus}</div>
                </div>
              </div>

              <div style={{ fontSize: 14, marginBottom: 12 }}>
                <strong>Patient:</strong> {printBill.patientName} ({printBill.patientCode})
              </div>

              <table style={{ marginBottom: 12 }}>
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Qty</th>
                    <th>Rate</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {printBill.items?.map((item, i) => (
                    <tr key={i}>
                      <td>{item.serviceName}</td>
                      <td>{item.quantity}</td>
                      <td>₹{item.unitPrice}</td>
                      <td>₹{item.quantity * item.unitPrice}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ textAlign: 'right', fontSize: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div>SubTotal: ₹{printBill.subTotal}</div>
                <div>Discount: ₹{printBill.discount}</div>
                <div>Tax: ₹{printBill.taxAmount}</div>
                <div><strong>Total: ₹{printBill.totalAmount}</strong></div>
                <div>Paid ({printBill.paymentMode}): ₹{printBill.paidAmount}</div>
                <div><strong>Balance Due: ₹{Math.max(0, printBill.totalAmount - printBill.paidAmount)}</strong></div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setPrintBill(null)}>Close</button>
              <button type="button" className="btn" onClick={() => window.print()}>
                <Printer size={15} /> Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
