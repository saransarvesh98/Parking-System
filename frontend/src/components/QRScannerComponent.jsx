import { useEffect, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

const QRScannerComponent = ({ onScanSuccess }) => {
  useEffect(() => {
    // Initialize the scanner
    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    const onScanFailure = (error) => {
      // Optional, handle scan failure, usually better to ignore and keep scanning
    };

    scanner.render(onScanSuccess, onScanFailure);

    // Cleanup function
    return () => {
      scanner.clear().catch(error => {
        console.error("Failed to clear html5QrcodeScanner. ", error);
      });
    };
  }, [onScanSuccess]);

  return (
    <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div id="qr-reader" style={{ width: "350px", borderRadius: "10px", overflow: "hidden" }}></div>
    </div>
  );
};

export default QRScannerComponent;
