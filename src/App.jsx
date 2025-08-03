import React, { useState } from "react";
import { jsPDF } from "jspdf";
import { FileImage } from "lucide-react";
import "./index.css";

function App() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleImageChange = (e) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "image/avif"];
    const files = Array.from(e.target.files);

    const validFiles = files.filter((file) => allowedTypes.includes(file.type));
    const invalidFiles = files.filter(
      (file) => !allowedTypes.includes(file.type)
    );

    if (invalidFiles.length > 0) {
      setError("❌ Only JPG, JPEG, PNG, and AVIF image formats are supported.");
      setImages([]); // clear selection
    } else {
      setError("");
      setImages(validFiles);
    }
  };

  const generatePDF = async () => {
    if (images.length === 0) return;

    setLoading(true);
    const pdf = new jsPDF();
    const margin = 10;

    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      const imgData = await readFileAsDataURL(img);
      const imgProps = pdf.getImageProperties(imgData);

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const maxWidth = pageWidth - 2 * margin;
      const maxHeight = pageHeight - 2 * margin;

      let imgWidth = imgProps.width;
      let imgHeight = imgProps.height;

      const widthRatio = maxWidth / imgWidth;
      const heightRatio = maxHeight / imgHeight;
      const scaleRatio = Math.min(widthRatio, heightRatio);

      imgWidth *= scaleRatio;
      imgHeight *= scaleRatio;

      const x = (pageWidth - imgWidth) / 2;
      const y = (pageHeight - imgHeight) / 2;

      if (i > 0) pdf.addPage();
      pdf.addImage(imgData, "JPEG", x, y, imgWidth, imgHeight);
    }

    const fileName = `ImagePDF_${new Date().toISOString().slice(0, 10)}.pdf`;

    pdf.save(fileName);
    setLoading(false);
  };

  const readFileAsDataURL = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-300 flex flex-col items-center justify-center px-4 py-10">
      <div className="bg-white shadow-xl rounded-2xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-center text-blue-700 flex items-center justify-center gap-2">
          <FileImage className="w-6 h-6" />
          Image to PDF Converter
        </h2>

        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageChange}
          className={`block w-full mb-2 border rounded px-3 py-2 ${
            error ? "border-red-500" : "border-gray-300"
          }`}
        />

        {error && (
          <p className="text-red-500 text-sm text-center mb-2">{error}</p>
        )}

        <button
          onClick={generatePDF}
          disabled={images.length === 0 || loading}
          className={`w-full ${
            loading ? "bg-gray-400" : "bg-blue-500 hover:bg-blue-600"
          } text-white font-semibold py-2 px-4 rounded transition duration-300`}
        >
          {loading ? "Generating PDF..." : "Convert to PDF"}
        </button>

        {images.length > 0 && (
          <ul className="mt-4 text-sm text-gray-700 list-disc list-inside max-h-32 overflow-y-auto">
            {images.map((img, index) => (
              <li key={index}>{img.name}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
