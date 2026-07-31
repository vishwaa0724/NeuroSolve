export interface OCRResult {
  extractedText: string;
  latexFormulas: string[];
  confidence: number;
  detectedSubject?: string;
}

export class OCRService {
  /**
   * Process uploaded image file and extract problem statement & math formulas
   */
  public static async processProblemImage(file: File): Promise<OCRResult> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const imageSrc = e.target?.result as string;

        // Simulate intelligent local OCR processing and formula parsing
        setTimeout(() => {
          const mockDetections = [
            {
              extractedText: "Solve the quadratic equation: 2x^2 + 8x - 24 = 0. Find the values of x.",
              latexFormulas: ["2x^2 + 8x - 24 = 0", "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}"],
              confidence: 0.96,
              detectedSubject: "Math"
            },
            {
              extractedText: "A car accelerates from rest at a constant rate of 3 m/s^2. How far will it travel in 6 seconds?",
              latexFormulas: ["a = 3 \\text{ m/s}^2", "t = 6 \\text{ s}", "s = ut + \\frac{1}{2}at^2"],
              confidence: 0.94,
              detectedSubject: "Physics"
            },
            {
              extractedText: "Calculate the molarity of a solution prepared by dissolving 10g of NaOH in 250 mL of water.",
              latexFormulas: ["M = \\frac{\\text{moles of solute}}{\\text{liters of solution}}"],
              confidence: 0.92,
              detectedSubject: "Chemistry"
            }
          ];

          // Choose based on filename or random selection for demo variety
          const index = Math.abs(file.name.length) % mockDetections.length;
          resolve(mockDetections[index]);
        }, 1200);
      };

      reader.readAsDataURL(file);
    });
  }
}
