"use client";

import { createPortal } from "react-dom";

const CSS = `
#gp-print { display: none; }
@media print {
  @page { size: A4 portrait; margin: 12mm; }
  body > *:not(#gp-print) { display: none !important; }
  body { margin: 0; background: #fff; }
  #gp-print { display: block; color: #000; font: 12pt Arial, sans-serif; }
  #gp-print h1 { margin: 0; text-align: center; font-size: 24pt; font-style: italic; }
  #gp-print h2 { margin: 2mm 0 6mm; text-align: center; font-size: 14pt; }
  #gp-print table { width: 100%; border-collapse: collapse; margin-bottom: 6mm; }
  #gp-print th, #gp-print td { border: 1px solid #000; padding: 2.5mm; text-align: left; }
  #gp-print tr { break-inside: avoid; }
  #gp-print .signs { display: flex; gap: 8mm; margin-top: 25mm; break-inside: avoid; }
  #gp-print .signs div { flex: 1; border-top: 1px solid #000; padding-top: 2mm; text-align: center; }
}
`;

export default function GatePassPrint({ pass }) {
  if (!pass) return null;
  const sum = (key) => pass.items.reduce((total, item) => total + item[key], 0);

  return createPortal(
    <div id="gp-print">
      <style>{CSS}</style>
      <h1>Pakola</h1>
      <h2>GATE PASS</h2>

      <table>
        <tbody>
          <tr>
            <th>Gate pass no</th><td>{pass.gatePassNo}</td>
            <th>Date</th><td>{new Date(pass.date).toLocaleString("en-GB")}</td>
          </tr>
          <tr>
            <th>Party name</th><td>{pass.partyName}</td>
            <th>Party code</th><td>{pass.partyCode}</td>
          </tr>
          <tr>
            <th>Vehicle no</th><td>{pass.vehicleNumber}</td>
            <th>Driver</th><td>{pass.driverName}</td>
          </tr>
        </tbody>
      </table>

      <table>
        <thead>
          <tr><th>#</th><th>Code</th><th>Product</th><th>Size</th><th>Cases</th><th>Bottles</th></tr>
        </thead>
        <tbody>
          {pass.items.map((item, i) => (
            <tr key={i}>
              <td>{i + 1}</td><td>{item.productCode}</td><td>{item.productName}</td>
              <td>{item.size}</td><td>{item.cases}</td><td>{item.totalBottles}</td>
            </tr>
          ))}
          <tr>
            <th colSpan={4}>Total</th><th>{sum("cases")}</th><th>{sum("totalBottles")}</th>
          </tr>
        </tbody>
      </table>

      <p><b>Remarks:</b> {pass.remarks || "-"}</p>

      <div className="signs">
        <div>Prepared by<br />{pass.preparedBy}</div>
        <div>Security</div>
        <div>Driver</div>
        <div>Received by</div>
      </div>
    </div>,
    document.body
  );
}