import React, { useEffect, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Index({ auth }) {
    const { post } = useForm();
    const [towns, setTowns] = useState([]);
    const [counties, setCounties] = useState([]);
    const [countyQuery, setCountyQuery] = useState('');
    const [townQuery, setTownQuery] = useState('');
    const [newCountyName, setNewCountyName] = useState('');
    const [newTown, setNewTown] = useState({ name: '', zip_code: '', county_id: '' });
    const [emailTo, setEmailTo] = useState('');
    const [emailReportType, setEmailReportType] = useState('both');
    const [isSendingReport, setIsSendingReport] = useState(false);

    const token = localStorage.getItem('token') || '';
    const storedUser = localStorage.getItem('user');
    let localUser = null;

    try {
        localUser = storedUser ? JSON.parse(storedUser) : null;
    } catch {
        localUser = null;
    }

    const userName = auth?.user?.name || localUser?.name || null;

    const apiFetch = async (url, options = {}) => {
        const headers = {
            Accept: 'application/json',
            ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(options.headers || {}),
        };

        const response = await fetch(url, { ...options, headers });
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data?.message || 'Request failed');
        }

        return data;
    };

    const loadCounties = async () => {
        try {
            const data = await apiFetch('/api/counties');
            setCounties(data.counties || []);
        } catch (error) {
            console.error(error);
        }
    };

    const loadTowns = async () => {
        try {
            const data = await apiFetch('/api/towns');
            setTowns(data.towns || []);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        loadTowns();
        loadCounties();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        post('/logout');
    };

    const exportCSV = (rows, filename, delimiter = ';') => {
        if (!rows || rows.length === 0) return;

        const headers = ['id', 'name'];
        const quote = (val) => {
            const value = val === null || val === undefined ? '' : String(val);
            const escaped = value.replace(/"/g, '""');
            return `"${escaped}"`;
        };

        const lines = [headers.map((header) => quote(header)).join(delimiter)];
        rows.forEach((row) => {
            const id = row.id ?? '';
            const name = row.name ?? '';
            lines.push([quote(id), quote(name)].join(delimiter));
        });

        const csvContent = `\uFEFF${lines.join('\n')}`;
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const downloadUrl = URL.createObjectURL(blob);
        const element = document.createElement('a');

        element.href = downloadUrl;
        element.download = filename;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        URL.revokeObjectURL(downloadUrl);
    };

    const buildReportPdf = (type, options = {}) => {
        const { forEmail = false } = options;
        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const now = new Date();
        const createdAt = now.toLocaleString();
        const normalizedType = type || 'both';
        const maxEmailRows = 500;
        const countyRows = forEmail ? counties.slice(0, maxEmailRows) : counties;
        const townRows = forEmail ? towns.slice(0, maxEmailRows) : towns;

        doc.setFontSize(16);
        doc.text('ZIP Report', 14, 15);
        doc.setFontSize(10);
        doc.text(`Generated: ${createdAt}`, 14, 21);
        if (forEmail) {
            doc.text(`Email mode: max ${maxEmailRows} rows per table`, 14, 26);
        }

        let currentY = forEmail ? 31 : 27;

        if (normalizedType === 'counties' || normalizedType === 'both') {
            doc.setFontSize(12);
            doc.text('Counties', 14, currentY);
            currentY += 2;

            autoTable(doc, {
                startY: currentY,
                head: [['ID', 'Name']],
                body: countyRows.map((county) => [String(county.id ?? ''), String(county.name ?? '')]),
                styles: { fontSize: 9 },
                headStyles: { fillColor: [37, 52, 63] },
            });

            currentY = (doc.lastAutoTable?.finalY || currentY) + 10;
        }

        if (normalizedType === 'towns' || normalizedType === 'both') {
            if (currentY > 240) {
                doc.addPage();
                currentY = 20;
            }

            doc.setFontSize(12);
            doc.text('Towns', 14, currentY);
            currentY += 2;

            autoTable(doc, {
                startY: currentY,
                head: [['ID', 'ZIP', 'County ID', 'Name']],
                body: townRows.map((town) => [
                    String(town.id ?? ''),
                    String(town.zip_code ?? ''),
                    String(town.county_id ?? ''),
                    String(town.name ?? ''),
                ]),
                styles: { fontSize: 9 },
                headStyles: { fillColor: [37, 52, 63] },
            });
        }

        return doc;
    };

    const exportPdf = (type) => {
        const doc = buildReportPdf(type);
        const suffix = type === 'counties' ? 'counties' : type === 'towns' ? 'towns' : 'full';
        doc.save(`zip-report-${suffix}.pdf`);
    };

    const sendPdfByEmail = async () => {
        if (!emailTo.trim()) {
            alert('Adj meg egy email címet.');
            return;
        }

        setIsSendingReport(true);

        try {
            const doc = buildReportPdf(emailReportType, { forEmail: true });
            const dataUri = doc.output('datauristring');
            const pdfBase64 = dataUri.split(',')[1] || '';

            if (pdfBase64.length > 6_000_000) {
                throw new Error('A PDF túl nagy email küldéshez. Próbáld meg külön csak megyék vagy csak települések riporttal.');
            }

            await apiFetch('/api/reports/email', {
                method: 'POST',
                body: JSON.stringify({
                    email: emailTo.trim(),
                    report_type: emailReportType,
                    pdf_base64: pdfBase64,
                    file_name: `zip-report-${emailReportType}.pdf`,
                }),
            });

            alert('Email elküldve PDF melléklettel.');
        } catch (error) {
            alert(error.message);
        } finally {
            setIsSendingReport(false);
        }
    };

    const handleCreateCounty = async () => {
        if (!newCountyName.trim()) return;

        try {
            const data = await apiFetch('/api/counties', {
                method: 'POST',
                body: JSON.stringify({ name: newCountyName.trim() }),
            });

            setCounties((previous) => [...previous, data.county]);
            setNewCountyName('');
        } catch (error) {
            alert(error.message);
        }
    };

    const handleCreateTown = async () => {
        if (!newTown.name.trim() || !newTown.zip_code.trim() || !newTown.county_id) return;

        try {
            const data = await apiFetch('/api/towns', {
                method: 'POST',
                body: JSON.stringify({
                    name: newTown.name.trim(),
                    zip_code: newTown.zip_code.trim(),
                    county_id: Number(newTown.county_id),
                }),
            });

            const createdTown = data.town;
            const county = counties.find((item) => item.id === createdTown.county_id) || null;
            setTowns((previous) => [...previous, { ...createdTown, county }]);
            setNewTown({ name: '', zip_code: '', county_id: '' });
        } catch (error) {
            alert(error.message);
        }
    };

    const handleEditCounty = async (county) => {
        const updatedName = prompt('Új név:', county.name);
        if (!updatedName) return;

        try {
            const data = await apiFetch(`/api/counties/${county.id}`, {
                method: 'PUT',
                body: JSON.stringify({ name: updatedName }),
            });

            setCounties((previous) => previous.map((item) => (item.id === county.id ? data.county : item)));
        } catch (error) {
            alert(error.message);
        }
    };

    const handleDeleteCounty = async (countyId) => {
        if (!window.confirm('Biztosan ki akarja törölni ezt a megyét?')) return;

        try {
            await apiFetch(`/api/counties/${countyId}`, { method: 'DELETE' });
            setCounties((previous) => previous.filter((item) => item.id !== countyId));
            setTowns((previous) => previous.filter((item) => item.county_id !== countyId));
        } catch (error) {
            alert(error.message);
        }
    };

    const handleEditTown = async (town) => {
        const updatedName = prompt('Új név:', town.name);
        if (!updatedName) return;

        const updatedZipCode = prompt('Új irányítószám:', town.zip_code);
        if (!updatedZipCode) return;

        const updatedCountyId = prompt('Új megye ID:', String(town.county_id));
        if (!updatedCountyId) return;

        try {
            const data = await apiFetch(`/api/towns/${town.id}`, {
                method: 'PUT',
                body: JSON.stringify({
                    name: updatedName,
                    zip_code: updatedZipCode,
                    county_id: Number(updatedCountyId),
                }),
            });

            const county = counties.find((item) => item.id === data.town.county_id) || null;
            setTowns((previous) => previous.map((item) => (item.id === town.id ? { ...data.town, county } : item)));
        } catch (error) {
            alert(error.message);
        }
    };

    const handleDeleteTown = async (townId) => {
        if (!window.confirm('Biztosan ki akarja törölni ezt a települést?')) return;

        try {
            await apiFetch(`/api/towns/${townId}`, { method: 'DELETE' });
            setTowns((previous) => previous.filter((item) => item.id !== townId));
        } catch (error) {
            alert(error.message);
        }
    };

    const searchCounties = () => {
        if (!countyQuery.trim()) {
            loadCounties();
            return;
        }

        apiFetch(`/api/counties/${encodeURIComponent(countyQuery)}`)
            .then((response) => setCounties(response.county || response.counties || []))
            .catch((error) => console.error(error));
    };

    const searchTowns = () => {
        if (!townQuery.trim()) {
            loadTowns();
            return;
        }

        apiFetch(`/api/towns/${encodeURIComponent(townQuery)}`)
            .then((response) => setTowns(response.town || response.towns || []))
            .catch((error) => console.error(error));
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-brand-cloud via-white to-brand-cloud px-4 py-8 sm:px-6 lg:px-10">
            <div className="mx-auto max-w-7xl animate-fade-in-up">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-3xl font-bold tracking-tight text-brand-deep">Homepage</h1>

                    {userName ? (
                        <button onClick={handleLogout} className="btn-accent w-fit">
                            Kilépés ({userName})
                        </button>
                    ) : (
                        <Link href="/login" className="btn-deep w-fit">
                            Belépés
                        </Link>
                    )}
                </div>

                <section className="panel mb-8 p-5 animate-fade-in">
                    <h2 className="mb-4 text-xl font-semibold text-brand-deep">Megyék</h2>

                    <div className="mb-3 flex flex-wrap items-center gap-2">
                        <input
                            type="text"
                            placeholder="Új megye neve"
                            value={newCountyName}
                            onChange={(event) => setNewCountyName(event.target.value)}
                            className="field px-3 py-2"
                        />
                        <button onClick={handleCreateCounty} className="btn-deep">
                            Új megye
                        </button>
                    </div>

                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        <input
                            type="text"
                            placeholder="Keresés..."
                            value={countyQuery}
                            onChange={(event) => setCountyQuery(event.target.value)}
                            className="field px-3 py-2"
                        />
                        <button onClick={searchCounties} className="btn-deep">
                            Keresés
                        </button>
                        <button
                            onClick={() => exportCSV(counties, 'counties.csv')}
                            className="btn-accent disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={counties.length === 0}
                        >
                            Export CSV
                        </button>
                        <button
                            onClick={() => exportPdf('counties')}
                            className="btn-deep disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={counties.length === 0}
                        >
                            Export PDF
                        </button>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-brand-mist/70">
                        <table className="w-full border-collapse text-sm">
                            <thead className="bg-brand-deep text-left text-white">
                                <tr>
                                    <th className="px-4 py-3">ID</th>
                                    <th className="px-4 py-3">Név</th>
                                    <th className="px-4 py-3">Műveletek</th>
                                </tr>
                            </thead>
                            <tbody>
                                {counties.map((county) => (
                                    <tr key={county.id} className="border-t border-brand-mist/60 bg-white transition-colors hover:bg-brand-cloud/50">
                                        <td className="px-4 py-3">{county.id}</td>
                                        <td className="px-4 py-3">{county.name}</td>
                                        <td className="flex gap-2 px-4 py-3">
                                            <button
                                                onClick={() => handleEditCounty(county)}
                                                className="rounded-md bg-brand-mist px-2.5 py-1.5 text-sm font-medium text-brand-deep transition hover:bg-brand-mist/80"
                                            >
                                                Módosítás
                                            </button>
                                            <button
                                                onClick={() => handleDeleteCounty(county.id)}
                                                className="rounded-md bg-brand-accent px-2.5 py-1.5 text-sm font-medium text-white transition hover:bg-brand-accent/90"
                                            >
                                                Törlés
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="panel p-5 animate-fade-in">
                    <h2 className="mb-4 text-xl font-semibold text-brand-deep">Towns</h2>

                    <div className="mb-3 flex flex-wrap items-center gap-2">
                        <input
                            type="text"
                            placeholder="Település neve"
                            value={newTown.name}
                            onChange={(event) => setNewTown((previous) => ({ ...previous, name: event.target.value }))}
                            className="field px-3 py-2"
                        />
                        <input
                            type="text"
                            placeholder="Irányítószám"
                            value={newTown.zip_code}
                            onChange={(event) => setNewTown((previous) => ({ ...previous, zip_code: event.target.value }))}
                            className="field px-3 py-2"
                        />
                        <select
                            value={newTown.county_id}
                            onChange={(event) => setNewTown((previous) => ({ ...previous, county_id: event.target.value }))}
                            className="field px-3 py-2"
                        >
                            <option value="">Megye kiválasztása</option>
                            {counties.map((county) => (
                                <option key={county.id} value={county.id}>
                                    {county.name}
                                </option>
                            ))}
                        </select>
                        <button onClick={handleCreateTown} className="btn-deep">
                            Új település
                        </button>
                    </div>

                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        <input
                            type="text"
                            placeholder="Keresés..."
                            value={townQuery}
                            onChange={(event) => setTownQuery(event.target.value)}
                            className="field px-3 py-2"
                        />
                        <button onClick={searchTowns} className="btn-deep">
                            Keresés
                        </button>
                        <button
                            onClick={() => exportCSV(towns, 'towns.csv')}
                            className="btn-accent disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={towns.length === 0}
                        >
                            Export CSV
                        </button>
                        <button
                            onClick={() => exportPdf('towns')}
                            className="btn-deep disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={towns.length === 0}
                        >
                            Export PDF
                        </button>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-brand-mist/70">
                        <table className="w-full border-collapse text-sm">
                            <thead className="bg-brand-deep text-left text-white">
                                <tr>
                                    <th className="px-4 py-3">ID</th>
                                    <th className="px-4 py-3">Irányítószám</th>
                                    <th className="px-4 py-3">Megye ID</th>
                                    <th className="px-4 py-3">Név</th>
                                    <th className="px-4 py-3">Műveletek</th>
                                </tr>
                            </thead>
                            <tbody>
                                {towns.map((town) => (
                                    <tr key={town.id} className="border-t border-brand-mist/60 bg-white transition-colors hover:bg-brand-cloud/50">
                                        <td className="px-4 py-3">{town.id}</td>
                                        <td className="px-4 py-3">{town.zip_code}</td>
                                        <td className="px-4 py-3">{town.county_id}</td>
                                        <td className="px-4 py-3">{town.name}</td>
                                        <td className="flex gap-2 px-4 py-3">
                                            <button
                                                onClick={() => handleEditTown(town)}
                                                className="rounded-md bg-brand-mist px-2.5 py-1.5 text-sm font-medium text-brand-deep transition hover:bg-brand-mist/80"
                                            >
                                                Módosítás
                                            </button>
                                            <button
                                                onClick={() => handleDeleteTown(town.id)}
                                                className="rounded-md bg-brand-accent px-2.5 py-1.5 text-sm font-medium text-white transition hover:bg-brand-accent/90"
                                            >
                                                Törlés
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="panel mt-8 p-5 animate-fade-in">
                    <h2 className="mb-4 text-xl font-semibold text-brand-deep">Email Report</h2>
                    <div className="flex flex-wrap items-center gap-2">
                        <input
                            type="email"
                            placeholder="Címzett email"
                            value={emailTo}
                            onChange={(event) => setEmailTo(event.target.value)}
                            className="field px-3 py-2"
                        />
                        <select
                            value={emailReportType}
                            onChange={(event) => setEmailReportType(event.target.value)}
                            className="field px-3 py-2"
                        >
                            <option value="both">Counties + Towns</option>
                            <option value="counties">Counties only</option>
                            <option value="towns">Towns only</option>
                        </select>
                        <button
                            onClick={sendPdfByEmail}
                            className="btn-accent disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={isSendingReport}
                        >
                            {isSendingReport ? 'Küldés...' : 'PDF küldése emailben'}
                        </button>
                    </div>
                    <p className="mt-3 text-sm text-brand-deep/70">
                        A rendszer a kiválasztott riportot PDF-ben generálja és mellékletként küldi el.
                    </p>
                </section>
            </div>
        </div>
    );
}
