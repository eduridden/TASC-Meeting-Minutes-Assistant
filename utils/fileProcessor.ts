declare var mammoth: any;

const loadPdfJs = async () => {
    // pdfjsLib is loaded globally by index.html script tag
    const { pdfjsLib } = (window as any); 
    if (!pdfjsLib) {
        // Fallback to dynamic import if not on window
        try {
            const pdfjsModule = await import('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs');
            pdfjsModule.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs`;
            return pdfjsModule;
        } catch (e) {
            console.error("Failed to load PDF.js library", e);
            throw new Error("Could not load PDF processing library. Please check your internet connection and try again.");
        }
    } else {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs`;
        return pdfjsLib;
    }
};


export const extractTextFromFile = async (file: File): Promise<string> => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (extension === 'txt' || extension === 'md') {
        return file.text();
    }
    
    if (extension === 'doc' || extension === 'docx') {
        if (typeof mammoth === 'undefined') {
          throw new Error("Could not load Word document parser. Please check your internet connection and try again.");
        }
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        return result.value;
    }
    
    if (extension === 'pdf') {
        try {
            const pdfjs = await loadPdfJs();
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
            let fullText = '';
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                // Ensure item.str is treated as a string before joining
                const pageText = textContent.items.map((item: any) => String(item.str)).join(' ');
                fullText += pageText + '\n';
            }
            return fullText;
        } catch (e) {
            console.error("Failed to load or process PDF:", e);
            throw new Error("Could not load or process the PDF file. Please ensure it's a valid PDF and try again.");
        }
    }
    
    throw new Error('Unsupported file type. Please upload a .txt, .doc, .docx, or .pdf file.');
};
